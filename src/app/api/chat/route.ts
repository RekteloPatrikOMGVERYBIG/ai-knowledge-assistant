import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { gemini } from "@/lib/gemini/client";
import { generateEmbeddings } from "@/lib/rag/generate-embeddings";

export const maxDuration = 30;

const CHAT_MODEL = "gemini-3.6-flash";
const MATCH_COUNT = 5;
const CITATION_EXCERPT_LENGTH = 280;

type ChatRequestBody = {
  documentId: string;
  chatId?: string;
  message: string;
};

type RetrievedChunk = {
  content: string;
};

function formatCitationExcerpt(content: string): string {
  const normalizedContent = content.replace(/\s+/g, " ").trim();

  return normalizedContent.length > CITATION_EXCERPT_LENGTH
    ? `${normalizedContent.slice(0, CITATION_EXCERPT_LENGTH).trimEnd()}…`
    : normalizedContent;
}

/**
 * Retries generation on transient 503 (model overloaded) errors with
 * simple linear backoff. Gemini's shared capacity occasionally returns
 * UNAVAILABLE under load — this is expected and usually resolves within
 * a few seconds, so a short retry loop meaningfully improves reliability
 * without adding real complexity.
 */
async function generateWithRetry(
  message: string,
  systemPrompt: string,
  maxAttempts = 3
): Promise<string> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await gemini.models.generateContent({
        model: CHAT_MODEL,
        contents: [{ role: "user", parts: [{ text: message }] }],
        config: {
          systemInstruction: systemPrompt,
        },
      });

      const text = result.text ?? "";
      if (!text) {
        throw new Error("Empty response from model");
      }
      return text;
    } catch (error) {
      lastError = error;
      const isRetryable =
        error instanceof Error && error.message.includes("503");

      if (!isRetryable || attempt === maxAttempts) {
        throw lastError;
      }

      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }

  throw lastError;
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: ChatRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { documentId, message } = body;
  let { chatId } = body;

  if (!documentId || !message || message.trim().length === 0) {
    return NextResponse.json(
      { error: "documentId and message are required" },
      { status: 400 }
    );
  }

  // Verify the document exists and belongs to the user (RLS-scoped read).
  const { data: document } = await supabase
    .from("documents")
    .select("id, status")
    .eq("id", documentId)
    .single();

  if (!document) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  if (document.status !== "ready") {
    return NextResponse.json(
      { error: "Document is not ready yet" },
      { status: 409 }
    );
  }

  const admin = createAdminClient();

  // Create a chat on first message if one wasn't passed in.
  if (!chatId) {
    const { data: newChat, error: chatError } = await admin
      .from("chats")
      .insert({
        document_id: documentId,
        user_id: user.id,
        title: message.trim().slice(0, 60),
      })
      .select("id")
      .single();

    if (chatError || !newChat) {
      return NextResponse.json(
        { error: "Failed to create chat" },
        { status: 500 }
      );
    }
    chatId = newChat.id;
  } else {
    // A chat id comes from the client, so verify it belongs to this user and
    // document before allowing a new message to be added to it.
    const { data: existingChat } = await supabase
      .from("chats")
      .select("id")
      .eq("id", chatId)
      .eq("document_id", documentId)
      .single();

    if (!existingChat) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    }
  }

  // Save the user's message immediately.
  await admin.from("messages").insert({
    chat_id: chatId,
    role: "user",
    content: message.trim(),
  });

  // --- Retrieval step ---
  let contextChunks: RetrievedChunk[] = [];
  try {
    const [queryEmbedding] = await generateEmbeddings([message.trim()]);

    const { data: matches, error: matchError } = await admin.rpc(
      "match_document_chunks",
      {
        query_embedding: queryEmbedding,
        match_document_id: documentId,
        match_count: MATCH_COUNT,
      }
    );

    if (matchError) {
      throw new Error(matchError.message);
    }

    contextChunks = (matches ?? []) as RetrievedChunk[];
  } catch (error) {
    console.error("Retrieval failed:", error);
    return NextResponse.json(
      { error: "Failed to search document content" },
      { status: 500 }
    );
  }

  if (contextChunks.length === 0) {
    return NextResponse.json(
      { error: "No relevant content found in this document" },
      { status: 422 }
    );
  }

  // --- Generation step ---
  const systemPrompt = `You are a helpful assistant answering questions about a specific document.
Only use the provided context to answer. If the answer is not in the context, say you don't know based on the document.
Keep answers concise and directly relevant to the question. Cite every factual claim with the relevant context number in square brackets, for example: "The trial lasts 14 days. [2]". Never cite a number that is not in the provided context.

Context from the document:
${contextChunks.map((chunk, i) => `[${i + 1}] ${chunk.content}`).join("\n\n")}`;

  let assistantReply: string;
  try {
    assistantReply = await generateWithRetry(message.trim(), systemPrompt);
  } catch (error) {
    console.error("Generation failed:", error);
    return NextResponse.json(
      { error: "Failed to generate a response" },
      { status: 500 }
    );
  }

  const citations = contextChunks
    .map(
      (chunk, index) =>
        `[${index + 1}] ${formatCitationExcerpt(chunk.content)}`
    )
    .join("\n");
  assistantReply = `${assistantReply.trim()}\n\nSources from this document:\n${citations}`;

  const { data: savedMessage, error: saveError } = await admin
    .from("messages")
    .insert({
      chat_id: chatId,
      role: "assistant",
      content: assistantReply,
    })
    .select("id, role, content, created_at")
    .single();

  if (saveError || !savedMessage) {
    return NextResponse.json(
      { error: "Failed to save response" },
      { status: 500 }
    );
  }

  return NextResponse.json({ chatId, message: savedMessage });
}

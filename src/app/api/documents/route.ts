import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { extractUrlContent, UrlExtractionError } from "@/lib/rag/extract-url-content";
import { chunkText } from "@/lib/rag/chunk-text";
import { generateEmbeddings } from "@/lib/rag/generate-embeddings";

export const maxDuration = 60; // allow enough time for embedding a long document

type CreateDocumentBody = {
  sourceType: "text" | "url";
  title?: string;
  content?: string;
  url?: string;
  knowledgeBaseId?: string;
};

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: CreateDocumentBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { sourceType } = body;

  if (body.knowledgeBaseId) {
    const { data: knowledgeBase } = await supabase
      .from("knowledge_bases")
      .select("id")
      .eq("id", body.knowledgeBaseId)
      .single();

    if (!knowledgeBase) {
      return NextResponse.json(
        { error: "Knowledge base not found" },
        { status: 404 }
      );
    }
  }

  if (sourceType !== "text" && sourceType !== "url") {
    return NextResponse.json(
      { error: "sourceType must be 'text' or 'url'" },
      { status: 400 }
    );
  }

  let title: string;
  let content: string;
  let sourceUrl: string | null = null;

  if (sourceType === "text") {
    if (!body.content || body.content.trim().length < 20) {
      return NextResponse.json(
        { error: "Content must be at least 20 characters" },
        { status: 400 }
      );
    }
    content = body.content.trim();
    title = body.title?.trim() || content.slice(0, 60);
  } else {
    if (!body.url) {
      return NextResponse.json({ error: "url is required" }, { status: 400 });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(body.url);
    } catch {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return NextResponse.json(
        { error: "Only http/https URLs are supported" },
        { status: 400 }
      );
    }

    try {
      const extracted = await extractUrlContent(parsedUrl.toString());
      title = extracted.title;
      content = extracted.content;
      sourceUrl = parsedUrl.toString();
    } catch (error) {
      if (error instanceof UrlExtractionError) {
        return NextResponse.json({ error: error.message }, { status: 422 });
      }
      throw error;
    }
  }

  const admin = createAdminClient();

  // Insert the document row first with status "processing" so the UI
  // can show it immediately and refresh while embeddings run.
  const { data: document, error: insertError } = await admin
    .from("documents")
    .insert({
      user_id: user.id,
      title,
      source_type: sourceType,
      source_url: sourceUrl,
      content,
      status: "processing",
      knowledge_base_id: body.knowledgeBaseId ?? null,
    })
    .select()
    .single();

  if (insertError || !document) {
    return NextResponse.json(
      { error: "Failed to create document" },
      { status: 500 }
    );
  }

  // Process embeddings. If this fails, mark the document as failed
  // rather than leaving it stuck in "processing" forever.
  try {
    const chunks = chunkText(content);

    if (chunks.length === 0) {
      throw new Error("No content to embed");
    }

    const embeddings = await generateEmbeddings(chunks);

    const chunkRows = chunks.map((chunkContent, index) => ({
      document_id: document.id,
      content: chunkContent,
      embedding: embeddings[index],
      chunk_index: index,
    }));

    const { error: chunksError } = await admin
      .from("document_chunks")
      .insert(chunkRows);

    if (chunksError) {
      throw new Error(chunksError.message);
    }

    await admin
      .from("documents")
      .update({ status: "ready" })
      .eq("id", document.id);

    return NextResponse.json({ document: { ...document, status: "ready" } });
  } catch (error) {
    console.error("Document processing failed:", error);

    await admin
      .from("documents")
      .update({ status: "failed" })
      .eq("id", document.id);

    return NextResponse.json(
      { error: "Failed to process document content" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Regular client here (not admin) — RLS already scopes this to the
  // user's own documents, no need to filter manually.
  const knowledgeBaseId = new URL(request.url).searchParams.get("knowledgeBaseId");
  let query = supabase
    .from("documents")
    .select("id, title, source_type, source_url, status, created_at, knowledge_base_id")
    .order("created_at", { ascending: false });

  if (knowledgeBaseId) {
    query = query.eq("knowledge_base_id", knowledgeBaseId);
  }

  const { data: documents, error } = await query;

  if (error) {
    return NextResponse.json(
      { error: "Failed to fetch documents" },
      { status: 500 }
    );
  }

  return NextResponse.json({ documents });
}

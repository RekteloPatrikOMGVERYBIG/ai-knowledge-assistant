import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ChatView } from "@/components/chat/chat-view";
import type { Document, Chat, ChatMessage } from "@/lib/types";

export default async function DocumentPage({
    params,
}: {
    params: Promise<{ id: string}>;
}) {
    const { id } = await params;
    const supabase = await createClient();

    const { data: document } = await supabase
        .from("documents")
        .select("id, title, source_type, source_url, status, created_at")
        .eq("id", id)
        .single();

    if (!document) {
        notFound();
    }

    const { data: existingChat } = await supabase
        .from("chats")
        .select("id, document_id, title, created_at")
        .eq("document_id", id)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

    let messages: ChatMessage[] = [];

    if (existingChat) {
        const { data: chatMessages } = await supabase
            .from("messages")
            .select("id, role, content, created_at")
            .eq("chat_id", existingChat)
            .order("craeted_at", { ascending: true});

        messages = (chatMessages as ChatMessage[]) ?? [];
    }

    return(
        <ChatView
            document={document as Document}
            initialChat={existingChat as Chat | null}
            initialMessages={messages}
        />
    );
}
    

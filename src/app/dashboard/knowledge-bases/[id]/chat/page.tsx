import { notFound } from "next/navigation";
import { ChatView } from "@/components/chat/chat-view";
import { createClient } from "@/lib/supabase/server";
import type { Chat, ChatMessage, KnowledgeBase } from "@/lib/types";

export default async function KnowledgeBaseChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: knowledgeBase } = await supabase.from("knowledge_bases").select("id, name, description, created_at").eq("id", id).single();
  if (!knowledgeBase) notFound();
  const { data: existingChat } = await supabase.from("chats").select("id, document_id, knowledge_base_id, title, created_at").eq("knowledge_base_id", id).order("created_at", { ascending: true }).limit(1).maybeSingle();
  let messages: ChatMessage[] = [];
  if (existingChat) {
    const { data } = await supabase.from("messages").select("id, role, content, created_at").eq("chat_id", existingChat.id).order("created_at", { ascending: true });
    messages = (data as ChatMessage[]) ?? [];
  }
  return <ChatView knowledgeBase={knowledgeBase as KnowledgeBase} initialChat={existingChat as Chat | null} initialMessages={messages} />;
}

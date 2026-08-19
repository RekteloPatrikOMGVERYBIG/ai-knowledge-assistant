import { notFound } from "next/navigation";
import { DocumentsClient } from "@/components/documents/documents-client";
import { createClient } from "@/lib/supabase/server";
import type { Document, KnowledgeBase } from "@/lib/types";

export default async function KnowledgeBasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: knowledgeBase } = await supabase.from("knowledge_bases").select("id, name, description, created_at").eq("id", id).single();
  if (!knowledgeBase) notFound();
  const { data: documents } = await supabase.from("documents").select("id, title, source_type, source_url, status, created_at, knowledge_base_id").eq("knowledge_base_id", id).order("created_at", { ascending: false });
  return <DocumentsClient initialDocuments={(documents as Document[]) ?? []} knowledgeBaseId={id} knowledgeBaseName={(knowledgeBase as KnowledgeBase).name} />;
}

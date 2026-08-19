import { createClient } from "@/lib/supabase/server";
import { KnowledgeBasesClient } from "@/components/knowledge-bases/knowledge-bases-client";
import type { KnowledgeBase } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: knowledgeBases } = await supabase
    .from("knowledge_bases")
    .select("id, name, description, created_at")
    .order("created_at", { ascending: false });

  return <KnowledgeBasesClient knowledgeBases={(knowledgeBases as KnowledgeBase[]) ?? []} />;
}

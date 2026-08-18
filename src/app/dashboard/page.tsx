import { createClient } from "@/lib/supabase/server";
import { DocumentsClient } from "@/components/documents/documents-client";
import type { Document } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: documents } = await supabase
    .from("documents")
    .select("id, title, source_type, source_url, status, created_at")
    .order("created_at", { ascending: false });

  return <DocumentsClient initialDocuments={(documents as Document[]) ?? []} />;
}

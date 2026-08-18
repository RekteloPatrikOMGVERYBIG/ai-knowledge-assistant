export type DocumentStatus = "processing" | "ready" | "failed";

export type Document = {
  id: string;
  title: string;
  source_type: "text" | "url";
  source_url: string | null;
  status: DocumentStatus;
  created_at: string;
};
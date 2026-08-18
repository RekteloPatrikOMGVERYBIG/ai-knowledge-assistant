export type DocumentStatus = "processing" | "ready" | "failed";

export type Document = {
  id: string;
  title: string;
  source_type: "text" | "url";
  source_url: string | null;
  status: DocumentStatus;
  created_at: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

export type Chat = {
  id: string;
  document_id: string;
  title: string;
  created_at: string;
};

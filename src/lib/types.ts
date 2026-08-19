export type DocumentStatus = "processing" | "ready" | "failed";

export type Document = {
  id: string;
  title: string;
  source_type: "text" | "url";
  source_url: string | null;
  status: DocumentStatus;
  created_at: string;
  knowledge_base_id?: string | null;
};

export type KnowledgeBase = {
  id: string;
  name: string;
  description: string | null;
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
  document_id: string | null;
  knowledge_base_id?: string | null;
  title: string;
  created_at: string;
};

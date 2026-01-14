export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  metadata?: {
    sourcesUsed?: number;
    searchStrategy?: string;
    chatbotType?: string;
    responseTimeMs?: number;
  };
  sources?: string[];
};

export type DocumentItem = {
  id: string;
  title?: string;
  source?: string;
  document_type?: string;
  file_name?: string;
};

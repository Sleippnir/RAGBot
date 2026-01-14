export type ChatMessageMetadata = {
  sourcesUsed?: number;
  responseTimeMs?: number;
  searchStrategy?: string;
  chatbotType?: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  metadata?: ChatMessageMetadata;
  sources?: string[];
};

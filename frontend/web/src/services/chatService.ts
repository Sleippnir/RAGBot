import { requestJson } from "./apiClient";

export type ChatResponse = {
  answer: string;
  sources_used?: number;
  local_sources?: string[];
  web_sources?: string[];
  search_strategy?: string;
  chatbot_type?: string;
  used_web_search?: boolean;
};

export async function sendChatMessage(
  message: string,
  forceWebSearch: boolean,
) {
  return requestJson<ChatResponse>("/api/v1/chat", {
    method: "POST",
    body: {
      message,
      force_web_search: forceWebSearch,
    },
  });
}

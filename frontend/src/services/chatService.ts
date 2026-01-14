import { ApiClient } from "./ApiClient";
import { API_BASE_URL } from "../constants";

const client = new ApiClient(API_BASE_URL);

export type ChatResponse = {
  answer: string;
  sources_used?: number;
  search_strategy?: string;
  chatbot_type?: string;
  used_web_search?: boolean;
  local_sources?: string[];
  web_sources?: string[];
};

export async function sendMessage(message: string, forceWebSearch: boolean) {
  return client.request<ChatResponse>("/api/v1/chat", {
    method: "POST",
    body: {
      message,
      force_web_search: forceWebSearch,
    },
  });
}

import { requestJson } from "./apiClient";

export type HealthResponse = {
  hybrid_chatbot_ready?: boolean;
  chatbot_type?: string;
};

export async function getHealth() {
  return requestJson<HealthResponse>("/api/v1/health");
}

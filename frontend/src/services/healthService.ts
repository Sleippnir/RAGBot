import { ApiClient } from "./ApiClient";
import { API_BASE_URL } from "../constants";

const client = new ApiClient(API_BASE_URL);

export type HealthResponse = {
  hybrid_chatbot_ready?: boolean;
  chatbot_type?: string;
};

export async function getHealth() {
  return client.request<HealthResponse>("/api/v1/health");
}

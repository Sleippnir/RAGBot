import { ApiClient } from "./ApiClient";
import { API_BASE_URL } from "../constants";

const client = new ApiClient(API_BASE_URL);

export type StatsResponse = {
  stats?: Record<string, unknown>;
};

export async function getStats() {
  return client.request<StatsResponse>("/api/v1/stats");
}

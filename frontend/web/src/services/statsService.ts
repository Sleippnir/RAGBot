import { requestJson } from "./apiClient";

export type StatsResponse = {
  stats?: Record<string, unknown>;
};

export async function getStats() {
  return requestJson<StatsResponse>("/api/v1/stats");
}

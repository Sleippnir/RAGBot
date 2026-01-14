import { ApiClient } from "./ApiClient";
import { API_BASE_URL } from "../constants";

const client = new ApiClient(API_BASE_URL);

export type DocumentListParams = {
  limit?: number;
  offset?: number;
  source?: string;
  documentType?: string;
  fileName?: string;
};

export type DocumentListResponse = {
  status: string;
  documents: Array<Record<string, unknown>>;
  total_returned?: number;
};

export async function listDocuments(params: DocumentListParams) {
  const search = new URLSearchParams();
  if (params.limit) search.set("limit", String(params.limit));
  if (params.offset) search.set("offset", String(params.offset));
  if (params.source) search.set("source", params.source);
  if (params.documentType) search.set("document_type", params.documentType);
  if (params.fileName) search.set("file_name", params.fileName);
  const query = search.toString();
  const path = query ? `/api/v1/documents/?${query}` : "/api/v1/documents/";
  return client.request<DocumentListResponse>(path);
}

export async function getDocument(id: string) {
  return client.request<Record<string, unknown>>(`/api/v1/documents/${id}`);
}

export async function updateDocument(id: string, payload: Record<string, unknown>) {
  return client.request(`/api/v1/documents/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export async function deleteDocument(id: string) {
  return client.request(`/api/v1/documents/${id}`, {
    method: "DELETE",
  });
}

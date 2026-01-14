import { API_BASE_URL } from "../constants";

const MAX_FILE_SIZE_MB = 10;

export type UploadResult = Record<string, unknown>;

export type UploadFile = {
  uri: string;
  name: string;
  type: string;
  size?: number;
};

export function uploadFile(
  file: UploadFile,
  onProgress?: (value: number) => void,
) {
  return new Promise<UploadResult>((resolve, reject) => {
    const maxBytes = MAX_FILE_SIZE_MB * 1024 * 1024;
    if (file.size && file.size > maxBytes) {
      reject(new Error("File exceeds 10MB limit."));
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE_URL}/api/v1/documents/`);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText) as UploadResult);
      } else {
        reject(new Error(`Upload failed: ${xhr.status}`));
      }
    };
    xhr.onerror = () => reject(new Error("Upload failed."));
    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };
    }
    const formData = new FormData();
    formData.append("file", {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as unknown as Blob);
    xhr.send(formData);
  });
}

export async function uploadText(payload: {
  title: string;
  text: string;
  source: string;
  document_type: string;
}) {
  const response = await fetch(`${API_BASE_URL}/api/v1/documents/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Upload failed: ${response.status} ${text}`);
  }
  return (await response.json()) as UploadResult;
}

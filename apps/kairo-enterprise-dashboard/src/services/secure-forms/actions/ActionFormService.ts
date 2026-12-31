import { documentChunkSize } from "./businessSetup";
import { createSecureFormService } from "..";
import type { ActionFormSession, ActionFormType } from "./types";

export const actionFormService = (type: ActionFormType) =>
  createSecureFormService<ActionFormSession>(type);

export function uploadBusinessCover(file: File | null) {
  return uploadBusinessFile(
    "cover",
    file,
    file ? { "X-File-Name": encodeURIComponent(file.name) } : {},
  );
}

export function changeBusinessDocument(type: string, file: File | null) {
  return uploadBusinessFile("document", file, { "X-Document-Type": type });
}

async function uploadBusinessFile(
  action: "document" | "cover",
  file: File | null,
  headers: Record<string, string>,
): Promise<ActionFormSession> {
  const uploadId = crypto.randomUUID();
  let offset = 0;
  let result: ActionFormSession;
  do {
    const response = await fetch(`/api/secure-forms/business_setup/${action}`, {
      method: file ? "POST" : "DELETE",
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        "X-Kairo-Form": "1",
        ...headers,
        ...(file && {
          "Content-Type": file.type,
          "X-Upload-Id": uploadId,
          "X-Upload-Size": String(file.size),
          "X-Upload-Offset": String(offset),
        }),
      },
      ...(file && { body: file.slice(offset, offset + documentChunkSize) }),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error || "Unable to update this file.");
    result = data;
    offset += documentChunkSize;
  } while (file && offset < file.size);
  return result;
}

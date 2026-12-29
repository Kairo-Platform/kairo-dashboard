import { documentChunkSize } from "./businessSetup";
import { createSecureFormService } from "..";
import type { ActionFormSession, ActionFormType } from "./types";

export const actionFormService = (type: ActionFormType) =>
  createSecureFormService<ActionFormSession>(type);

export async function uploadBusinessCover(
  file: File | null,
): Promise<ActionFormSession> {
  const response = await fetch("/api/secure-forms/business_setup/cover", {
    method: file ? "POST" : "DELETE",
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      "X-Kairo-Form": "1",
      ...(file
        ? {
            "Content-Type": file.type,
            "X-File-Name": encodeURIComponent(file.name),
          }
        : {}),
    },
    ...(file ? { body: file } : {}),
  });
  const result = await response.json();
  if (!response.ok)
    throw new Error(
      result.error || "Unable to upload this image. Please try again.",
    );
  return result as ActionFormSession;
}

export async function changeBusinessDocument(
  type: string,
  file: File | null,
): Promise<ActionFormSession> {
  const uploadId = crypto.randomUUID();
  let offset = 0;
  let result: ActionFormSession;
  do {
    const response = await fetch("/api/secure-forms/business_setup/document", {
      method: file ? "POST" : "DELETE",
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        "X-Kairo-Form": "1",
        "X-Document-Type": type,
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
      throw new Error(data.error || "Unable to update this document.");
    result = data;
    offset += documentChunkSize;
  } while (file && offset < file.size);
  return result;
}

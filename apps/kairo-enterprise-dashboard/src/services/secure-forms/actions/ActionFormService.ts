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

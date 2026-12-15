"use client";

import { useState, type ChangeEvent } from "react";
import styled from "styled-components";
import { Button, ButtonClass } from "@kairo/ui";
import { FileInput } from "@kairo/ui/inputs";
import { showErrorNotification } from "@kairo/utils";
import {
  businessCoverSchema,
  uploadBusinessCover,
  type ActionFormSession,
} from "@/services/secure-forms/actions";

const Cover = styled.fieldset`
  min-width: 0;
  display: grid;
  gap: 12px;
  img {
    width: 100%;
    max-height: 220px;
    object-fit: contain;
    border-radius: 8px;
    background: ${({ theme }) => theme.colors.ui_07};
  }
  button {
    justify-self: end;
  }
`;

export default function BusinessCoverInput({
  session,
  disabled,
  onBusy,
  onSession,
}: {
  session: ActionFormSession;
  disabled: boolean;
  onBusy: (value: boolean) => void;
  onSession: (value: ActionFormSession) => void;
}) {
  const [files, setFiles] = useState<FileList | null>(null);
  async function upload(file: File | null) {
    onBusy(true);
    try {
      onSession(await uploadBusinessCover(file));
      setFiles(null);
    } catch (error) {
      setFiles(null);
      showErrorNotification({
        message:
          error instanceof Error
            ? error.message
            : "Unable to upload this image.",
      });
    } finally {
      onBusy(false);
    }
  }
  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || disabled) return;
    const parsed = businessCoverSchema.safeParse({
      size: file.size,
      type: file.type,
    });
    if (!parsed.success) {
      event.target.value = "";
      showErrorNotification({
        message: parsed.error.issues[0]?.message || "Choose a valid image.",
      });
      return;
    }
    setFiles(event.target.files);
    event.target.value = "";
    void upload(file);
  }
  return (
    <Cover disabled={disabled} aria-busy={disabled}>
      <FileInput
        label="Cover image (optional)"
        files={files}
        accept="image/jpeg,image/png"
        onChange={choose}
        message={{
          type: "info",
          content:
            "JPEG or PNG, up to 4 MB. Customers will see this on your store.",
        }}
      />
      {session.data.coverUrl && (
        <>
          <img
            src={session.data.coverUrl}
            alt="Your store cover"
            referrerPolicy="no-referrer"
          />
          <small>{session.data.coverLabel}</small>
          <Button
            type="button"
            classes={[ButtonClass.OUTLINED]}
            disabled={disabled}
            onClick={() => void upload(null)}
          >
            Remove cover
          </Button>
        </>
      )}
    </Cover>
  );
}

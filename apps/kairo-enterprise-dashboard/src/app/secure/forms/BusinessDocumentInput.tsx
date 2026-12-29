"use client";

import { useState, type ChangeEvent } from "react";
import { Button, ButtonClass, Flex } from "@kairo/ui";
import { FileInput, SelectInput } from "@kairo/ui/inputs";
import { showErrorNotification } from "@kairo/utils";
import {
  businessDocumentSchema,
  changeBusinessDocument,
  documentOptions,
  type ActionFormSession,
} from "@/services/secure-forms/actions";

export default function BusinessDocumentInput({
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
  const [type, setType] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const uploaded = session.data.documentTypes ?? [];

  async function change(key: string, file: File | null) {
    onBusy(true);
    try {
      onSession(await changeBusinessDocument(key, file));
      setType("");
    } catch (error) {
      showErrorNotification({
        message:
          error instanceof Error
            ? error.message
            : "Unable to update this document.",
      });
    } finally {
      setFiles(null);
      onBusy(false);
    }
  }

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || disabled || !type) return;
    const parsed = businessDocumentSchema.safeParse({
      size: file.size,
      type: file.type,
    });
    if (!parsed.success) {
      event.target.value = "";
      showErrorNotification({
        message: parsed.error.issues[0]?.message || "Choose a valid document.",
      });
      return;
    }
    setFiles(event.target.files);
    event.target.value = "";
    void change(type, file);
  }

  return (
    <>
      <small>
        Supporting documents are optional and private. You can upload one file
        per document type.
      </small>
      {documentOptions
        .filter(({ value }) => uploaded.includes(value))
        .map(({ value, label }) => (
          <Flex
            key={value}
            style={{
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <span>{label}</span>
            <Button
              type="button"
              disabled={disabled}
              classes={[ButtonClass.OUTLINED]}
              onClick={() => void change(value, null)}
            >
              Remove
            </Button>
          </Flex>
        ))}
      {uploaded.length < documentOptions.length && (
        <SelectInput
          name="documentType"
          label="Document type (optional)"
          placeholder="Choose a document to upload"
          options={documentOptions.filter(
            ({ value }) => !uploaded.includes(value),
          )}
          value={type}
          onChange={(selected: string) => setType(selected)}
          disabled={disabled}
        />
      )}
      {type && (
        <fieldset disabled={disabled} aria-busy={disabled}>
          <FileInput
            label="Supporting document"
            files={files}
            accept="application/pdf,image/jpeg,image/png"
            onChange={choose}
            message={{ type: "info", content: "PDF, JPEG or PNG up to 10 MB." }}
          />
        </fieldset>
      )}
    </>
  );
}

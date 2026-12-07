"use client";

import { useRef, useState } from "react";
import { z } from "zod";
import { ButtonClass, ConfirmationModal } from "@kairo/ui";
import { FormTextarea as TextareaInput } from "@kairo/ui/inputs";
import { changeUserSuspension } from "@/app/store/conversationControl";

const reasonSchema = z
  .string()
  .trim()
  .min(1, "Enter a reason.")
  .max(900, "Use no more than 900 characters.");

type Props = { userId: string; suspended: boolean; onClose: () => void };

export const UserSuspensionModal = ({ userId, suspended, onClose }: Props) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const close = () => {
    if (!savingRef.current) onClose();
  };
  const confirm = async () => {
    if (savingRef.current) return;
    const parsed = reasonSchema.safeParse(reason);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a reason.");
      return;
    }
    savingRef.current = true;
    setSaving(true);
    try {
      if (await changeUserSuspension(userId, suspended, parsed.data)) onClose();
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };
  return (
    <ConfirmationModal
      title={suspended ? "Unsuspend user" : "Suspend user"}
      cancelButtonText="Cancel"
      confirmButtonText={suspended ? "Unsuspend" : "Suspend"}
      confirmButtonClasses={[
        suspended ? ButtonClass.SOLID : ButtonClass.SOLID_RED,
      ]}
      confirming={saving}
      closeOnConfirm={false}
      onClose={close}
      onConfirm={confirm}
    >
      <TextareaInput
        label="Reason"
        required
        rows={5}
        maxLength={900}
        disabled={saving}
        value={reason}
        onChange={(event) => {
          setReason(event.target.value);
          setError("");
        }}
        style={{ marginBottom: "2rem" }}
        message={
          error
            ? { type: "error", content: error }
            : !suspended
              ? {
                  type: "info",
                  content:
                    "The user will receive this reason once when they next message Kairo. Further messages will stop until they are unsuspended.",
                }
              : undefined
        }
      />
    </ConfirmationModal>
  );
};

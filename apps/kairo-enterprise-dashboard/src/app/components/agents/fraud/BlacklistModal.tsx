"use client";

import { FraudSwitchInput } from "./FraudSwitchInput";

import { type ChangeEvent, useState, useRef } from "react";
import { z } from "zod";
import { Button, ButtonClass, Modal } from "@kairo/ui";
import { FormInput, FormTextarea, SelectInput } from "@kairo/ui/inputs";
import { showErrorNotification, showSuccessNotification } from "@kairo/utils";
import { getOrgId } from "@/lib/auth/client";
import { parseApiError } from "@/lib/utils/parseApiError";
import { fraudMutationOrganization } from "@/app/store/fraud";
import {
  emptyBlacklist,
  fraud,
  fraudLabel,
  type BlacklistInput,
  type BlacklistRecord,
  type FraudSchema,
} from "@/services/Fraud";
import { FraudContainer, FraudModalFooter } from "./styles";

const schema = z.object({
  bankCode: z
    .string()
    .regex(/^[A-Za-z0-9_-]{1,40}$/, "Enter a valid bank code."),
  bankName: z.string().trim().min(1, "Enter the bank name.").max(160),
  accountNumber: z
    .string()
    .regex(/^\d{10}$/, "Enter a complete 10-digit account number."),
  reason: z.string().trim().min(1, "Enter a reason.").max(900),
  customerReason: z.string().max(900),
  evidence: z.string().max(10000),
});

export function BlacklistModal({
  record,
  catalog,
  onClose,
  onSaved,
  onViewTransactions,
}: {
  record?: BlacklistRecord;
  catalog: FraudSchema;
  onClose: () => void;
  onSaved: () => void;
  onViewTransactions: () => void;
}) {
  const expectedOrg = useRef(getOrgId()).current;
  const [value, setValue] = useState<BlacklistInput>(
    record?.input ?? emptyBlacklist(),
  );
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof BlacklistInput>(
    key: K,
    next: BlacklistInput[K],
  ) => {
    setValue((v) => ({ ...v, [key]: next }));
  };

  const save = async () => {
    const parsed = schema.safeParse(value);
    if (!parsed.success) {
      showErrorNotification({
        message: parsed.error.issues[0]?.message ?? "Check the details.",
      });
      return;
    }
    if (
      value.direction === "INBOUND" &&
      ["BLOCK", "HOLD"].includes(value.action)
    ) {
      showErrorNotification({
        message: "Choose Alert or Suspend for an inbound-only account.",
      });
      return;
    }
    setSaving(true);
    try {
      await fraud.saveBlacklist(
        await fraudMutationOrganization(expectedOrg),
        value,
        record?.id,
      );
      showSuccessNotification({ message: "Blacklist entry saved." });
      onSaved();
      onClose();
    } catch (e) {
      showErrorNotification({
        message: parseApiError(e, "Unable to save blacklist entry."),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={
        record
          ? catalog.canManage
            ? "Edit blacklisted account"
            : "Blacklisted account"
          : "Blacklist an account"
      }
      subtitle="Blacklist actions apply independently of behavioural rules. Suspend restricts Kairo access; it does not freeze an Orange wallet."
      Footer={() => (
        <FraudModalFooter>
          {record && (
            <Button
              style={{ minWidth: "5rem" }}
              classes={[ButtonClass.OUTLINED]}
              containerStyle={{ marginRight: "auto" }}
              disabled={saving}
              onClick={onViewTransactions}
            >
              View related transactions
            </Button>
          )}
          <Button
            style={{ minWidth: "5rem" }}
            classes={[ButtonClass.OUTLINED]}
            disabled={saving}
            onClick={onClose}
          >
            {catalog.canManage ? "Cancel" : "Close"}
          </Button>
          {catalog.canManage && (
            <Button
              style={{ minWidth: "5rem" }}
              classes={[ButtonClass.SOLID]}
              loading={saving}
              disabled={saving}
              onClick={() => void save()}
            >
              Save entry
            </Button>
          )}
        </FraudModalFooter>
      )}
      onClose={() => {
        if (!saving) onClose();
      }}
    >
      <FraudContainer style={{ marginTop: 0 }}>
        <fieldset
          className="fraud-stack"
          disabled={saving || !catalog.canManage}
        >
          <div className="fraud-fields">
            <FormInput
              aria-label="Bank name"
              label="Bank name"
              placeholder="e.g. Access Bank"
              required
              value={value.bankName}
              onChange={(e) => set("bankName", e.target.value)}
            />
            <FormInput
              aria-label="Bank code"
              label="Bank code"
              placeholder="Bank code from Orange"
              required
              value={value.bankCode}
              onChange={(e) => set("bankCode", e.target.value)}
            />
            <FormInput
              aria-label="Account number"
              label="Account number"
              placeholder="Enter the full 10-digit account number"
              required
              inputMode="numeric"
              maxLength={10}
              value={value.accountNumber}
              onChange={(e) => set("accountNumber", e.target.value)}
            />
            <FormInput
              aria-label="Account name"
              label="Account name"
              placeholder="Enter the account holder’s name"
              value={value.accountName}
              onChange={(e) => set("accountName", e.target.value)}
            />
            <SelectInput
              label="Direction"
              placeholder="Select a transaction direction"
              value={value.direction}
              options={catalog.directions.map((v) => ({
                value: v,
                label: fraudLabel(v),
              }))}
              onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                set("direction", event.target.value)
              }
            />
            <SelectInput
              label="Action"
              placeholder="Select a blacklist action"
              value={value.action}
              options={catalog.blacklistActions.map((v) => ({
                value: v,
                label: fraudLabel(v),
              }))}
              onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                set("action", event.target.value)
              }
            />
            <FormInput
              aria-label="Activation (optional, local time)"
              label="Activation (optional, local time)"
              type="datetime-local"
              value={value.startsAt ? localTime(value.startsAt) : ""}
              onChange={(e) =>
                set(
                  "startsAt",
                  e.target.value
                    ? new Date(e.target.value).toISOString()
                    : null,
                )
              }
            />
            <FormInput
              aria-label="Expiry (optional, local time)"
              label="Expiry (optional, local time)"
              type="datetime-local"
              value={value.expiresAt ? localTime(value.expiresAt) : ""}
              onChange={(e) =>
                set(
                  "expiresAt",
                  e.target.value
                    ? new Date(e.target.value).toISOString()
                    : null,
                )
              }
            />
          </div>
          <FormTextarea
            aria-label="Internal reason"
            label="Internal reason"
            placeholder="Explain why this account is being blacklisted"
            required
            maxLength={900}
            value={value.reason}
            onChange={(e) => set("reason", e.target.value)}
          />
          <FormTextarea
            aria-label="Evidence and investigation references"
            label="Evidence and investigation references"
            placeholder="Add transaction references or supporting evidence"
            maxLength={10000}
            value={value.evidence}
            onChange={(e) => set("evidence", e.target.value)}
          />
          {value.action === "SUSPEND" && (
            <FormTextarea
              aria-label="Customer-facing reason"
              label="Customer-facing reason"
              placeholder="Enter the reason the customer should receive"
              maxLength={900}
              value={value.customerReason}
              onChange={(e) => set("customerReason", e.target.value)}
            />
          )}
          <FraudSwitchInput
            label="Active"
            value={value.active}
            onChange={(v) => set("active", v)}
          />
        </fieldset>
      </FraudContainer>
    </Modal>
  );
}
function localTime(iso: string) {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

"use client";

import { useState, useRef } from "react";
import { z } from "zod";
import { Button, ConfirmationModal } from "@kairo/ui";
import {
  FormInput,
  FormTextarea,
  SelectInput,
  SwitchInput,
} from "@kairo/ui/inputs";
import { showErrorNotification, showSuccessNotification } from "@kairo/utils";
import { getOrgId } from "@/lib/auth/client";
import { parseApiError } from "@/lib/utils/parseApiError";
import { fraudMutationOrganization } from "@/app/store/fraud";
import {
  fraud,
  fraudLabel,
  type FraudRule,
  type FraudSchema,
  type FraudSettings,
} from "@/services/Fraud";

const schema = z.object({
  suspensionTitle: z.string().trim().min(1).max(100),
  suspensionMessage: z.string().trim().min(1).max(2000),
  rules: z.array(
    z.object({
      windowMinutes: z.number().int().min(1).max(43200),
      count: z.number().int().min(2).max(1000),
      minimumAmountKobo: z.number().int().min(0).max(1e12),
      percentage: z.number().int().min(1).max(100),
      accountAgeDays: z.number().int().min(1).max(365),
    }),
  ),
});

const fieldLabels: Record<string, string> = {
  windowMinutes: "Window (minutes)",
  count: "Minimum count",
  minimumAmountKobo: "Minimum amount (NGN)",
  percentage: "Percentage",
  accountAgeDays: "Account first seen within (days)",
};

export function FraudSettingsForm({
  initial,
  catalog,
  onSaved,
}: {
  initial: FraudSettings;
  catalog: FraudSchema;
  onSaved: () => void;
}) {
  const expectedOrg = useRef(getOrgId()).current;
  const [value, setValue] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const updateRule = (id: string, patch: Partial<FraudRule>) =>
    setValue((s) => ({
      ...s,
      rules: s.rules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  const save = async () => {
    const parsed = schema.safeParse(value);
    if (!parsed.success) {
      showErrorNotification({
        message: parsed.error.issues[0]?.message ?? "Check the settings.",
      });
      return;
    }
    setSaving(true);
    try {
      await fraud.saveSettings(
        await fraudMutationOrganization(expectedOrg),
        value,
      );
      showSuccessNotification({ message: "Fraud settings saved." });
      setConfirm(false);
      onSaved();
    } catch (e) {
      showErrorNotification({
        message: parseApiError(e, "Unable to save settings."),
      });
    } finally {
      setSaving(false);
    }
  };
  const samples: Record<string, string> = {
    first_name: "Ada",
    customer_reason: "Please contact support so we can assist you.",
    case_reference: "Reference: CASE-EXAMPLE",
  };
  const preview = [value.suspensionTitle, value.suspensionMessage]
    .map((text) =>
      text
        .replace(
          /\{\{\s*([a-z_]+)\s*}}/g,
          (token, name: string) => samples[name] ?? token,
        )
        .trim(),
    )
    .join("\n\n");

  return (
    <div className="fraud-stack">
      <SelectInput
        label="Behavioural rule mode"
        disabled={!catalog.canManage || saving}
        value={value.mode}
        options={catalog.modes.map((v) => ({ value: v, label: fraudLabel(v) }))}
        onChange={(mode: string) => setValue((s) => ({ ...s, mode }))}
      />
      <p className="fraud-muted">
        Monitoring creates cases without automatic restrictions. Blacklist
        actions remain independent of this setting. Holds stop new Kairo
        transfers until review; suspension restricts Kairo access. Orange wallet
        freezes are not connected.
      </p>
      {catalog.rules.map((definition) => {
        const rule = value.rules.find((r) => r.id === definition.id);
        if (!rule) return null;
        return (
          <div className="fraud-card" key={rule.id}>
            <SwitchInput
              label={definition.label}
              value={rule.enabled}
              disabled={!catalog.canManage || saving}
              onChange={(enabled) => updateRule(rule.id, { enabled })}
            />
            <p>{definition.description}</p>
            <div className="fraud-fields">
              <SelectInput
                label="Action in enforcement mode"
                disabled={!catalog.canManage || saving}
                value={rule.action}
                options={catalog.ruleActions.map((v) => ({
                  value: v,
                  label: fraudLabel(v),
                }))}
                onChange={(action: string) => updateRule(rule.id, { action })}
              />
              {definition.fields.map((field) => (
                <FormInput
                  key={field}
                  label={fieldLabels[field] ?? fraudLabel(field)}
                  type="number"
                  disabled={!catalog.canManage || saving}
                  value={
                    field === "minimumAmountKobo"
                      ? rule.minimumAmountKobo / 100
                      : String(rule[field as keyof FraudRule])
                  }
                  onChange={(e) =>
                    updateRule(rule.id, {
                      [field]:
                        field === "minimumAmountKobo"
                          ? Math.round(Number(e.target.value) * 100)
                          : Number(e.target.value),
                    })
                  }
                />
              ))}
            </div>
          </div>
        );
      })}
      <h3>Suspension notice</h3>
      <p>
        The saved notice is sent once when the suspended user next messages
        Kairo. Internal investigation reasons are not inserted into automated
        customer messages.
      </p>
      <p>
        Available variables:{" "}
        {catalog.variables.map((v) => `{{${v}}}`).join(", ")}
      </p>
      <FormInput
        aria-label="Title"
        label="Title"
        maxLength={100}
        disabled={!catalog.canManage || saving}
        value={value.suspensionTitle}
        onChange={(e) =>
          setValue((s) => ({ ...s, suspensionTitle: e.target.value }))
        }
      />
      <FormTextarea
        aria-label="Message"
        label="Message"
        rows={5}
        maxLength={2000}
        disabled={!catalog.canManage || saving}
        value={value.suspensionMessage}
        onChange={(e) =>
          setValue((s) => ({ ...s, suspensionMessage: e.target.value }))
        }
      />
      <div className="fraud-preview" aria-label="Suspension message preview">
        {preview}
      </div>
      {catalog.canManage && (
        <Button
          loading={saving}
          disabled={saving}
          onClick={() =>
            value.mode === "ENFORCE" ? setConfirm(true) : void save()
          }
        >
          Save settings
        </Button>
      )}
      {confirm && (
        <ConfirmationModal
          title="Enable fraud enforcement?"
          confirmButtonText="Save and enforce"
          cancelButtonText="Cancel"
          closeOnConfirm={false}
          confirming={saving}
          onClose={() => {
            if (!saving) setConfirm(false);
          }}
          onConfirm={() => void save()}
        >
          Future rule matches can hold transfers or suspend access according to
          these actions. Existing cases remain unchanged.
        </ConfirmationModal>
      )}
    </div>
  );
}

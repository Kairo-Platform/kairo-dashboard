"use client";

import { useState, type ReactNode } from "react";
import styled from "styled-components";
import { z } from "zod";
import { CheckboxInput, FormInput } from "@kairo/ui/inputs";
import type {
  FraudOnboardingIntelligence,
  FraudSchema,
} from "@/services/Fraud";
import { FraudSwitchInput } from "./FraudSwitchInput";

export const defaultFraudOnboardingIntelligence: FraudOnboardingIntelligence = {
  monitorFirstWhatsappMessage: true,
  firstMessageTypes: ["GENERIC_GREETING"],
  monitorWhatsappDisplayName: true,
  displayNameTypes: ["BLANK", "RANDOM_LOOKING"],
  referralSourceEnabled: true,
  referralSourceTypes: ["DIRECT_ORGANIC", "UNKNOWN"],
  excludeKnownReferrals: true,
  excludedRuleIds: ["RAPID_FORWARDING", "BALANCE_DEPLETION"],
  monitoredReferralCodes: [],
  accountAgeEnabled: true,
  accountAgeDays: 30,
};

const ageInDays = z.number().int().min(1).max(36500);
const referralCodes = z
  .array(
    z
      .string()
      .trim()
      .min(1)
      .max(11)
      .regex(/^[^\x00-\x1f\x7f]+$/),
  )
  .max(100);
export const fraudOnboardingIntelligenceSchema = z
  .object({
    monitorFirstWhatsappMessage: z.boolean(),
    firstMessageTypes: z.array(z.enum(["GENERIC_GREETING"])),
    monitorWhatsappDisplayName: z.boolean(),
    displayNameTypes: z.array(z.enum(["BLANK", "RANDOM_LOOKING"])),
    referralSourceEnabled: z.boolean(),
    referralSourceTypes: z.array(
      z.enum(["DIRECT_ORGANIC", "UNKNOWN", "PREFILLED_MESSAGE"]),
    ),
    excludeKnownReferrals: z.boolean(),
    excludedRuleIds: z.array(z.string()),
    monitoredReferralCodes: referralCodes,
    accountAgeEnabled: z.boolean(),
    accountAgeDays: ageInDays,
  })
  .refine(
    (value) =>
      !value.referralSourceEnabled ||
      !value.excludeKnownReferrals ||
      value.excludedRuleIds.length > 0,
    { message: "Select at least one rule for the onboarding exclusion." },
  );

function MonitoringCard({
  title,
  description,
  enabled,
  disabled,
  onChange,
  children,
}: {
  title: string;
  description: string;
  enabled: boolean;
  disabled: boolean;
  onChange: (enabled: boolean) => void;
  children: ReactNode;
}) {
  return (
    <Card>
      <header>
        <FraudSwitchInput
          label={title}
          value={enabled}
          disabled={disabled}
          onChange={onChange}
        />
        <p>{description}</p>
      </header>
      {children}
    </Card>
  );
}

function ReferralCodeInput({
  label,
  placeholder,
  value,
  disabled,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string[];
  disabled: boolean;
  onChange: (codes: string[]) => void;
}) {
  const [draft, setDraft] = useState({ source: value, text: value.join(", ") });
  // Reset unsaved input when settings are discarded or reloaded.
  if (draft.source !== value)
    setDraft({ source: value, text: value.join(", ") });
  return (
    <FormInput
      aria-label={label}
      label={label}
      placeholder={placeholder}
      disabled={disabled}
      value={draft.text}
      onChange={(event) => {
        const text = event.target.value;
        const codes = text
          .split(",")
          .map((code) => code.trim())
          .filter(Boolean);
        setDraft({ source: codes, text });
        onChange(codes);
      }}
    />
  );
}

export function FraudOnboardingSettingsForm({
  value,
  catalog,
  disabled,
  onChange,
}: {
  value: FraudOnboardingIntelligence;
  catalog: FraudSchema;
  disabled: boolean;
  onChange: (value: FraudOnboardingIntelligence) => void;
}) {
  const referralDisabled = disabled || !value.referralSourceEnabled;
  const availableRules = catalog.rules.filter((rule) =>
    (catalog.onboardingExemptibleRuleIds ?? []).includes(rule.id),
  );
  return (
    <div className="fraud-stack">
      <MonitoringCard
        title="First WhatsApp message"
        description="Capture and analyse the user's first message."
        enabled={value.monitorFirstWhatsappMessage}
        disabled={disabled}
        onChange={(monitorFirstWhatsappMessage) =>
          onChange({ ...value, monitorFirstWhatsappMessage })
        }
      >
        <Options>
          <h4>Select message to monitor</h4>
          <CheckboxInput
            name="firstMessageTypes"
            options={[
              {
                value: "GENERIC_GREETING",
                label: "Generic greetings (e.g. Hi)",
              },
            ]}
            value={value.firstMessageTypes}
            disabled={disabled || !value.monitorFirstWhatsappMessage}
            onChange={(firstMessageTypes) =>
              onChange({ ...value, firstMessageTypes })
            }
          />
        </Options>
      </MonitoringCard>
      <MonitoringCard
        title="WhatsApp display name"
        description="Detect unusual or missing WhatsApp display names."
        enabled={value.monitorWhatsappDisplayName}
        disabled={disabled}
        onChange={(monitorWhatsappDisplayName) =>
          onChange({ ...value, monitorWhatsappDisplayName })
        }
      >
        <Options>
          <h4>Select name type to monitor</h4>
          <CheckboxInput
            name="displayNameTypes"
            options={[
              { value: "BLANK", label: "Blank name" },
              { value: "RANDOM_LOOKING", label: "Random-looking name" },
            ]}
            value={value.displayNameTypes}
            disabled={disabled || !value.monitorWhatsappDisplayName}
            onChange={(displayNameTypes) =>
              onChange({ ...value, displayNameTypes })
            }
          />
        </Options>
      </MonitoringCard>
      <MonitoringCard
        title="Referral source"
        description="Detect how users were introduced to Kairo."
        enabled={value.referralSourceEnabled}
        disabled={disabled}
        onChange={(referralSourceEnabled) =>
          onChange({ ...value, referralSourceEnabled })
        }
      >
        <Options>
          <h4>Select referral type to monitor</h4>
          <CheckboxInput
            name="referralSourceTypes"
            options={[
              { value: "DIRECT_ORGANIC", label: "Direct/Organic source" },
              { value: "UNKNOWN", label: "Unknown source" },
              { value: "PREFILLED_MESSAGE", label: "Prefilled message" },
            ]}
            value={value.referralSourceTypes}
            disabled={referralDisabled}
            onChange={(referralSourceTypes) =>
              onChange({ ...value, referralSourceTypes })
            }
          />
        </Options>
        <Options>
          <CheckboxInput
            name="excludeKnownReferrals"
            options={[
              {
                value: "EXCLUDE",
                label: "Exclude users with a saved signup referral code",
              },
            ]}
            value={value.excludeKnownReferrals ? ["EXCLUDE"] : []}
            disabled={referralDisabled}
            onChange={(selected) =>
              onChange({
                ...value,
                excludeKnownReferrals: selected.includes("EXCLUDE"),
              })
            }
          />
          <ReferralCodeInput
            label="Referral codes to monitor"
            placeholder="e.g. CODE123, CODE456"
            value={value.monitoredReferralCodes}
            disabled={referralDisabled}
            onChange={(monitoredReferralCodes) =>
              onChange({ ...value, monitoredReferralCodes })
            }
          />
          <small>
            These codes keep all fraud checks active, even for older accounts.
            Separate codes with commas.
          </small>
          <CheckboxInput
            name="excludedRuleIds"
            options={availableRules.map((rule) => ({
              value: rule.id,
              label: rule.label,
            }))}
            value={value.excludedRuleIds}
            disabled={referralDisabled || !value.excludeKnownReferrals}
            onChange={(excludedRuleIds) =>
              onChange({ ...value, excludedRuleIds })
            }
          />
        </Options>
      </MonitoringCard>
      <MonitoringCard
        title="Account age"
        description="Exclude accounts from individual activity checks once they reach the minimum age."
        enabled={value.accountAgeEnabled}
        disabled={disabled}
        onChange={(accountAgeEnabled) =>
          onChange({
            ...value,
            accountAgeEnabled,
            accountAgeDays: ageInDays.safeParse(value.accountAgeDays).success
              ? value.accountAgeDays
              : defaultFraudOnboardingIntelligence.accountAgeDays,
          })
        }
      >
        <Options>
          <FormInput
            label="Minimum account age (days)"
            aria-label="Minimum account age (days)"
            placeholder="e.g. 30"
            type="number"
            min={1}
            max={36500}
            disabled={disabled || !value.accountAgeEnabled}
            value={value.accountAgeDays || ""}
            onChange={(event) =>
              onChange({ ...value, accountAgeDays: Number(event.target.value) })
            }
          />
          <small>
            Age starts when Kairo first saw the account owner. After signup,
            qualifying accounts skip rapid forwarding, balance depletion, new
            account activity and multiple funding source checks. Blacklist and
            shared account checks stay active.
          </small>
        </Options>
      </MonitoringCard>
    </div>
  );
}

const Card = styled.section`
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid ${({ theme }) => theme.colors.gray_02};
  border-radius: 1rem;
  background: ${({ theme }) => theme.colors.ui_07};
  > header {
    padding-bottom: 0.5rem;
    border-bottom: 1px solid ${({ theme }) => theme.colors.gray_02};
    p {
      margin: 0.25rem 0 0;
      color: ${({ theme }) => theme.colors.text_02};
      font-size: 0.8125rem;
    }
  }
  .fraud-toggle-row {
    padding: 0;
    border: 0;
    border-radius: 0;
  }
`;

const Options = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid ${({ theme }) => theme.colors.gray_02};
  border-radius: 1rem;
  h4 {
    margin: 0;
    padding-bottom: 0.75rem;
    font-size: 0.875rem;
    font-weight: 500;
    border-bottom: 1px solid ${({ theme }) => theme.colors.gray_02};
  }
  label {
    max-width: 100%;
    overflow-wrap: anywhere;
  }
  small {
    color: ${({ theme }) => theme.colors.text_02};
    font-size: 0.8125rem;
  }
  input:not([type="checkbox"]) {
    min-width: 0;
    width: 100%;
  }
`;

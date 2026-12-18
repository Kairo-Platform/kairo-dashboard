"use client";

import { FraudSwitchInput } from "./FraudSwitchInput";

import {
  type ChangeEvent,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
  useRef,
} from "react";
import { Icon } from "@iconify/react";
import {
  FraudGeneralSettingsLayout,
  FraudConversationSettingsLayout,
  FraudConversationWorkspace,
} from "./FraudSettingsLayouts";
import { ConversationMessagePreview } from "../flow/ConversationMessagePreview";
import {
  FraudNotificationSettingsForm,
  fraudNotificationSettingsSchema,
  defaultFraudNotifications,
} from "./FraudNotificationSettingsForm";
import {
  FraudOnboardingSettingsForm,
  fraudOnboardingIntelligenceSchema,
  defaultFraudOnboardingIntelligence,
} from "./FraudOnboardingSettingsForm";
import { FraudMessageEditor } from "./FraudMessageEditor";
import { FraudContainer } from "./styles";
import { z } from "zod";
import { ConfirmationModal } from "@kairo/ui";
import { FormInput, SelectInput } from "@kairo/ui/inputs";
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
  onboardingIntelligence: fraudOnboardingIntelligenceSchema,
  notifications: fraudNotificationSettingsSchema,
  suspensionEnabled: z.boolean(),
  blacklistEnabled: z.boolean(),
  blacklistTitle: z.string().trim().min(1).max(100),
  blacklistMessage: z.string().trim().min(1).max(2000),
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

const fieldPlaceholders: Record<string, string> = {
  windowMinutes: "e.g. 60 minutes",
  count: "e.g. 3 transactions",
  minimumAmountKobo: "e.g. 1000 (NGN)",
  percentage: "e.g. 80",
  accountAgeDays: "e.g. 7 days",
};

export type FraudSettingsFormHandle = {
  save: () => void;
  discard: () => void;
};

type FraudSettingsFormProps = {
  initial: FraudSettings;
  section: "general" | "conversations";
  catalog: FraudSchema;
  onSaved: () => void;
  onStateChange: (state: { dirty: boolean; saving: boolean }) => void;
};

export const FraudSettingsForm = forwardRef<
  FraudSettingsFormHandle,
  FraudSettingsFormProps
>(function FraudSettingsForm(
  { initial, section, catalog, onSaved, onStateChange },
  ref,
) {
  const expectedOrg = useRef(getOrgId()).current;
  const defaults = {
    notifications: defaultFraudNotifications,
    suspensionEnabled: true,
    blacklistEnabled: false,
    blacklistTitle: "Account blacklisted",
    blacklistMessage:
      "We cannot send money to this account. No money was sent.\n\n{{customer_reason}}\n\n{{case_reference}}",
  };
  const initialValue = {
    ...defaults,
    ...initial,
    onboardingIntelligence: {
      ...defaultFraudOnboardingIntelligence,
      ...initial.onboardingIntelligence,
    },
  };
  const [value, setValue] = useState(initialValue);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [active, setActive] = useState(
    section === "general" ? "setup" : "suspension",
  );
  const dirty = JSON.stringify(initialValue) !== JSON.stringify(value);
  const disabled = !catalog.canManage || saving;
  const definition = catalog.rules.find((rule) => rule.id === active);
  const rule = value.rules.find((rule) => rule.id === active);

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
  useEffect(() => {
    onStateChange({ dirty, saving });
  }, [dirty, saving, onStateChange]);

  useImperativeHandle(ref, () => ({
    save: () => {
      if (disabled || !dirty) return;
      if (value.mode === "ENFORCE" && section === "general") setConfirm(true);
      else void save();
    },
    discard: () => {
      if (!saving) setValue(initialValue);
    },
  }));

  const samples: Record<string, string> = {
    first_name: "Ada",
    customer_reason: "Please contact support so we can assist you.",
    case_reference: "Reference: CASE-EXAMPLE",
  };
  const blacklist = active === "blacklist";
  const titleKey = blacklist ? "blacklistTitle" : "suspensionTitle";
  const messageKey = blacklist ? "blacklistMessage" : "suspensionMessage";
  const enabledKey = blacklist ? "blacklistEnabled" : "suspensionEnabled";
  const preview = [value[titleKey], value[messageKey]]
    .map((text) =>
      text
        .replace(
          /\{\{\s*([a-z_]+)\s*}}/g,
          (token, name: string) => samples[name] ?? token,
        )
        .trim(),
    )
    .join("\n\n");

  const SettingsLayout =
    section === "general"
      ? FraudGeneralSettingsLayout
      : FraudConversationSettingsLayout;

  const navigation =
    section === "general"
      ? [
          {
            id: "setup",
            label: "Setup",
            description: "Monitoring and enforcement",
            icon: "solar:settings-outline",
          },
          {
            id: "onboarding",
            label: "Onboarding intelligence",
            description: "First interaction, referrals and account age",
            icon: "solar:user-check-outline",
          },
          {
            id: "notifications",
            label: "Notifications",
            description: "Admin alerts and additional contacts",
            icon: "solar:bell-outline",
          },
          ...catalog.rules.map((rule) => ({
            ...rule,
            icon: "solar:shield-warning-outline",
          })),
        ]
      : [
          {
            id: "blacklist",
            label: "Account blacklisted",
            description: "Blocked recipient notice",
            icon: "solar:shield-warning-outline",
          },
          {
            id: "suspension",
            label: "Account suspended",
            description: "Customer suspension notice",
            icon: "solar:user-block-outline",
          },
        ];

  return (
    <FraudContainer>
      <SettingsLayout>
        <aside>
          <p className="FlowConversationSettings__navLabel">
            {section === "general" ? "General settings" : "Conversation types"}
          </p>
          <nav
            className="FlowConversationSettings__nav"
            aria-label="Fraud settings sections"
          >
            {navigation.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`FlowConversationSettings__navItem${active === item.id ? " is-active" : ""}`}
                onClick={() => setActive(item.id)}
              >
                <span className="FlowConversationSettings__navItem-icon">
                  <Icon icon={item.icon} width={20} />
                </span>
                <span className="FlowConversationSettings__navItem-text">
                  <span className="FlowConversationSettings__navItem-title">
                    {item.label}
                  </span>
                  <span className="FlowConversationSettings__navItem-description">
                    {item.description}
                  </span>
                </span>
              </button>
            ))}
          </nav>
        </aside>
        {section === "general" ? (
          <section
            className={`fraud-general-panel${active === "onboarding" ? " fraud-general-panel--onboarding" : ""}`}
          >
            <header>
              <h3>
                {active === "onboarding"
                  ? "Onboarding intelligence"
                  : active === "notifications"
                    ? "Notifications"
                    : (definition?.label ?? "Setup")}
              </h3>
              <p>
                {active === "onboarding"
                  ? "Choose which onboarding signals to monitor and when to exclude individual activity rules."
                  : active === "notifications"
                    ? "Choose who receives fraud alerts and when they should be notified."
                    : (definition?.description ??
                      "Choose how Kairo responds to suspicious activity. Blacklist actions apply independently of behavioural rules.")}
              </p>
            </header>
            {active === "onboarding" ? (
              <FraudOnboardingSettingsForm
                value={value.onboardingIntelligence}
                catalog={catalog}
                disabled={disabled}
                onChange={(onboardingIntelligence) =>
                  setValue((current) => ({
                    ...current,
                    onboardingIntelligence,
                  }))
                }
              />
            ) : active === "notifications" ? (
              <FraudNotificationSettingsForm
                value={value.notifications}
                catalog={catalog}
                disabled={disabled}
                onChange={(notifications) =>
                  setValue((current) => ({ ...current, notifications }))
                }
              />
            ) : active === "setup" ? (
              <>
                <SelectInput
                  label="Behavioural rule mode"
                  placeholder="Select a monitoring mode"
                  disabled={disabled}
                  value={value.mode}
                  options={catalog.modes.map((mode) => ({
                    value: mode,
                    label: fraudLabel(mode),
                  }))}
                  onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                    setValue((current) => ({
                      ...current,
                      mode: event.target.value,
                    }))
                  }
                />
                <p className="fraud-muted">
                  Enforcement applies the configured rule actions. Holds stop
                  Kairo transfers and bill payments until review, including
                  payments awaiting authorization. Suspension restricts Kairo
                  access. Monitoring creates cases without automatic
                  restrictions.
                </p>
              </>
            ) : (
              rule &&
              definition && (
                <>
                  <FraudSwitchInput
                    label="Enable rule"
                    value={rule.enabled}
                    disabled={disabled}
                    onChange={(enabled) => updateRule(rule.id, { enabled })}
                  />
                  <SelectInput
                    label="Action in enforcement mode"
                    placeholder="Select an action when this rule matches"
                    disabled={disabled}
                    value={rule.action}
                    options={catalog.ruleActions.map((action) => ({
                      value: action,
                      label: fraudLabel(action),
                    }))}
                    onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                      updateRule(rule.id, { action: event.target.value })
                    }
                  />
                  {definition.fields.map((field) => (
                    <FormInput
                      key={field}
                      aria-label={fieldLabels[field] ?? fraudLabel(field)}
                      label={fieldLabels[field] ?? fraudLabel(field)}
                      placeholder={
                        fieldPlaceholders[field] ??
                        `Enter ${fraudLabel(field).toLowerCase()}`
                      }
                      type="number"
                      disabled={disabled}
                      value={
                        field === "minimumAmountKobo"
                          ? rule.minimumAmountKobo / 100
                          : String(rule[field as keyof FraudRule])
                      }
                      onChange={(event) =>
                        updateRule(rule.id, {
                          [field]:
                            field === "minimumAmountKobo"
                              ? Math.round(Number(event.target.value) * 100)
                              : Number(event.target.value),
                        })
                      }
                    />
                  ))}
                </>
              )
            )}
          </section>
        ) : (
          <FraudConversationWorkspace>
            <div className="FlowConversationSettings__workspace">
              <section className="FlowConversationSettings__main">
                <header className="FlowConversationSettings__conversationHeader">
                  <div>
                    <h3 className="FlowConversationSettings__conversationTitle">
                      {blacklist ? "Account blacklisted" : "Account suspended"}
                    </h3>
                    <p className="FlowConversationSettings__conversationDescription">
                      {blacklist
                        ? "Shown when a blacklist rule blocks or holds a transfer to a recipient. Disabling this notice keeps a brief transfer failure reply."
                        : "Sent once when a suspended customer next messages Kairo. Disabling this notice keeps access suspended without sending it."}{" "}
                      Internal investigation notes are never included.
                    </p>
                  </div>
                </header>
                <FraudSwitchInput
                  label="Enable notification"
                  value={value[enabledKey]}
                  disabled={disabled}
                  onChange={(enabled) =>
                    setValue((current) => ({
                      ...current,
                      [enabledKey]: enabled,
                    }))
                  }
                />
                <FraudMessageEditor
                  key={active}
                  value={{ title: value[titleKey], message: value[messageKey] }}
                  variables={catalog.variables}
                  disabled={disabled}
                  onChange={(patch) =>
                    setValue((current) => ({
                      ...current,
                      [titleKey]: patch.title ?? current[titleKey],
                      [messageKey]: patch.message ?? current[messageKey],
                    }))
                  }
                />
              </section>
              <ConversationMessagePreview message={preview} />
            </div>
          </FraudConversationWorkspace>
        )}
      </SettingsLayout>
      {confirm && (
        <ConfirmationModal
          title="Enable fraud enforcement?"
          subtitle="Future rule matches can hold transfers or suspend access according to these actions. Existing cases remain unchanged."
          actionsAlign="flex-end"
          confirmButtonText="Save and enforce"
          cancelButtonText="Cancel"
          closeOnConfirm={false}
          confirming={saving}
          onClose={() => {
            if (!saving) setConfirm(false);
          }}
          onConfirm={() => void save()}
        />
      )}
    </FraudContainer>
  );
});

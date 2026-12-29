"use client";

import { useEffect, useState, type FormEvent } from "react";
import styled from "styled-components";
import Image from "next/image";
import { Button, ButtonClass, ButtonSize, Flex } from "@kairo/ui";
import {
  CheckboxInput,
  FormInput,
  FormTextarea,
  SelectInput,
} from "@kairo/ui/inputs";
import { showErrorNotification } from "@kairo/utils";
import BusinessDocumentInput from "./BusinessDocumentInput";
import BusinessCoverInput from "./BusinessCoverInput";
import {
  actionFormService,
  businessSetupSchema,
  businessSetupSteps,
  businessCategoryOptions,
  registrationOptions,
  engagementOptions,
  messageTypeOptions,
  briefingOptions,
  reportOptions,
  type ActionFormSession,
  type BusinessSetupFields,
  type BusinessSetupStep,
} from "@/services/secure-forms/actions";

const Content = styled.div`
  min-width: 0;
  .cover-preview {
    width: 100%;
    height: auto;
    max-height: 220px;
    object-fit: contain;
    border-radius: 8px;
  }
  fieldset {
    border: 0;
    padding: 0;
    margin: 0;
    min-width: 0;
  }
  legend {
    margin-bottom: 20px;
    line-height: 1.5;
    font-weight: 500;
  }
  .option-description {
    display: block;
    font-size: 0.875rem;
    margin-top: 4px;
    color: ${({ theme }) => theme.colors.text_02};
  }
  .summary {
    padding: 16px;
    border-radius: 12px;
    background: ${({ theme }) => theme.colors.gray_02};
    overflow-wrap: anywhere;
    white-space: pre-line;
  }
  input,
  textarea {
    width: 100%;
    min-width: 0;
    font-size: 16px;
  }
  label {
    white-space: normal;
  }
  .actions {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }
`;

const fieldsByStep: Record<BusinessSetupStep, string[]> = {
  BUSINESS_INFO: [
    "businessName",
    "businessType",
    "description",
    "email",
    "address",
    "serviceArea",
    "companyType",
  ],
  BUSINESS_CAC: ["rcNumber"],
  BUSINESS_CATEGORIES: ["categories"],
  BUSINESS_ENGAGEMENT: ["engagementFrequency"],
  BUSINESS_MESSAGES: ["messageTypes"],
  BUSINESS_BRIEFINGS: ["briefingSlots"],
  BUSINESS_REPORTS: ["monthlyReportTiming"],
  BUSINESS_REVIEW: ["decision"],
};
const headings: Record<BusinessSetupStep, string> = {
  BUSINESS_INFO: "Set up your business",
  BUSINESS_CAC: "CAC registration",
  BUSINESS_CATEGORIES: "Business categories",
  BUSINESS_ENGAGEMENT: "Customer engagement",
  BUSINESS_MESSAGES: "Customer updates",
  BUSINESS_BRIEFINGS: "Daily briefing",
  BUSINESS_REPORTS: "Monthly reports",
  BUSINESS_REVIEW: "Review your business",
};
const infoFields = [
  [
    "businessName",
    "Business name",
    "Enter your registered or trading name",
    120,
  ],
  [
    "businessType",
    "Business type",
    "For example, fashion, retail or services",
    120,
  ],
  [
    "description",
    "Business description",
    "What does your business sell?",
    2000,
  ],
  ["email", "Business email", "you@example.com", 255],
  ["address", "Business address", "Street address, city and state", 500],
] as const;

export default function BusinessSetupForm({
  session,
  onSession,
}: {
  session: ActionFormSession;
  onSession: (value: ActionFormSession) => void;
}) {
  const [service] = useState(() => actionFormService("business_setup"));
  const [fields, setFields] = useState<BusinessSetupFields>({
    companyType: "NONE",
    ...session.data.values,
  });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const clear = () => setFields({});
    window.addEventListener("pagehide", clear);
    return () => window.removeEventListener("pagehide", clear);
  }, []);
  if (!businessSetupSteps.includes(session.stage as BusinessSetupStep))
    return null;
  const stage = session.stage as BusinessSetupStep;
  const value = (key: string) =>
    typeof fields[key] === "string" ? (fields[key] as string) : "";
  const set = (key: string, entry: string | string[]) =>
    setFields((old) => ({ ...old, [key]: entry }));

  async function save(decision = "CONFIRM") {
    if (busy) return;
    const data: BusinessSetupFields = { setup_version: "2" };
    for (const key of fieldsByStep[stage])
      data[key] =
        key === "decision"
          ? decision
          : (fields[key] ??
            ([
              "categories",
              "messageTypes",
              "briefingSlots",
              "monthlyReportTiming",
            ].includes(key)
              ? []
              : ""));
    const parsed = businessSetupSchema.safeParse({
      action: "submit",
      screen: stage,
      data,
    });
    if (!parsed.success) {
      showErrorNotification({
        message:
          parsed.error.issues[0]?.message ?? "Please check your details.",
      });
      return;
    }
    setBusy(true);
    try {
      const next = await service.submit(parsed.data);
      if (!next.data.show_error)
        setFields(next.stage === "DONE" ? {} : (next.data.values ?? fields));
      onSession(next);
      if (next.data.show_error)
        showErrorNotification({
          message: next.data.error_message || "Please check your details.",
        });
      if (next.stage === "DONE") setFields({});
    } catch (error) {
      showErrorNotification({
        message:
          error instanceof Error
            ? error.message
            : "Unable to save your details. Please try again.",
      });
      try {
        const current = await service.session();
        if (current.stage !== stage)
          setFields(
            current.stage === "DONE" ? {} : (current.data.values ?? fields),
          );
        onSession(current);
      } catch {
        // Preserve the current fields for a deliberate retry.
      }
    } finally {
      setBusy(false);
    }
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    void save();
  }
  function checkboxes(
    key: string,
    label: string,
    options: { value: string; label: string; description?: string }[],
  ) {
    return (
      <fieldset>
        <legend>{label}</legend>
        <CheckboxInput
          name={key}
          disabled={busy}
          value={Array.isArray(fields[key]) ? (fields[key] as string[]) : []}
          options={options.map((option) => ({
            value: option.value,
            label: (
              <span>
                {option.label}
                {option.description && (
                  <span className="option-description">
                    {option.description}
                  </span>
                )}
              </span>
            ),
          }))}
          onChange={(selected) => set(key, selected)}
        />
      </fieldset>
    );
  }
  return (
    <Content aria-busy={busy}>
      <h1>{headings[stage]}</h1>
      <form onSubmit={submit} autoComplete="off">
        {stage === "BUSINESS_INFO" && (
          <>
            <small>
              Tell us about your business. You can review the details before
              saving.
            </small>
            {infoFields.map(([key, label, placeholder, maxLength]) =>
              key === "description" ? (
                <FormTextarea
                  key={key}
                  name={key}
                  label={label}
                  placeholder={placeholder}
                  required
                  maxLength={maxLength}
                  disabled={busy}
                  value={value(key)}
                  onChange={(event) => set(key, event.target.value)}
                />
              ) : (
                <FormInput
                  key={key}
                  name={key}
                  label={label}
                  placeholder={placeholder}
                  type={key === "email" ? "email" : "text"}
                  required
                  maxLength={maxLength}
                  disabled={busy}
                  autoComplete="off"
                  value={value(key)}
                  onChange={(event) => set(key, event.target.value)}
                />
              ),
            )}
            <FormInput
              name="serviceArea"
              label="Public service area (optional)"
              placeholder="For example, Lagos and Abuja"
              maxLength={500}
              disabled={busy}
              value={value("serviceArea")}
              autoComplete="off"
              onChange={(event) => set("serviceArea", event.target.value)}
            />
            <SelectInput
              name="companyType"
              label="CAC registration"
              placeholder="Choose your registration type"
              options={registrationOptions}
              value={value("companyType") || "NONE"}
              disabled={busy}
              onChange={(selected: string) => set("companyType", selected)}
            />
            <BusinessCoverInput
              session={session}
              disabled={busy}
              onBusy={setBusy}
              onSession={onSession}
            />
            <small>
              Customers can see your business name, description, service area
              and cover when you publish your store. Your email, business
              address and registration documents stay private.
            </small>
          </>
        )}
        {stage === "BUSINESS_CAC" && (
          <>
            <FormInput
              name="rcNumber"
              label="Registration number"
              placeholder="Enter your CAC registration number"
              required
              maxLength={120}
              disabled={busy}
              value={value("rcNumber")}
              autoComplete="off"
              onChange={(event) => set("rcNumber", event.target.value)}
            />
            <BusinessDocumentInput
              session={session}
              disabled={busy}
              onBusy={setBusy}
              onSession={onSession}
            />
          </>
        )}
        {stage === "BUSINESS_CATEGORIES" &&
          checkboxes(
            "categories",
            "What does your business sell?",
            businessCategoryOptions,
          )}
        {stage === "BUSINESS_ENGAGEMENT" && (
          <>
            <SelectInput
              name="engagementFrequency"
              label="How often should Kairo contact your customers?"
              placeholder="Choose a frequency"
              options={engagementOptions}
              value={value("engagementFrequency")}
              disabled={busy}
              onChange={(selected: string) =>
                set("engagementFrequency", selected)
              }
            />
            <small>
              Only customers who opt in can receive updates. You can leave this
              off.
            </small>
          </>
        )}
        {stage === "BUSINESS_MESSAGES" && (
          <>
            {checkboxes(
              "messageTypes",
              "Which updates should customers receive?",
              messageTypeOptions,
            )}
            <small>
              After activation, ask Kairo to preview customer updates.
            </small>
          </>
        )}
        {stage === "BUSINESS_BRIEFINGS" && (
          <>
            {checkboxes(
              "briefingSlots",
              "When should Kairo send your daily briefings?",
              briefingOptions,
            )}
            <small>
              Leave all options unselected to keep daily briefings off.
            </small>
          </>
        )}
        {stage === "BUSINESS_REPORTS" && (
          <>
            {checkboxes(
              "monthlyReportTiming",
              "When should Kairo send your monthly reports?",
              reportOptions,
            )}
            <small>
              Leave all options unselected to keep monthly reports off.
            </small>
          </>
        )}
        {stage === "BUSINESS_REVIEW" && (
          <>
            {session.data.coverUrl && (
              <Image
                unoptimized
                width={480}
                height={270}
                className="cover-preview"
                src={session.data.coverUrl}
                alt="Your store cover"
                referrerPolicy="no-referrer"
              />
            )}
            <div className="summary">{session.data.summary}</div>
          </>
        )}
        <Flex className="actions">
          {stage === "BUSINESS_REVIEW" && (
            <Button
              type="button"
              classes={[ButtonClass.OUTLINED]}
              disabled={busy}
              onClick={() => void save("EDIT")}
            >
              Edit details
            </Button>
          )}
          <Button
            type="submit"
            classes={[ButtonClass.SOLID]}
            size={stage === "BUSINESS_REVIEW" ? undefined : ButtonSize.FULL}
            disabled={busy}
            style={{ minWidth: "8rem" }}
          >
            {busy
              ? "Saving…"
              : stage === "BUSINESS_REVIEW"
                ? "Confirm and save"
                : "Continue"}
          </Button>
        </Flex>
      </form>
    </Content>
  );
}

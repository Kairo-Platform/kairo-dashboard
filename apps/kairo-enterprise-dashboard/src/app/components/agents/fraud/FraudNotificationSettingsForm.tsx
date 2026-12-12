"use client";

import { FraudSwitchInput } from "./FraudSwitchInput";

import { type ChangeEvent, useState } from "react";
import styled from "styled-components";
import { Icon } from "@iconify/react";
import { z } from "zod";
import {
  Button,
  ButtonClass,
  ConfirmationModal,
  EmptyState,
  Modal,
} from "@kairo/ui";
import { FormInput, SelectInput } from "@kairo/ui/inputs";
import { showErrorNotification } from "@kairo/utils";
import {
  fraudLabel,
  type FraudNotificationContact,
  type FraudNotificationSettings,
  type FraudSchema,
} from "@/services/Fraud";
import { FraudModalFooter } from "./styles";

const contactSchema = z
  .object({
    id: z.string().uuid(),
    name: z.string().trim().min(1, "Enter a contact name.").max(120),
    channel: z.enum(["EMAIL", "WHATSAPP"]),
    target: z
      .string()
      .trim()
      .min(1, "Enter an email address or WhatsApp number."),
    enabled: z.boolean(),
  })
  .superRefine((value, ctx) => {
    const valid =
      value.channel === "EMAIL"
        ? z.string().email().max(320).safeParse(value.target).success
        : /^\+?[0-9 ()-]{7,32}$/.test(value.target);
    if (!valid)
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["target"],
        message:
          value.channel === "EMAIL"
            ? "Enter a valid email address."
            : "Enter a WhatsApp number with its country code.",
      });
  });
export const fraudNotificationSettingsSchema = z
  .object({
    notifyAdmins: z.boolean(),
    triggers: z.array(z.string()),
    contacts: z.array(contactSchema).max(20),
  })
  .refine(
    (value) =>
      value.notifyAdmins || value.contacts.some((contact) => contact.enabled),
    {
      message:
        "Enable organization admin emails or at least one notification contact.",
      path: ["notifyAdmins"],
    },
  );
export const defaultFraudNotifications: FraudNotificationSettings = {
  notifyAdmins: true,
  triggers: [
    "CASE_OPENED",
    "BLACKLIST_MATCH",
    "TRANSFER_HELD",
    "ACCOUNT_SUSPENDED",
  ],
  contacts: [],
};

const triggerNames: Record<string, string> = {
  CASE_OPENED: "New or reopened fraud case",
  BLACKLIST_MATCH: "Blacklist match",
  TRANSFER_HELD: "Transfer held for review",
  ACCOUNT_SUSPENDED: "Account suspended",
};

export function FraudNotificationSettingsForm({
  value,
  catalog,
  disabled,
  onChange,
}: {
  value: FraudNotificationSettings;
  catalog: FraudSchema;
  disabled: boolean;
  onChange: (value: FraudNotificationSettings) => void;
}) {
  const [editing, setEditing] = useState<FraudNotificationContact | null>(null);
  const [removing, setRemoving] = useState<FraudNotificationContact | null>(
    null,
  );
  const set = (patch: Partial<FraudNotificationSettings>) => {
    const next = { ...value, ...patch };
    if (
      !next.notifyAdmins &&
      !next.contacts.some((contact) => contact.enabled)
    ) {
      showErrorNotification({
        message:
          "Enable organization admin emails or at least one notification contact.",
      });
      return false;
    }
    onChange(next);
    return true;
  };
  const saveContact = () => {
    if (disabled || !editing) return;
    const parsed = contactSchema.safeParse(editing);
    if (!parsed.success) {
      showErrorNotification({
        message:
          parsed.error.issues[0]?.message ?? "Check the contact details.",
      });
      return;
    }
    const contact = {
      ...parsed.data,
      target:
        parsed.data.channel === "EMAIL"
          ? parsed.data.target.toLowerCase()
          : parsed.data.target,
    };
    if (
      value.contacts.some(
        (item) =>
          item.id !== contact.id &&
          item.channel === contact.channel &&
          item.target.toLowerCase() === contact.target.toLowerCase(),
      )
    ) {
      showErrorNotification({
        message: "This contact is already on the notification list.",
      });
      return;
    }
    set({
      contacts: value.contacts.some((item) => item.id === contact.id)
        ? value.contacts.map((item) =>
            item.id === contact.id ? contact : item,
          )
        : [...value.contacts, contact],
    });
    setEditing(null);
  };
  return (
    <NotificationSettings>
      <FraudSwitchInput
        label="Email organization admins"
        value={value.notifyAdmins}
        disabled={disabled}
        onChange={(notifyAdmins) => set({ notifyAdmins })}
      />
      <p className="fraud-muted">
        Alerts go to verified admin emails for this organization, including when
        admins are logged out. Keep this enabled unless at least one additional
        contact is enabled.
      </p>
      <section className="fraud-stack">
        <h4>Notify when</h4>
        {(
          catalog.notificationTriggers ?? defaultFraudNotifications.triggers
        ).map((trigger) => (
          <FraudSwitchInput
            key={trigger}
            name={`notify-${trigger}`}
            label={triggerNames[trigger] ?? fraudLabel(trigger)}
            disabled={disabled}
            value={value.triggers.includes(trigger)}
            onChange={(enabled) =>
              set({
                triggers: enabled
                  ? [...value.triggers, trigger]
                  : value.triggers.filter((item) => item !== trigger),
              })
            }
          />
        ))}
      </section>
      <section className="fraud-stack">
        <div className="notification-heading">
          <h4>Additional contacts</h4>
          {catalog.canManage && (
            <Button
              style={{ minWidth: "5rem" }}
              classes={[ButtonClass.OUTLINED]}
              disabled={disabled || value.contacts.length >= 20}
              onClick={() =>
                setEditing({
                  id: crypto.randomUUID(),
                  name: "",
                  channel: "EMAIL",
                  target: "",
                  enabled: true,
                })
              }
            >
              Add contact
            </Button>
          )}
        </div>
        {value.contacts.length === 0 ? (
          <EmptyState
            title="No additional contacts"
            message="Add an email address or WhatsApp number to receive fraud alerts."
            icon={<Icon icon="solar:bell-outline" width={36} />}
          />
        ) : (
          value.contacts.map((contact) => (
            <div key={contact.id} className="notification-contact">
              <div className="notification-contact-details">
                <strong>{contact.name}</strong>
                <span>
                  {fraudLabel(contact.channel)} · {contact.target}
                </span>
              </div>
              <FraudSwitchInput
                name={`contact-${contact.id}`}
                label={`Enable ${contact.name}`}
                value={contact.enabled}
                disabled={disabled}
                onChange={(enabled) =>
                  set({
                    contacts: value.contacts.map((item) =>
                      item.id === contact.id ? { ...item, enabled } : item,
                    ),
                  })
                }
              />
              {catalog.canManage && (
                <div className="notification-contact-actions">
                  <Button
                    classes={[ButtonClass.ICON_ONLY]}
                    aria-label={`Edit ${contact.name}`}
                    disabled={disabled}
                    onClick={() => setEditing(contact)}
                  >
                    <Icon icon="solar:pen-outline" width={18} />
                  </Button>
                  <Button
                    classes={[ButtonClass.ICON_ONLY]}
                    aria-label={`Remove ${contact.name}`}
                    disabled={disabled}
                    onClick={() => setRemoving(contact)}
                  >
                    <Icon icon="solar:trash-bin-trash-outline" width={18} />
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </section>
      {editing && (
        <Modal
          title={
            value.contacts.some((item) => item.id === editing.id)
              ? "Edit notification contact"
              : "Add notification contact"
          }
          subtitle="Choose a trusted contact for fraud alerts. Changes apply when you save settings."
          onClose={() => setEditing(null)}
          Footer={() => (
            <FraudModalFooter>
              <Button
                style={{ minWidth: "5rem" }}
                classes={[ButtonClass.OUTLINED]}
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button
                style={{ minWidth: "5rem" }}
                classes={[ButtonClass.SOLID]}
                disabled={disabled}
                onClick={saveContact}
              >
                Save contact
              </Button>
            </FraudModalFooter>
          )}
        >
          <div className="fraud-stack">
            <FormInput
              label="Contact name"
              aria-label="Contact name"
              placeholder="e.g. Security team"
              value={editing.name}
              onChange={(event) =>
                setEditing({ ...editing, name: event.target.value })
              }
            />
            <SelectInput
              label="Channel"
              placeholder="Select a channel"
              value={editing.channel}
              options={(
                catalog.notificationChannels ?? ["EMAIL", "WHATSAPP"]
              ).map((channel) => ({
                value: channel,
                label: channel === "WHATSAPP" ? "WhatsApp" : "Email",
              }))}
              onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                setEditing({
                  ...editing,
                  channel: event.target.value,
                  target: "",
                })
              }
            />
            <FormInput
              type={editing.channel === "EMAIL" ? "email" : "tel"}
              aria-label={
                editing.channel === "EMAIL"
                  ? "Email address"
                  : "WhatsApp number"
              }
              label={
                editing.channel === "EMAIL"
                  ? "Email address"
                  : "WhatsApp number"
              }
              placeholder={
                editing.channel === "EMAIL"
                  ? "security@example.com"
                  : "+234 801 234 5678"
              }
              value={editing.target}
              onChange={(event) =>
                setEditing({ ...editing, target: event.target.value })
              }
            />
          </div>
        </Modal>
      )}
      {removing && (
        <ConfirmationModal
          title="Remove notification contact?"
          subtitle={`Remove ${removing.name} from fraud alerts. Saving settings will also cancel their pending notifications.`}
          actionsAlign="flex-end"
          confirmButtonText="Remove contact"
          confirmButtonClasses={[ButtonClass.SOLID_RED]}
          cancelButtonText="Cancel"
          closeOnConfirm={false}
          onClose={() => setRemoving(null)}
          onConfirm={() => {
            if (disabled) return;
            if (
              set({
                contacts: value.contacts.filter(
                  (item) => item.id !== removing.id,
                ),
              })
            ) {
              setRemoving(null);
            }
          }}
        />
      )}
    </NotificationSettings>
  );
}
const NotificationSettings = styled.div`
  display: grid;
  gap: 1.5rem;
  min-width: 0;
  h4 {
    font-size: 1rem;
    font-weight: 500;
  }
  .notification-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .notification-contact {
    display: grid;
    gap: 0.75rem;
    position: relative;
    padding: 1rem;
    border: 1px solid ${({ theme }) => theme.colors.gray_02};
    border-radius: 0.75rem;
  }
  .notification-contact-details {
    display: grid;
    gap: 0.25rem;
    padding-right: 4rem;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .notification-contact-details span {
    color: ${({ theme }) => theme.colors.text_02};
    font-size: 0.8125rem;
  }
  .notification-contact-actions {
    display: flex;
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
    gap: 0.5rem;
  }
  .notification-contact-actions button {
    padding: 0;
    width: 1.75rem;
    height: 1.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

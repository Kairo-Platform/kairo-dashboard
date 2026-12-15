"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { useEntity } from "simpler-state";
import { Button, ButtonClass, Flex, Loading } from "@kairo/ui";
import { DashboardLayout } from "@/app/components/dashboard";
import { fetchFraud, fraudStore } from "@/app/store/fraud";
import { getOrgId } from "@/lib/auth/client";
import { FlowSettingsHub } from "../flow/FlowSettingsHub";
import {
  FraudSettingsForm,
  type FraudSettingsFormHandle,
} from "./FraudSettingsForm";

export const fraudSettingsCards = [
  {
    id: "general",
    title: "General settings",
    description: "Setup, onboarding intelligence and behavioural rules",
    icon: "solar:settings-outline",
    href: "/agents/fraud/settings/general-settings",
  },
  {
    id: "conversations",
    title: "Conversation settings",
    description: "Blacklist and suspension notices",
    icon: "solar:chat-round-line-outline",
    href: "/agents/fraud/settings/conversations-settings",
  },
];

export function FraudSettingsPage({
  section,
}: {
  section?: "general" | "conversations";
}) {
  const router = useRouter();
  const state = useEntity(fraudStore);
  const form = useRef<FraudSettingsFormHandle>(null);
  const [formState, setFormState] = useState({ dirty: false, saving: false });
  const ready =
    !state.error &&
    !state.fetching &&
    state.orgId === getOrgId() &&
    !!state.settings &&
    !!state.schema;
  const reload = () =>
    void fetchFraud("settings", {}, undefined, { force: true });
  useEffect(() => {
    if (section) void fetchFraud("settings");
  }, [section]);
  const title =
    section === "general"
      ? "General settings"
      : section === "conversations"
        ? "Conversation settings"
        : "Settings";
  return (
    <DashboardLayout
      pageTitle={title}
      subTitle={
        section === "general"
          ? "Configure fraud monitoring and the actions taken when a rule matches."
          : section === "conversations"
            ? "Customize and enable customer notices for blacklisted accounts and suspended access."
            : undefined
      }
      appendElementToHeading={
        section && ready && state.schema?.canManage && formState.dirty ? (
          <Flex gap="0.75rem" align="center">
            <div>
              <Button
                classes={[
                  ButtonClass.OUTLINED_GREY_TO_PRIMARY,
                  ButtonClass.ICON_ONLY,
                ]}
                aria-label="Discard changes"
                disabled={formState.saving}
                onClick={() => form.current?.discard()}
              >
                <Icon icon="solar:restart-outline" width={20} />
              </Button>
            </div>
            <div>
              <Button
                style={{ minWidth: "5rem" }}
                classes={[ButtonClass.SOLID]}
                loading={formState.saving}
                disabled={formState.saving}
                onClick={() => form.current?.save()}
              >
                Save settings
              </Button>
            </div>
          </Flex>
        ) : null
      }
      breadcrumbs={[
        { title: "Agents", onClick: () => router.push("/agents") },
        { title: "Fraud", onClick: () => router.push("/agents/fraud") },
        {
          title: "Settings",
          ...(section
            ? { onClick: () => router.push("/agents/fraud/settings") }
            : {}),
        },
        ...(section ? [{ title }] : []),
      ]}
    >
      {!section ? (
        <FlowSettingsHub cards={fraudSettingsCards} />
      ) : state.error ? null : state.fetching ||
        state.orgId !== getOrgId() ||
        !state.settings ||
        !state.schema ? (
        <Flex justify="center" align="center" style={{ minHeight: "14rem" }}>
          <Loading>Loading settings...</Loading>
        </Flex>
      ) : (
        <FraudSettingsForm
          key={`${section}:${state.settings.version}`}
          ref={form}
          onStateChange={setFormState}
          section={section}
          initial={state.settings}
          catalog={state.schema}
          onSaved={reload}
        />
      )}
    </DashboardLayout>
  );
}

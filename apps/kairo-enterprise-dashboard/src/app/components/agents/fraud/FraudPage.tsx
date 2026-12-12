"use client";

import { useEffect, useState } from "react";
import { useEntity } from "simpler-state";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, ButtonClass, Flex, Loading, Tabs } from "@kairo/ui";
import { DashboardLayout } from "@/app/components/dashboard";
import { FraudTableFilters } from "./FraudTableFilters";
import { FlowSettingsHub } from "../flow/FlowSettingsHub";
import { fraudSettingsCards } from "./FraudSettingsPage";
import { fetchFraud, fraudStore } from "@/app/store/fraud";
import { getOrgId } from "@/lib/auth/client";
import {
  fraudLabel,
  fraudRequestKey,
  type BlacklistRecord,
  type FraudSection,
} from "@/services/Fraud";
import { FraudContainer } from "./styles";
import { BlacklistModal } from "./BlacklistModal";
import { BlacklistImport } from "./BlacklistImport";
import {
  FraudAuditTable,
  FraudNotificationsTable,
  FraudBlacklistTable,
  FraudCasesTable,
  FraudTransactionsTable,
} from "./FraudTables";

const sections: FraudSection[] = [
  "cases",
  "blacklist",
  "transactions",
  "settings",
  "audit",
  "notifications",
];

export function FraudPage() {
  const router = useRouter();
  const params = useSearchParams();
  const state = useEntity(fraudStore);
  const section = sections.includes(params.get("tab") as FraudSection)
    ? (params.get("tab") as FraudSection)
    : "cases";
  const [editing, setEditing] = useState<BlacklistRecord | "new" | null>(null);
  const [importing, setImporting] = useState(false);

  const requestKey = fraudRequestKey(
    section,
    Object.fromEntries(params.entries()),
  );
  useEffect(() => {
    const { section, query } = JSON.parse(requestKey);
    void fetchFraud(section, query);
  }, [requestKey]);

  const current = state.orgId === getOrgId() && state.queryKey === requestKey;

  const reload = () =>
    void fetchFraud(section, Object.fromEntries(params.entries()), undefined, {
      force: true,
    });
  const visibleSections = sections.filter(
    (tab) =>
      tab !== "settings" &&
      (tab !== "notifications" || state.schema?.canManage),
  );

  return (
    <DashboardLayout
      pageTitle="Fraud"
      subTitle="Review suspicious activity, manage blacklisted accounts and protect your customers."
      breadcrumbs={[
        { title: "Agents", onClick: () => router.push("/agents") },
        { title: "Fraud" },
      ]}
      appendElementToHeading={
        <Button
          style={{ minWidth: "5rem" }}
          classes={[ButtonClass.OUTLINED_GREY_TO_PRIMARY]}
          onClick={() => router.push("/agents/fraud/settings")}
        >
          Settings
        </Button>
      }
    >
      <FraudContainer>
        <Tabs
          tabsWrapperClassName="fraud-navigation-tabs"
          activeTabIndex={visibleSections.findIndex((tab) => tab === section)}
          onActiveTabChange={(index) =>
            router.push(`?tab=${visibleSections[index]}`)
          }
          tabs={visibleSections.map((tab) => ({
            title:
              tab === "cases"
                ? "Alerts and cases"
                : tab === "notifications"
                  ? "Admin notifications"
                  : fraudLabel(tab),
          }))}
        />
        {["cases", "blacklist", "notifications"].includes(section) && (
          <Flex gap="1rem" align="center" wrap="wrap" justify="space-between">
            <FraudTableFilters
              key={`${section}:${params}`}
              section={section}
              catalog={state.schema}
            />
            {section === "blacklist" && state.schema?.canManage && (
              <Flex gap="0.75rem" wrap="wrap">
                <div>
                  <Button
                    style={{ minWidth: "5rem" }}
                    classes={[ButtonClass.OUTLINED]}
                    onClick={() => setImporting(true)}
                  >
                    Import CSV
                  </Button>
                </div>
                <div>
                  <Button
                    style={{ minWidth: "5rem" }}
                    classes={[ButtonClass.SOLID]}
                    onClick={() => setEditing("new")}
                  >
                    Add account
                  </Button>
                </div>
              </Flex>
            )}
          </Flex>
        )}
        {state.error ? null : state.fetching || !current ? (
          <Flex justify="center" align="center" style={{ minHeight: "14rem" }}>
            <Loading>Loading fraud data...</Loading>
          </Flex>
        ) : (
          <>
            <div className="fraud-table">
              {state.cases && (
                <FraudCasesTable
                  data={state.cases}
                  onView={(id) => router.push(`/agents/fraud/cases/${id}`)}
                />
              )}
              {state.blacklist && (
                <FraudBlacklistTable
                  data={state.blacklist}
                  onView={(r) => setEditing(r)}
                />
              )}
              {state.transactions && (
                <FraudTransactionsTable data={state.transactions} />
              )}
              {state.audit && <FraudAuditTable data={state.audit} />}
              {state.notifications && (
                <FraudNotificationsTable data={state.notifications} />
              )}
            </div>
            {section === "settings" && (
              <FlowSettingsHub cards={fraudSettingsCards} />
            )}
          </>
        )}
        {editing && state.schema && (
          <BlacklistModal
            record={editing === "new" ? undefined : editing}
            catalog={state.schema}
            onClose={() => setEditing(null)}
            onSaved={reload}
            onViewTransactions={() => {
              if (editing !== "new")
                router.push(
                  `?tab=transactions&bankCode=${encodeURIComponent(editing.input.bankCode)}&accountNumber=${encodeURIComponent(editing.input.accountNumber)}`,
                );
              setEditing(null);
            }}
          />
        )}
        {importing && (
          <BlacklistImport
            onClose={() => setImporting(false)}
            onSaved={reload}
          />
        )}
      </FraudContainer>
    </DashboardLayout>
  );
}

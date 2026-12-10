"use client";

import { useEffect, useMemo, useState } from "react";
import { useEntity } from "simpler-state";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, ButtonClass, Flex, Loading, Tab } from "@kairo/ui";
import { FormInput, SelectInput } from "@kairo/ui/inputs";
import { DashboardLayout } from "@/app/components/dashboard";
import { DashboardFilter } from "@/app/components/dashbaord-analytics/DashboardFilter";
import { fetchFraud, fraudStore } from "@/app/store/fraud";
import { getOrgId } from "@/lib/auth/client";
import {
  fraudLabel,
  type BlacklistRecord,
  type FraudSection,
} from "@/services/Fraud";
import { FraudContainer } from "./styles";
import { BlacklistModal } from "./BlacklistModal";
import { BlacklistImport } from "./BlacklistImport";
import { FraudSettingsForm } from "./FraudSettingsForm";
import {
  FraudAuditTable,
  FraudBlacklistTable,
  FraudCasesTable,
  FraudTransactionsTable,
} from "./FraudTables";

const sections: FraudSection[] = [
  "overview",
  "cases",
  "blacklist",
  "transactions",
  "settings",
  "audit",
];

export function FraudPage() {
  const router = useRouter();
  const params = useSearchParams();
  const state = useEntity(fraudStore);
  const section = sections.includes(params.get("tab") as FraudSection)
    ? (params.get("tab") as FraudSection)
    : "overview";
  const [editing, setEditing] = useState<BlacklistRecord | "new" | null>(null);
  const [importing, setImporting] = useState(false);
  const [search, setSearch] = useState(params.get("search") ?? "");

  const query = useMemo(
    () =>
      Object.fromEntries(
        [...params.entries()].filter(([key]) => key !== "tab"),
      ),
    [params],
  );

  useEffect(() => {
    void fetchFraud(section, query);
  }, [section, query]);

  const navigate = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    router.replace(`?${next}`);
  };

  useEffect(() => {
    if (search === (params.get("search") ?? "")) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (search) next.set("search", search);
      else next.delete("search");
      next.delete("page");
      router.replace(`?${next}`);
    }, 700);
    return () => clearTimeout(timer);
  }, [search, params, router]);

  const current =
    state.orgId === getOrgId() &&
    state.queryKey === JSON.stringify({ section, query, id: undefined });

  const reload = () => void fetchFraud(section, query);

  return (
    <DashboardLayout
      pageTitle="Fraud"
      subTitle="Review suspicious activity, manage blacklisted accounts and protect your customers."
      appendElementToHeading={
        <Button
          classes={[ButtonClass.OUTLINED]}
          disabled={state.fetching}
          onClick={reload}
        >
          Refresh
        </Button>
      }
    >
      <FraudContainer>
        <ul className="fraud-tabs" role="tablist">
          {sections.map((tab) => (
            <Tab
              key={tab}
              title={tab === "cases" ? "Alerts and cases" : fraudLabel(tab)}
              isActive={tab === section}
              onClick={() => {
                setSearch("");
                router.push(`?tab=${tab}`);
              }}
            />
          ))}
        </ul>
        {["cases", "blacklist"].includes(section) && (
          <Flex gap="1rem" align="center">
            <FormInput
              aria-label="Search fraud records"
              placeholder="Search records"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {section === "cases" && <DashboardFilter />}
            {section === "blacklist" && state.schema?.canManage && (
              <>
                <Button onClick={() => setEditing("new")}>Add account</Button>
                <Button
                  classes={[ButtonClass.OUTLINED]}
                  onClick={() => setImporting(true)}
                >
                  Import CSV
                </Button>
              </>
            )}
          </Flex>
        )}
        {section === "cases" && state.schema && (
          <div className="fraud-fields">
            <SelectInput
              label="Status"
              value={params.get("status") ?? ""}
              options={[
                { value: "", label: "All statuses" },
                ...state.schema.caseStatuses.map((v) => ({
                  value: v,
                  label: fraudLabel(v),
                })),
              ]}
              onChange={(v: string) => navigate("status", v)}
            />
            <SelectInput
              label="Rule"
              value={params.get("rule") ?? ""}
              options={[
                { value: "", label: "All rules" },
                { value: "BLACKLIST_INBOUND", label: "Inbound blacklist" },
                { value: "BLACKLIST_OUTBOUND", label: "Outbound blacklist" },
                ...state.schema.rules.map((r) => ({
                  value: r.id,
                  label: r.label,
                })),
              ]}
              onChange={(v: string) => navigate("rule", v)}
            />
            <SelectInput
              label="Severity"
              value={params.get("severity") ?? ""}
              options={[
                { value: "", label: "All severities" },
                { value: "HIGH", label: "High" },
                { value: "MEDIUM", label: "Medium" },
              ]}
              onChange={(v: string) => navigate("severity", v)}
            />
          </div>
        )}
        {section === "blacklist" && state.schema && (
          <SelectInput
            label="Direction"
            value={params.get("direction") ?? ""}
            options={[
              { value: "", label: "All directions" },
              ...state.schema.directions.map((v) => ({
                value: v,
                label: fraudLabel(v),
              })),
            ]}
            onChange={(v: string) => navigate("direction", v)}
          />
        )}
        {state.error ? null : state.fetching || !current ? (
          <Loading>Loading fraud data...</Loading>
        ) : (
          <>
            {state.overview && (
              <>
                <div className="fraud-cards">
                  {Object.entries({
                    "Open cases": state.overview.openCases,
                    "Blocked attempts": state.overview.blockedAttempts,
                    "Active blacklist": state.overview.activeBlacklist,
                    "Transactions recorded": state.overview.transactionCount,
                    "Incomplete counterparties":
                      state.overview.incompleteCounterparties,
                  }).map(([label, count]) => (
                    <div className="fraud-card" key={label}>
                      <span>{label}</span>
                      <strong>{count}</strong>
                    </div>
                  ))}
                </div>
                <p>
                  Behavioural rules: {fraudLabel(state.overview.mode)}.
                  Blacklist actions apply independently.
                </p>
                <p className="fraud-muted">
                  Masked or missing bank-account identifiers cannot be matched
                  exactly. Restrictions apply to Kairo; Orange wallet freezes
                  are not connected.
                </p>
              </>
            )}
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
            </div>
            {state.settings && state.schema && (
              <FraudSettingsForm
                key={state.settings.version}
                initial={state.settings}
                catalog={state.schema}
                onSaved={reload}
              />
            )}
          </>
        )}
        {editing &&
          state.schema &&
          (state.schema.canManage ? (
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
          ) : (
            <p>You need administrator access to edit blacklist entries.</p>
          ))}
        {editing && editing !== "new" && !state.schema?.canManage && (
          <Button
            classes={[ButtonClass.OUTLINED]}
            onClick={() => {
              router.push(
                `?tab=transactions&bankCode=${encodeURIComponent(editing.input.bankCode)}&accountNumber=${encodeURIComponent(editing.input.accountNumber)}`,
              );
              setEditing(null);
            }}
          >
            View transactions for this bank account
          </Button>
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

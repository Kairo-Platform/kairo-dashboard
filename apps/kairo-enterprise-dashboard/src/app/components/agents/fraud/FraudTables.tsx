"use client";

import Link from "next/link";
import { Table, Tag, TagType } from "@kairo/ui";
import {
  fraudAmount,
  fraudLabel,
  type AuditRecord,
  type BlacklistRecord,
  type FraudCase,
  type FraudFact,
  type FraudPage,
} from "@/services/Fraud";

export function FraudCasesTable({
  data,
  onView,
}: {
  data: FraudPage<FraudCase>;
  onView: (id: string) => void;
}) {
  return (
    <Table
      rows={data.items}
      totalCount={data.totalCount}
      pageNumber={data.page}
      limitNumber={data.limit}
      onRowClick={({ row }: { row: FraudCase }) => onView(row.id)}
      headers={[
        { title: "Rule", render: (r: FraudCase) => fraudLabel(r.ruleId) },
        { title: "Account", render: (r: FraudCase) => r.accountId },
        {
          title: "Severity",
          render: (r: FraudCase) => (
            <Tag type={r.severity === "HIGH" ? TagType.RED : TagType.YELLOW}>
              {fraudLabel(r.severity)}
            </Tag>
          ),
        },
        { title: "Status", render: (r: FraudCase) => fraudLabel(r.status) },
        { title: "Action", render: (r: FraudCase) => fraudLabel(r.action) },
        {
          title: "Related accounts",
          render: (r: FraudCase) => r.relatedAccounts.length,
        },
        {
          title: "Updated",
          render: (r: FraudCase) => new Date(r.updatedAt).toLocaleString(),
        },
      ]}
    />
  );
}

export function FraudBlacklistTable({
  data,
  onView,
}: {
  data: FraudPage<BlacklistRecord>;
  onView: (r: BlacklistRecord) => void;
}) {
  return (
    <Table
      rows={data.items}
      totalCount={data.totalCount}
      pageNumber={data.page}
      limitNumber={data.limit}
      onRowClick={({ row }: { row: BlacklistRecord }) => onView(row)}
      headers={[
        { title: "Bank", render: (r: BlacklistRecord) => r.input.bankName },
        {
          title: "Account",
          render: (r: BlacklistRecord) => r.input.accountNumber,
        },
        {
          title: "Name",
          render: (r: BlacklistRecord) => r.input.accountName || "Not provided",
        },
        {
          title: "Direction",
          render: (r: BlacklistRecord) => fraudLabel(r.input.direction),
        },
        {
          title: "Action",
          render: (r: BlacklistRecord) => fraudLabel(r.input.action),
        },
        {
          title: "Status",
          render: (r: BlacklistRecord) =>
            !r.input.active
              ? "Inactive"
              : r.input.expiresAt && new Date(r.input.expiresAt) <= new Date()
                ? "Expired"
                : r.input.startsAt && new Date(r.input.startsAt) > new Date()
                  ? "Scheduled"
                  : "Active",
        },
      ]}
    />
  );
}

export function FraudTransactionsTable({
  data,
  paginated = true,
}: {
  paginated?: boolean;
  data: FraudPage<FraudFact>;
}) {
  return (
    <Table
      showPagination={paginated}
      rows={data.items}
      totalCount={data.totalCount}
      pageNumber={data.page}
      limitNumber={data.limit}
      headers={[
        { title: "Reference", render: (r: FraudFact) => r.reference },
        { title: "Direction", render: (r: FraudFact) => fraudLabel(r.kind) },
        {
          title: "Account",
          render: (r: FraudFact) => (
            <Link href={`/agents/flow/conversations/${r.accountId}`}>
              {r.accountId}
            </Link>
          ),
        },
        {
          title: "Amount",
          render: (r: FraudFact) => fraudAmount(r.amountKobo),
        },
        {
          title: "Counterparty",
          render: (r: FraudFact) =>
            [r.counterpartyBankName, r.counterpartyAccount]
              .filter(Boolean)
              .join(" · ") || "Identifier unavailable",
        },
        {
          title: "Time",
          render: (r: FraudFact) => new Date(r.occurredAt).toLocaleString(),
        },
      ]}
    />
  );
}

export function FraudAuditTable({
  data,
  paginated = true,
}: {
  data: FraudPage<AuditRecord>;
  paginated?: boolean;
}) {
  return (
    <Table
      showPagination={paginated}
      rows={data.items}
      totalCount={data.totalCount}
      pageNumber={data.page}
      limitNumber={data.limit}
      headers={[
        { title: "Action", render: (r: AuditRecord) => fraudLabel(r.action) },
        {
          title: "Actor",
          render: (r: AuditRecord) => r.actorId || "Automatic policy",
        },
        { title: "Target", render: (r: AuditRecord) => r.targetId },
        {
          title: "Details",
          render: (r: AuditRecord) => (
            <details>
              <summary>View details</summary>
              <p className="fraud-preview">{r.details}</p>
            </details>
          ),
        },
        {
          title: "Time",
          render: (r: AuditRecord) => new Date(r.createdAt).toLocaleString(),
        },
      ]}
    />
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { FraudTransactionDetailsDrawer } from "./FraudTransactionDetailsDrawer";
import { FraudAuditDetailsDrawer } from "./FraudAuditDetailsDrawer";
import { Icon } from "@iconify/react";
import { DATE_TIME_FORMAT, formatDate } from "@kairo/lib/utils";
import { CopyText, EmptyState, Table, Tag, TagType } from "@kairo/ui";
import {
  fraudAmount,
  fraudLabel,
  type AuditRecord,
  type BlacklistRecord,
  type FraudCase,
  type FraudFact,
  type FraudPage,
  type FraudNotificationRecord,
} from "@/services/Fraud";

export function FraudCasesTable({
  data,
  onView,
}: {
  data: FraudPage<FraudCase>;
  onView: (id: string) => void;
}) {
  if (!data.items.length)
    return (
      <EmptyState
        title="No cases found"
        message="Fraud alerts and investigations will appear here. Try adjusting your search or filters."
        icon={
          <Icon icon="solar:shield-warning-outline" width={48} height={48} />
        }
      />
    );
  return (
    <Table
      rows={data.items}
      totalCount={data.totalCount}
      pageNumber={data.page}
      limitNumber={data.limit}
      onRowClick={({ row }: { row: FraudCase }) => onView(row.id)}
      headers={[
        { title: "Rule", render: (r: FraudCase) => fraudLabel(r.ruleId) },
        {
          title: "Account",
          render: (r: FraudCase) => r.accountName || "Customer",
        },
        {
          title: "Severity",
          render: (r: FraudCase) => (
            <Tag type={r.severity === "HIGH" ? TagType.RED : TagType.YELLOW}>
              {fraudLabel(r.severity)}
            </Tag>
          ),
        },
        {
          title: "Status",
          render: (r: FraudCase) => (
            <Tag
              type={
                r.status === "OPEN"
                  ? TagType.YELLOW
                  : r.status === "CONFIRMED_FRAUD"
                    ? TagType.RED
                    : r.status === "RESOLVED_NO_FRAUD"
                      ? TagType.GREEN
                      : TagType.BLUE
              }
            >
              {fraudLabel(r.status)}
            </Tag>
          ),
        },
        { title: "Action", render: (r: FraudCase) => fraudLabel(r.action) },
        {
          title: "Related accounts",
          render: (r: FraudCase) => r.relatedAccounts.length,
        },
        {
          title: "Updated",
          render: (r: FraudCase) =>
            String(formatDate(r.updatedAt, DATE_TIME_FORMAT) ?? ""),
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
  if (!data.items.length)
    return (
      <EmptyState
        title="No blacklisted accounts found"
        message="Add an account to your blacklist or adjust your search and filters."
        icon={<Icon icon="solar:shield-cross-outline" width={48} height={48} />}
      />
    );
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
  const [selected, setSelected] = useState<FraudFact | null>(null);
  if (!data.items.length)
    return (
      <EmptyState
        title="No transactions found"
        message="Transactions recorded for fraud monitoring will appear here."
        icon={
          <Icon
            icon="solar:transfer-horizontal-outline"
            width={48}
            height={48}
          />
        }
      />
    );
  return (
    <>
      <Table
        showPagination={paginated}
        onRowClick={({ row }: { row: FraudFact }) => setSelected(row)}
        rows={data.items}
        totalCount={data.totalCount}
        pageNumber={data.page}
        limitNumber={data.limit}
        headers={[
          {
            title: "Reference",
            render: (r: FraudFact) => (
              <CopyText text={r.reference}>{r.reference}</CopyText>
            ),
          },
          { title: "Direction", render: (r: FraudFact) => fraudLabel(r.kind) },
          {
            title: "Account",
            render: (r: FraudFact) => (
              <Link
                onClick={(event) => event.stopPropagation()}
                href={`/agents/flow/conversations/${r.accountId}`}
              >
                {r.accountName || "Customer"}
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
            title: "Date",
            render: (r: FraudFact) =>
              String(formatDate(r.occurredAt, DATE_TIME_FORMAT) ?? ""),
          },
        ]}
      />
      {selected && (
        <FraudTransactionDetailsDrawer
          transaction={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}

export function FraudAuditTable({
  data,
  paginated = true,
}: {
  data: FraudPage<AuditRecord>;
  paginated?: boolean;
}) {
  const [selected, setSelected] = useState<AuditRecord | null>(null);
  if (!data.items.length)
    return (
      <EmptyState
        title="No activity yet"
        message="Changes and investigation decisions will appear here."
        icon={<Icon icon="solar:history-outline" width={48} height={48} />}
      />
    );
  return (
    <>
      <Table
        showPagination={paginated}
        rows={data.items}
        totalCount={data.totalCount}
        pageNumber={data.page}
        limitNumber={data.limit}
        onRowClick={({ row }: { row: AuditRecord }) => setSelected(row)}
        headers={[
          { title: "Action", render: (r: AuditRecord) => fraudLabel(r.action) },
          {
            title: "Actor",
            render: (r: AuditRecord) =>
              r.actorName ||
              (r.actorId ? "Unknown administrator" : "Automatic policy"),
          },
          {
            title: "Target",
            render: (r: AuditRecord) => r.targetName || "Unavailable",
          },
          {
            title: "Date",
            render: (r: AuditRecord) =>
              String(formatDate(r.createdAt, DATE_TIME_FORMAT) ?? ""),
          },
        ]}
      />
      {selected && (
        <FraudAuditDetailsDrawer
          record={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}

export function FraudNotificationsTable({
  data,
}: {
  data: FraudPage<FraudNotificationRecord>;
}) {
  if (!data.items.length)
    return (
      <EmptyState
        title="No notifications found"
        message="Fraud alert deliveries and their status will appear here. Try adjusting your filters."
        icon={<Icon icon="solar:bell-outline" width={48} height={48} />}
      />
    );
  return (
    <Table
      rows={data.items}
      totalCount={data.totalCount}
      pageNumber={data.page}
      limitNumber={data.limit}
      headers={[
        {
          title: "Recipient",
          render: (row: FraudNotificationRecord) => (
            <div>
              <strong>{row.recipient}</strong>
              <div>{row.target}</div>
            </div>
          ),
        },
        {
          title: "Channel",
          render: (row: FraudNotificationRecord) =>
            row.channel === "WHATSAPP" ? "WhatsApp" : "Email",
        },
        {
          title: "Reference",
          render: (row: FraudNotificationRecord) => row.reference,
        },
        {
          title: "Status",
          render: (row: FraudNotificationRecord) => (
            <div>
              <Tag
                type={
                  row.status === "DELIVERED" || row.status === "ACCEPTED"
                    ? TagType.GREEN
                    : row.status === "FAILED" || row.status === "UNKNOWN"
                      ? TagType.RED
                      : TagType.YELLOW
                }
              >
                {fraudLabel(row.status)}
              </Tag>
              {row.lastError && <div>{row.lastError}</div>}
            </div>
          ),
        },
        {
          title: "Attempts",
          render: (row: FraudNotificationRecord) => row.attempts,
        },
        {
          title: "Created",
          render: (row: FraudNotificationRecord) =>
            String(formatDate(row.createdAt, DATE_TIME_FORMAT) ?? ""),
        },
      ]}
    />
  );
}

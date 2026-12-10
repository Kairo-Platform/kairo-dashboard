"use client";

import { EmptyState, Flex, Loading, Table, Tag, TagType } from "@kairo/ui";
import { Icon } from "@iconify/react";
import { DATE_TIME_FORMAT, formatDate } from "@kairo/lib/utils";
import { ConversationsTableContainer } from "@/app/components/conversations/ConversationsTable";
import { BroadcastTableFilters } from "./BroadcastTableFilters";
import type {
  BroadcastPage,
  BroadcastRecipient,
  BroadcastStatus,
  BroadcastSummary,
} from "@/services/Broadcasts";

export const broadcastStatusLabel = (status: string) =>
  status === "UNKNOWN"
    ? "Outcome unknown"
    : status === "PARTIAL"
      ? "Partially sent"
      : status.charAt(0) + status.slice(1).toLowerCase();
export const broadcastSentCount = (broadcast: BroadcastSummary) =>
  (broadcast.counts.SENT ?? 0) +
  (broadcast.counts.DELIVERED ?? 0) +
  (broadcast.counts.READ ?? 0);
export const broadcastAudienceLabel = (audience: string) =>
  ({
    ALL: "All users",
    ACTIVE: "Active users",
    BUSINESS_ACTIVATED: "Onboarded (business activated)",
    BUSINESS_NOT_ACTIVATED: "Onboarded (business not activated)",
    INACTIVE: "Not onboarded",
    SUSPENDED: "Suspended users",
    SELECTED: "Selected users",
    ALL_EXCEPT_SELECTED: "All except selected",
  })[audience] ?? audience;
export function BroadcastStatusTag({ status }: { status: BroadcastStatus }) {
  const type =
    status === "SENT" || status === "DELIVERED" || status === "READ"
      ? TagType.GREEN
      : status === "UNKNOWN" || status === "FAILED"
        ? TagType.RED
        : status === "QUEUED" || status === "SENDING" || status === "PARTIAL"
          ? TagType.YELLOW
          : TagType.GREY;
  return <Tag type={type}>{broadcastStatusLabel(status)}</Tag>;
}
const date = (value: string) =>
  String(formatDate(value, DATE_TIME_FORMAT) ?? "N/A");
const reasonLabel = (reason: string | null) => {
  if (!reason) return "N/A";
  if (reason.endsWith("_IN_PROGRESS") || reason === "MESSAGE_IN_PROGRESS")
    return "Waiting for the current conversation step";
  const labels: Record<string, string> = {
    OUTSIDE_WHATSAPP_WINDOW: "Waiting for the user to message again",
    WHATSAPP_WINDOW_CLOSED: "Waiting for the user to message again",
    WHATSAPP_TEMPLATE_PENDING:
      "Waiting for Meta approval (checked every 5 minutes)",
    WHATSAPP_TEMPLATE_REJECTED: "Meta rejected or disabled the template",
    WHATSAPP_TEMPLATE_INVALID:
      "Message needs changes before template submission",
    WHATSAPP_TEMPLATE_REQUIRED:
      "Waiting for a matching approved template or a reply",
    WHATSAPP_TEMPLATE_UNAVAILABLE:
      "Waiting for the WhatsApp template to become available",
    WHATSAPP_ERROR_131047:
      "WhatsApp rejected delivery outside the 24-hour window",
    WHATSAPP_ERROR_132001: "WhatsApp template is missing or not approved",
    WHATSAPP_ERROR_132015: "WhatsApp template is paused",
    WHATSAPP_ERROR_132016: "WhatsApp template is disabled",
    WHATSAPP_DELIVERY_FAILED: "WhatsApp rejected delivery",
    RECENT_ACTIVITY: "Waiting for a quiet moment",
    DELIVERY_DEADLINE: "Delivery deadline passed",
    SEND_OUTCOME_UNKNOWN: "Send outcome could not be confirmed",
    CHANNEL_UNAVAILABLE: "Channel unavailable",
    TIKTOK_REPLY_UNAVAILABLE:
      "Waiting for TikTok reply allowance or a new customer message",
    FACEBOOK_WINDOW_CLOSED: "Waiting for a Messenger message from the customer",
    INSTAGRAM_WINDOW_CLOSED:
      "Waiting for an Instagram message from the customer",
    CHANNEL_MESSAGING_UNAVAILABLE:
      "Channel cannot currently message this customer",
    AUDIENCE_NOT_MATCHED: "Does not match the activation audience",
    ACTIVATION_STATUS_UNAVAILABLE: "Waiting for business activation status",
    DELIVERY_UNAVAILABLE: "Delivery temporarily unavailable",
    WORKFLOW_STATE_UNAVAILABLE: "Waiting for conversation state",
    USER_UNAVAILABLE: "User unavailable",
  };
  return labels[reason] ?? reason.toLowerCase().replaceAll("_", " ");
};

export function BroadcastListTable({
  data,
  loading,
  page,
  limit,
  onView,
}: {
  data: BroadcastPage<BroadcastSummary> | null;
  loading: boolean;
  page: number;
  limit: number;
  onView: (id: string) => void;
}) {
  return (
    <ConversationsTableContainer>
      <BroadcastTableFilters />
      {loading ? (
        <Flex justify="center" style={{ padding: "3rem" }}>
          <Loading>Fetching broadcasts...</Loading>
        </Flex>
      ) : data?.items.length ? (
        <Table
          rows={data.items}
          headers={[
            { title: "Title", render: (row: BroadcastSummary) => row.title },
            {
              title: "Channel",
              render: (row: BroadcastSummary) => row.channel || "WHATSAPP",
            },
            {
              title: "Audience",
              render: (row: BroadcastSummary) =>
                broadcastAudienceLabel(row.audience),
            },
            {
              title: "Recipients",
              render: (row: BroadcastSummary) => row.totalCount,
            },
            {
              title: "Sent",
              render: (row: BroadcastSummary) => broadcastSentCount(row),
            },
            {
              title: "Status",
              render: (row: BroadcastSummary) => (
                <BroadcastStatusTag status={row.status} />
              ),
            },
            {
              title: "Date & Time",
              render: (row: BroadcastSummary) => date(row.createdAt),
            },
          ]}
          pageNumber={page}
          limitNumber={limit}
          totalCount={data.totalCount}
          onRowClick={({ row }: { row: BroadcastSummary }) => onView(row.id)}
        />
      ) : (
        <EmptyState
          title="No broadcasts found"
          message="Broadcasts matching your filters will appear here."
          icon={
            <Icon icon="solar:notification-unread-lines-linear" width={24} />
          }
        />
      )}
    </ConversationsTableContainer>
  );
}

export function BroadcastRecipientsTable({
  data,
  loading,
  page,
  limit,
}: {
  data: BroadcastPage<BroadcastRecipient> | null;
  loading: boolean;
  page: number;
  limit: number;
}) {
  return (
    <ConversationsTableContainer>
      <BroadcastTableFilters recipients />
      {loading ? (
        <Flex justify="center" style={{ padding: "3rem" }}>
          <Loading>Fetching recipients...</Loading>
        </Flex>
      ) : data?.items.length ? (
        <Table
          rows={data.items}
          headers={[
            {
              title: "User",
              render: (row: BroadcastRecipient) => row.displayName ?? "N/A",
            },
            {
              title: "Contact",
              render: (row: BroadcastRecipient) =>
                ["INSTAGRAM", "TIKTOK", "FACEBOOK"].includes(row.channel ?? "")
                  ? row.username
                    ? `@${row.username}`
                    : row.channel === "FACEBOOK"
                      ? "Messenger user"
                      : row.channel === "TIKTOK"
                        ? "TikTok user"
                        : "Instagram user"
                  : row.channelUserId,
            },
            {
              title: "Status",
              render: (row: BroadcastRecipient) => (
                <BroadcastStatusTag status={row.status} />
              ),
            },
            {
              title: "Details",
              style: { whiteSpace: "normal", overflowWrap: "anywhere" },
              render: (row: BroadcastRecipient) =>
                row.templateError
                  ? `${reasonLabel(row.reason)}: ${row.templateError}`
                  : reasonLabel(row.reason),
            },
            {
              title: "Last updated",
              render: (row: BroadcastRecipient) => date(row.updatedAt),
            },
          ]}
          pageNumber={page}
          limitNumber={limit}
          totalCount={data.totalCount}
        />
      ) : (
        <EmptyState
          title="No recipients found"
          message="Try changing your search or status filter."
          icon={<Icon icon="solar:users-group-rounded-linear" width={24} />}
        />
      )}
    </ConversationsTableContainer>
  );
}

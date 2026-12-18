"use client";

import {
  CopyText,
  EmptyState,
  Flex,
  Loading,
  Table,
  Tag,
  TagType,
} from "@kairo/ui";
import styled from "styled-components";
import { DATE_TIME_FORMAT, formatDate } from "@kairo/lib/utils";
import { UsersTableFilters } from "./UsersTableFilters";
import { Icon } from "@iconify/react";

export const UsersTableContainer = styled.div`
  margin-top: 1rem;
`;

export type UserRow = {
  id: string;
  user: string;
  channel?: string;
  contact?: string;
  status: string;
  dateAdded: Date | string;
};

export type UsersTableProps = {
  users: UserRow[];
  hasFilters?: boolean;
  loading?: boolean;
  onRefresh?: () => void;
  onViewConversation?: (userId: string) => void;
  page?: number;
  limit?: number;
  totalCount?: number;
};

const USER_STATUS_TAG: Record<string, (typeof TagType)[keyof typeof TagType]> =
  {
    active: TagType.GREEN,
    inactive: TagType.BLUE,
    pending: TagType.PURPLE_COOL,
    suspended: TagType.RED,
  };

const humanize = (value: string) =>
  value
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

export const UsersTable = ({
  users,
  hasFilters = false,
  loading = false,
  onViewConversation,
  page,
  limit,
  totalCount,
}: UsersTableProps) => {
  const headers = [
    {
      title: "User",
      render: (row: UserRow) => row.user ?? "N/A",
    },
    {
      title: "Channel",
      render: (row: UserRow) => row.channel || "N/A",
    },
    {
      title: "Contact",
      render: (row: UserRow) =>
        row.contact ? (
          <CopyText text={row.contact}>{row.contact}</CopyText>
        ) : (
          "N/A"
        ),
    },
    {
      title: "Status",
      render: (row: UserRow) => {
        const statusKey = String(row.status || "").toLowerCase();
        return (
          <Tag type={USER_STATUS_TAG[statusKey] || TagType.GREY}>
            {humanize(String(row.status || "N/A"))}
          </Tag>
        );
      },
    },
    {
      title: "Date added",
      render: (row: UserRow) =>
        String(formatDate(row.dateAdded, DATE_TIME_FORMAT) ?? "N/A"),
    },
  ];

  return (
    <UsersTableContainer>
      <div style={{ marginBottom: "1rem" }}>
        <UsersTableFilters />
      </div>
      {loading ? (
        <Flex justify="center" align="center" style={{ height: "10rem" }}>
          <Loading>Fetching users...</Loading>
        </Flex>
      ) : users.length > 0 ? (
        <Flex direction="column" gap="1rem">
          <Table
            headers={headers}
            rows={users}
            pageNumber={page}
            limitNumber={limit}
            totalCount={totalCount}
            onRowClick={
              onViewConversation
                ? ({ row }: { row: UserRow }) => onViewConversation(row.id)
                : undefined
            }
          />
        </Flex>
      ) : (
        <EmptyState
          title={hasFilters ? "No matching users." : "No users onboarded yet."}
          message={
            hasFilters
              ? "Try a different search or clear your filters."
              : "Onboarded users will be displayed here."
          }
          icon={<Icon icon="majesticons:users-line" width={48} height={48} />}
        />
      )}
    </UsersTableContainer>
  );
};

export default UsersTable;

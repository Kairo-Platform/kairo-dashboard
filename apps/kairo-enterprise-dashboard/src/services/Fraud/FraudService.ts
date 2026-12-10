import { xApiBff } from "@/lib/bff/client";
import { fraudQuery } from "./mappers";
import type {
  AuditRecord,
  BlacklistInput,
  BlacklistRecord,
  BulkResult,
  FraudCase,
  FraudCaseDetails,
  FraudFact,
  FraudOverview,
  FraudPage,
  FraudQuery,
  FraudSchema,
  FraudSettings,
  FraudNotificationRecord,
} from "./types";
const path = (org: string, suffix: string) =>
  `v1/orgs/${encodeURIComponent(org)}/agents/fraud/${suffix}`;
export const fraud = {
  schema: (org: string) => xApiBff.request<FraudSchema>(path(org, "schema")),
  overview: (org: string) =>
    xApiBff.request<FraudOverview>(path(org, "overview")),
  settings: (org: string) =>
    xApiBff.request<FraudSettings>(path(org, "settings")),
  notifications: (org: string, query: FraudQuery = {}) =>
    xApiBff.request<FraudPage<FraudNotificationRecord>>(
      path(org, "notifications"),
      {
        query: fraudQuery({
          page: query.page ?? 1,
          limit: query.limit ?? 10,
          startDate: query.startDate,
          endDate: query.endDate,
          status: query.status,
          search: query.search,
          channel: query.channel,
        }),
      },
    ),
  saveSettings: (org: string, body: FraudSettings) =>
    xApiBff.request<FraudSettings>(path(org, "settings"), {
      method: "PUT",
      body,
    }),
  preview: (org: string, customerReason: string) =>
    xApiBff.request<{ text: string }>(path(org, "messages/preview"), {
      method: "POST",
      body: { customerReason },
    }),
  cases: (org: string, query: FraudQuery) =>
    xApiBff.request<FraudPage<FraudCase>>(path(org, "cases"), {
      query: fraudQuery(query),
    }),
  details: (org: string, id: string) =>
    xApiBff.request<FraudCaseDetails>(
      path(org, `cases/${encodeURIComponent(id)}`),
    ),
  updateCase: (
    org: string,
    id: string,
    body: {
      status: string;
      reason: string;
      version: number;
      assignedTo: string | null;
    },
  ) =>
    xApiBff.request<FraudCase>(path(org, `cases/${encodeURIComponent(id)}`), {
      method: "PATCH",
      body,
    }),
  restrict: (
    org: string,
    id: string,
    body: { action: string; reason: string; customerReason: string },
  ) =>
    xApiBff.request(path(org, `cases/${encodeURIComponent(id)}/restriction`), {
      method: "POST",
      body,
    }),
  blacklist: (org: string, query: FraudQuery) =>
    xApiBff.request<FraudPage<BlacklistRecord>>(path(org, "blacklist"), {
      query: fraudQuery(query),
    }),
  saveBlacklist: (org: string, body: BlacklistInput, id?: string) =>
    xApiBff.request<BlacklistRecord>(
      path(org, id ? `blacklist/${encodeURIComponent(id)}` : "blacklist"),
      { method: id ? "PUT" : "POST", body },
    ),
  importCsv: (org: string, csv: string, validateOnly: boolean) =>
    xApiBff.request<BulkResult>(path(org, "blacklist/import-csv"), {
      method: "POST",
      body: { csv, validateOnly },
    }),
  importBlacklist: (
    org: string,
    entries: BlacklistInput[],
    validateOnly: boolean,
  ) =>
    xApiBff.request<BulkResult>(path(org, "blacklist/import"), {
      method: "POST",
      body: { entries, validateOnly },
    }),
  transactions: (org: string, query: FraudQuery) =>
    xApiBff.request<FraudPage<FraudFact>>(path(org, "transactions"), {
      query: fraudQuery(query),
    }),
  audit: (org: string, query: FraudQuery) =>
    xApiBff.request<FraudPage<AuditRecord>>(path(org, "audit"), {
      query: fraudQuery(query),
    }),
};

import type { BlacklistInput, FraudQuery, FraudSection } from "./types";
export const fraudQuery = (query: FraudQuery) =>
  Object.fromEntries(
    Object.entries(query).filter(
      ([, value]) => value !== undefined && value !== "",
    ),
  );
export const fraudLabel = (value: string) =>
  value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase());
export const fraudAmount = (kobo: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(
    kobo / 100,
  );
export const emptyBlacklist = (): BlacklistInput => ({
  bankCode: "",
  bankName: "",
  accountNumber: "",
  accountName: "",
  direction: "BOTH",
  action: "BLOCK",
  reason: "",
  customerReason: "Please contact support for help with this restriction.",
  evidence: "",
  active: true,
  startsAt: null,
  expiresAt: null,
  version: 0,
});

// Canonical defaults match the shared table and ignore unrelated URL parameters.
export function fraudRequestQuery(
  section: FraudSection,
  query: FraudQuery = {},
  id?: string,
): FraudQuery {
  if (id || section === "settings" || section === "overview") return {};
  const integer = (value: unknown, fallback: number, maximum: number) => {
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0
      ? Math.min(parsed, maximum)
      : fallback;
  };
  const result: FraudQuery = {
    page: integer(query.page, 1, 100000),
    limit: integer(query.limit, 10, 100),
  };
  const keys: (keyof FraudQuery)[] =
    section === "cases"
      ? [
          "search",
          "status",
          "severity",
          "rule",
          "startDate",
          "endDate",
          "channel",
        ]
      : section === "blacklist"
        ? ["search", "direction"]
        : section === "transactions"
          ? ["bankCode", "accountNumber"]
          : section === "notifications"
            ? ["search", "status", "channel", "startDate", "endDate"]
            : [];
  for (const key of keys) {
    const value = query[key];
    if (typeof value === "string" && value.trim())
      Object.assign(result, { [key]: value.trim() });
  }
  return result;
}

export const fraudRequestKey = (
  section: FraudSection,
  query: FraudQuery = {},
  id?: string,
) =>
  JSON.stringify({ section, query: fraudRequestQuery(section, query, id), id });

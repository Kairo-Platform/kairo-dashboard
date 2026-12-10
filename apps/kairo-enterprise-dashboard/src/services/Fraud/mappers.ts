import type { BlacklistInput, FraudQuery } from "./types";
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

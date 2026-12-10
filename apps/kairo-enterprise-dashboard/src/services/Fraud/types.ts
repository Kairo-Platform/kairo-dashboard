export interface FraudRule {
  id: string;
  enabled: boolean;
  action: string;
  windowMinutes: number;
  count: number;
  minimumAmountKobo: number;
  percentage: number;
  accountAgeDays: number;
}
export interface FraudSettings {
  version: number;
  mode: string;
  suspensionTitle: string;
  suspensionMessage: string;
  rules: FraudRule[];
}
export interface BlacklistInput {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  direction: string;
  action: string;
  reason: string;
  customerReason: string;
  evidence: string;
  active: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  version: number;
}
export interface BlacklistRecord {
  id: string;
  input: BlacklistInput;
  createdAt: string;
}
export interface BulkResult {
  valid: boolean;
  errors: Record<string, string>;
  records: BlacklistRecord[];
  preview: BlacklistInput[];
}
export interface FraudCase {
  id: string;
  accountId: string;
  ruleId: string;
  status: string;
  severity: string;
  action: string;
  reason: string;
  evidence: string[];
  relatedAccounts: string[];
  createdAt: string;
  updatedAt: string;
  policyVersion: number;
  assignedTo: string | null;
  version: number;
}
export interface FraudFact {
  reference: string;
  eventId: string;
  kind: string;
  accountId: string;
  walletId: string;
  channel: string;
  amountKobo: number;
  occurredAt: string;
  counterpartyAccount: string | null;
  counterpartyBankCode: string | null;
  counterpartyBankName: string | null;
  counterpartyName: string | null;
  balanceKobo: number | null;
  currency: string;
  providerTimestamp: boolean;
}
export interface AuditRecord {
  id: string;
  actorId: string | null;
  action: string;
  targetId: string;
  details: string;
  createdAt: string;
}
export interface FraudCaseDetails {
  case: FraudCase;
  transactions: FraudFact[];
  audit: AuditRecord[];
  suspended: boolean;
  walletRestrictionSupported: boolean;
  onboarding: Record<string, string>;
}
export interface FraudPage<T> {
  items: T[];
  page: number;
  limit: number;
  totalCount: number;
}
export interface FraudOverview {
  openCases: number;
  blockedAttempts: number;
  activeBlacklist: number;
  transactionCount: number;
  incompleteCounterparties: number;
  mode: string;
  walletRestrictionSupported: boolean;
}
export interface FraudSchema {
  rules: { id: string; label: string; description: string; fields: string[] }[];
  modes: string[];
  ruleActions: string[];
  blacklistActions: string[];
  directions: string[];
  caseStatuses: string[];
  variables: string[];
  canManage: boolean;
}
export interface FraudQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  severity?: string;
  rule?: string;
  startDate?: string;
  endDate?: string;
  channel?: string;
  direction?: string;
  bankCode?: string;
  accountNumber?: string;
}
export type FraudSection =
  "overview" | "cases" | "blacklist" | "transactions" | "settings" | "audit";

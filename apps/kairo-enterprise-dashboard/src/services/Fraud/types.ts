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
export interface FraudOnboardingIntelligence {
  monitorFirstWhatsappMessage: boolean;
  firstMessageTypes: string[];
  monitorWhatsappDisplayName: boolean;
  displayNameTypes: string[];
  referralSourceEnabled: boolean;
  referralSourceTypes: string[];
  monitoredReferralCodes: string[];
  accountAgeEnabled: boolean;
  accountAgeDays: number;
  excludeKnownReferrals: boolean;
  excludedRuleIds: string[];
}
export interface FraudSettings {
  version: number;
  mode: string;
  suspensionEnabled: boolean;
  blacklistEnabled: boolean;
  blacklistTitle: string;
  blacklistMessage: string;
  suspensionTitle: string;
  suspensionMessage: string;
  onboardingIntelligence: FraudOnboardingIntelligence;
  notifications: FraudNotificationSettings;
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
  accountName?: string | null;
  id: string;
  accountId: string;
  ruleId: string;
  status: string;
  severity: string;
  action: string;
  reason: string;
  evidence: string[];
  relatedAccounts: string[];
  relatedAccountNames?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
  policyVersion: number;
  assignedTo: string | null;
  version: number;
}
export interface FraudFact {
  accountName?: string | null;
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
  actorName: string;
  targetName: string;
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
  notificationChannels: string[];
  notificationTriggers: string[];
  notificationStatuses: string[];
  onboardingExemptibleRuleIds?: string[];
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
  | "overview"
  | "cases"
  | "blacklist"
  | "transactions"
  | "settings"
  | "audit"
  | "notifications";

export interface FraudNotificationContact {
  id: string;
  name: string;
  channel: string;
  target: string;
  enabled: boolean;
}
export interface FraudNotificationSettings {
  notifyAdmins: boolean;
  triggers: string[];
  contacts: FraudNotificationContact[];
}
export interface FraudNotificationRecord {
  id: string;
  channel: string;
  recipient: string;
  target: string;
  reference: string;
  status: string;
  attempts: number;
  lastError: string | null;
  createdAt: string;
}

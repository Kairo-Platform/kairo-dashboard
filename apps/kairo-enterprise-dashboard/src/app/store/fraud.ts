import { entity } from "simpler-state";
import { getOrgId, hydrateSession } from "@/lib/auth/client";
import { unwrapApiData } from "@/lib/utils/apiResponse";
import { parseApiError } from "@/lib/utils/parseApiError";
import { showErrorNotification } from "@kairo/utils";
import {
  fraud,
  fraudRequestKey,
  fraudRequestQuery,
  type AuditRecord,
  type BlacklistRecord,
  type FraudCase,
  type FraudCaseDetails,
  type FraudFact,
  type FraudOverview,
  type FraudPage,
  type FraudQuery,
  type FraudSchema,
  type FraudSection,
  type FraudSettings,
  type FraudNotificationRecord,
} from "@/services/Fraud";
interface FraudState {
  notifications: FraudPage<FraudNotificationRecord> | null;
  orgId: string | null;
  queryKey: string;
  fetching: boolean;
  error: string | null;
  schema: FraudSchema | null;
  schemaLoadedAt: number;
  overview: FraudOverview | null;
  settings: FraudSettings | null;
  cases: FraudPage<FraudCase> | null;
  blacklist: FraudPage<BlacklistRecord> | null;
  transactions: FraudPage<FraudFact> | null;
  audit: FraudPage<AuditRecord> | null;
  details: FraudCaseDetails | null;
}
const initialState: FraudState = {
  notifications: null,
  orgId: null,
  queryKey: "",
  fetching: false,
  error: null,
  schema: null,
  schemaLoadedAt: 0,
  overview: null,
  settings: null,
  cases: null,
  blacklist: null,
  transactions: null,
  audit: null,
  details: null,
};
export const fraudStore = entity<FraudState>(initialState);
let sequence = 0;
const pending = new Map<string, Promise<Partial<FraudState>>>();
const pendingSchemas = new Map<
  string,
  Promise<{ schema: FraudSchema; loadedAt: number }>
>();
const schemas = new Map<string, { schema: FraudSchema; loadedAt: number }>();
let active: { key: string; promise: Promise<void> } | null = null;
export const resetFraud = () => {
  sequence++;
  pending.clear();
  pendingSchemas.clear();
  schemas.clear();
  active = null;
  void fraudStore.set(initialState);
};
export const fraudOrganization = async () => {
  const org = getOrgId() ?? (await hydrateSession()).orgId;
  if (!org) throw new Error("Please sign in to your organization.");
  return org;
};
export async function fraudMutationOrganization(expectedOrg: string | null) {
  const org = await fraudOrganization();
  if (
    org !== expectedOrg ||
    fraudStore.get().orgId !== org ||
    !fraudStore.get().schema?.canManage
  )
    throw new Error(
      "Your organization or permissions changed. Refresh before saving.",
    );
  return org;
}
async function loadSchema(orgId: string) {
  const current = fraudStore.get();
  if (
    current.orgId === orgId &&
    current.schema &&
    Date.now() - current.schemaLoadedAt < 60_000
  )
    return { schema: current.schema, loadedAt: current.schemaLoadedAt };
  const cached = schemas.get(orgId);
  if (cached && Date.now() - cached.loadedAt < 60_000) return cached;
  const existing = pendingSchemas.get(orgId);
  if (existing) return existing;
  const promise = fraud.schema(orgId).then((response) => ({
    schema: unwrapApiData<FraudSchema>(response),
    loadedAt: Date.now(),
  }));
  pendingSchemas.set(orgId, promise);
  try {
    const result = await promise;
    if (pendingSchemas.get(orgId) === promise) schemas.set(orgId, result);
    return result;
  } finally {
    if (pendingSchemas.get(orgId) === promise) pendingSchemas.delete(orgId);
  }
}

async function loadFraud(
  orgId: string,
  section: FraudSection,
  query: FraudQuery,
  id?: string,
): Promise<Partial<FraudState>> {
  const { schema, loadedAt } = await loadSchema(orgId);
  const patch: Partial<FraudState> = {
    orgId,
    schema,
    schemaLoadedAt: loadedAt,
  };
  if (id)
    patch.details = unwrapApiData<FraudCaseDetails>(
      await fraud.details(orgId, id),
    );
  else if (section === "overview")
    patch.overview = unwrapApiData<FraudOverview>(await fraud.overview(orgId));
  else if (section === "settings")
    patch.settings = unwrapApiData<FraudSettings>(await fraud.settings(orgId));
  else if (section === "cases")
    patch.cases = unwrapApiData<FraudPage<FraudCase>>(
      await fraud.cases(orgId, query),
    );
  else if (section === "blacklist")
    patch.blacklist = unwrapApiData<FraudPage<BlacklistRecord>>(
      await fraud.blacklist(orgId, query),
    );
  else if (section === "transactions")
    patch.transactions = unwrapApiData<FraudPage<FraudFact>>(
      await fraud.transactions(orgId, query),
    );
  else if (section === "notifications") {
    if (!schema.canManage)
      throw new Error(
        "Only organization admins can view notification history.",
      );
    patch.notifications = unwrapApiData<FraudPage<FraudNotificationRecord>>(
      await fraud.notifications(orgId, query),
    );
  } else
    patch.audit = unwrapApiData<FraudPage<AuditRecord>>(
      await fraud.audit(orgId, query),
    );
  return patch;
}

export function fetchFraud(
  section: FraudSection,
  input: FraudQuery = {},
  id?: string,
  options: { force?: boolean } = {},
) {
  const query = fraudRequestQuery(section, input, id);
  const queryKey = fraudRequestKey(section, query, id);
  const activeKey = JSON.stringify([getOrgId(), queryKey]);
  if (!options.force && active?.key === activeKey) return active.promise;
  const request = ++sequence;
  void fraudStore.set((s) => ({
    ...initialState,
    orgId: getOrgId(),
    schema: s.orgId === getOrgId() ? s.schema : null,
    schemaLoadedAt: s.orgId === getOrgId() ? s.schemaLoadedAt : 0,
    fetching: true,
    queryKey,
  }));
  const promise = (async () => {
    try {
      const orgId = await fraudOrganization();
      if (request !== sequence || orgId !== getOrgId()) return;
      const key = JSON.stringify([orgId, queryKey]);
      let loading = options.force ? undefined : pending.get(key);
      if (!loading) {
        loading = loadFraud(orgId, section, query, id);
        pending.set(key, loading);
      }
      let patch: Partial<FraudState>;
      try {
        patch = await loading;
      } finally {
        if (pending.get(key) === loading) pending.delete(key);
      }
      if (request === sequence && orgId === getOrgId())
        void fraudStore.set((s) => ({ ...s, ...patch, fetching: false }));
    } catch (error) {
      if (request === sequence) {
        const message = parseApiError(error, "Unable to load fraud data.");
        void fraudStore.set((s) => ({ ...s, fetching: false, error: message }));
        showErrorNotification({ message });
      }
    } finally {
      if (request === sequence) active = null;
    }
  })();
  active = { key: activeKey, promise };
  return promise;
}

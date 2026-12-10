import { entity } from "simpler-state";
import { getOrgId, hydrateSession } from "@/lib/auth/client";
import { unwrapApiData } from "@/lib/utils/apiResponse";
import { parseApiError } from "@/lib/utils/parseApiError";
import { showErrorNotification } from "@kairo/utils";
import {
  fraud,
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
} from "@/services/Fraud";
interface FraudState {
  orgId: string | null;
  queryKey: string;
  fetching: boolean;
  error: string | null;
  schema: FraudSchema | null;
  overview: FraudOverview | null;
  settings: FraudSettings | null;
  cases: FraudPage<FraudCase> | null;
  blacklist: FraudPage<BlacklistRecord> | null;
  transactions: FraudPage<FraudFact> | null;
  audit: FraudPage<AuditRecord> | null;
  details: FraudCaseDetails | null;
}
const initialState: FraudState = {
  orgId: null,
  queryKey: "",
  fetching: false,
  error: null,
  schema: null,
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
export const resetFraud = () => {
  sequence++;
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
export async function fetchFraud(
  section: FraudSection,
  query: FraudQuery = {},
  id?: string,
) {
  const request = ++sequence;
  const queryKey = JSON.stringify({ section, query, id });
  void fraudStore.set((s) => ({
    ...initialState,
    schema: s.orgId === getOrgId() ? s.schema : null,
    fetching: true,
    queryKey,
  }));
  try {
    const orgId = await fraudOrganization();
    const schema = unwrapApiData<FraudSchema>(await fraud.schema(orgId));
    const patch: Partial<FraudState> = { orgId, schema };
    if (id)
      patch.details = unwrapApiData<FraudCaseDetails>(
        await fraud.details(orgId, id),
      );
    else if (section === "overview")
      patch.overview = unwrapApiData<FraudOverview>(
        await fraud.overview(orgId),
      );
    else if (section === "settings")
      patch.settings = unwrapApiData<FraudSettings>(
        await fraud.settings(orgId),
      );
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
    else
      patch.audit = unwrapApiData<FraudPage<AuditRecord>>(
        await fraud.audit(orgId, query),
      );
    if (request === sequence && orgId === getOrgId())
      void fraudStore.set((s) => ({ ...s, ...patch, fetching: false }));
  } catch (error) {
    if (request === sequence) {
      const message = parseApiError(error, "Unable to load fraud data.");
      void fraudStore.set((s) => ({ ...s, fetching: false, error: message }));
      showErrorNotification({ message });
    }
  }
}

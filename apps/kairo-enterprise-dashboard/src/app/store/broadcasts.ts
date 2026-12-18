import { entity } from "simpler-state";
import { showErrorNotification } from "@kairo/utils";
import { getOrgId, hydrateSession } from "@/lib/auth/client";
import { unwrapApiData } from "@/lib/utils/apiResponse";
import { parseApiError } from "@/lib/utils/parseApiError";
import {
  broadcasts,
  type BroadcastQuery,
  type BroadcastSchema,
  type BroadcastDetails,
  type BroadcastPage,
  type BroadcastRecipient,
  type BroadcastRequest,
  type BroadcastSummary,
} from "@/services/Broadcasts";
import { users } from "@/services/Users";
import type { DashboardUsersPage } from "@/services/Analytics/types";

interface BroadcastState {
  schema: BroadcastSchema | null;
  users: DashboardUsersPage | null;
  loadingUsers: boolean;
  submitting: boolean;
  orgId: string | null;
}
const initialState: BroadcastState = {
  schema: null,
  users: null,
  loadingUsers: false,
  submitting: false,
  orgId: null,
};
export const broadcastsStore = entity<BroadcastState>(initialState);
let latestSearch = 0;

const organization = async () => {
  const id = getOrgId() ?? (await hydrateSession()).orgId;
  if (!id)
    throw new Error("Please sign in to an organization to send a broadcast.");
  return id;
};

export const fetchBroadcastSchema = async () => {
  try {
    const orgId = await organization();
    const schema = unwrapApiData<BroadcastSchema>(
      await broadcasts.schema(orgId),
    );
    if (getOrgId() === orgId)
      void broadcastsStore.set((s) => ({ ...s, schema }));
  } catch (error) {
    showErrorNotification({
      message: parseApiError(error, "Unable to load broadcast buttons."),
    });
  }
};

export const fetchBroadcastUsers = async (
  page: number,
  search: string,
  channel = "WHATSAPP",
) => {
  const request = ++latestSearch;
  void broadcastsStore.set((s) => ({ ...s, users: null, loadingUsers: true }));
  try {
    const orgId = await organization();
    const response = await users.getUsers(orgId, {
      page,
      limit: 10,
      search,
      channel,
    });
    if (request === latestSearch && getOrgId() === orgId) {
      void broadcastsStore.set((s) => ({
        ...s,
        users: unwrapApiData<DashboardUsersPage>(response),
        orgId,
      }));
    }
  } catch (error) {
    if (request === latestSearch)
      showErrorNotification({
        message: parseApiError(error, "Unable to load users."),
      });
  } finally {
    if (request === latestSearch)
      void broadcastsStore.set((s) => ({ ...s, loadingUsers: false }));
  }
};

export const createBroadcast = async (
  input: BroadcastRequest,
): Promise<BroadcastSummary> => {
  if (broadcastsStore.get().submitting)
    throw new Error("A broadcast request is already being submitted.");
  void broadcastsStore.set((s) => ({ ...s, submitting: true }));
  try {
    return unwrapApiData<BroadcastSummary>(
      await broadcasts.create(await organization(), input),
    );
  } catch (error) {
    showErrorNotification({
      message: parseApiError(
        error,
        "Unable to queue broadcast. Please try again.",
      ),
    });
    throw error;
  } finally {
    void broadcastsStore.set((s) => ({ ...s, submitting: false }));
  }
};

export const retryBroadcast = async (id: string): Promise<BroadcastSummary> => {
  try {
    return unwrapApiData<BroadcastSummary>(
      await broadcasts.retry(await organization(), id),
    );
  } catch (error) {
    showErrorNotification({
      message: parseApiError(
        error,
        "Unable to retry broadcast. Please try again.",
      ),
    });
    throw error;
  }
};

export const cancelBroadcast = async (
  id: string,
): Promise<BroadcastSummary> => {
  try {
    return unwrapApiData<BroadcastSummary>(
      await broadcasts.cancel(await organization(), id),
    );
  } catch (error) {
    showErrorNotification({
      message: parseApiError(
        error,
        "Unable to cancel broadcast. Please try again.",
      ),
    });
    throw error;
  }
};

export const resetBroadcastUsers = () => {
  latestSearch++;
  void broadcastsStore.set((s) => ({
    ...initialState,
    submitting: s.submitting,
  }));
};

interface BroadcastHistoryState {
  list: BroadcastPage<BroadcastSummary> | null;
  details: BroadcastDetails | null;
  recipients: BroadcastPage<BroadcastRecipient> | null;
  loading: boolean;
  queryKey: string | null;
  orgId: string | null;
}
export const broadcastHistoryStore = entity<BroadcastHistoryState>({
  list: null,
  details: null,
  recipients: null,
  loading: false,
  queryKey: null,
  orgId: null,
});
let latestHistoryRequest = 0;

export const fetchBroadcastHistory = async (
  query: BroadcastQuery,
  id?: string,
  silent = false,
) => {
  let orgId = getOrgId();
  const queryKey = JSON.stringify({ id, query });
  const current = broadcastHistoryStore.get();
  if (
    silent &&
    (current.loading ||
      current.queryKey !== queryKey ||
      current.orgId !== orgId)
  )
    return;
  const request = ++latestHistoryRequest;
  if (!silent) {
    void broadcastHistoryStore.set({
      list: null,
      details: null,
      recipients: null,
      loading: true,
      queryKey,
      orgId,
    });
  }
  try {
    orgId = await organization();
    if (request !== latestHistoryRequest) return;
    if (id) {
      const [details, recipients] = await Promise.all([
        broadcasts.details(orgId, id),
        broadcasts.recipients(orgId, id, query),
      ]);
      if (request === latestHistoryRequest && getOrgId() === orgId)
        void broadcastHistoryStore.set((s) => ({
          ...s,
          orgId,
          details: unwrapApiData<BroadcastDetails>(details),
          recipients:
            unwrapApiData<BroadcastPage<BroadcastRecipient>>(recipients),
        }));
    } else {
      const result = await broadcasts.list(orgId, query);
      if (request === latestHistoryRequest && getOrgId() === orgId)
        void broadcastHistoryStore.set((s) => ({
          ...s,
          orgId,
          list: unwrapApiData<BroadcastPage<BroadcastSummary>>(result),
        }));
    }
  } catch (error) {
    if (!silent && request === latestHistoryRequest && getOrgId() === orgId) {
      void broadcastHistoryStore.set((s) => ({ ...s, orgId }));
      showErrorNotification({
        message: parseApiError(
          error,
          "Unable to load broadcasts. Please try again.",
        ),
      });
    }
  } finally {
    if (!silent && request === latestHistoryRequest)
      void broadcastHistoryStore.set((s) => ({ ...s, loading: false }));
  }
};

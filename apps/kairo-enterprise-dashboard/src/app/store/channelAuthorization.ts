import { entity } from "simpler-state";
import { getOrgId } from "@/lib/auth/client";
import { unwrapApiData } from "@/lib/utils/apiResponse";
import { parseApiError } from "@/lib/utils/parseApiError";
import { showErrorNotification } from "@kairo/utils";
import { channelAuthorization } from "@/services/Flow";
import type { ChannelAuthorizationStatus } from "@/services/Flow";

export const channelAuthorizationStore = entity<{
  fetchingStatus: boolean;
  status: ChannelAuthorizationStatus | null;
}>({ fetchingStatus: false, status: null });
let generation = 0;

export function resetChannelAuthorization() {
  generation++;
  channelAuthorizationStore.set({ fetchingStatus: false, status: null });
}

export async function fetchChannelAuthorization(
  orgId: string,
  channel: string,
  attemptId: string,
) {
  const request = ++generation;
  channelAuthorizationStore.set((state) => ({
    ...state,
    fetchingStatus: true,
  }));
  try {
    if (getOrgId() !== orgId)
      throw new Error("Organization changed. Reopen the connection.");
    const response = await channelAuthorization.status(
      orgId,
      channel,
      attemptId,
    );
    if (request !== generation || getOrgId() !== orgId) return null;
    const status = unwrapApiData<ChannelAuthorizationStatus>(response);
    channelAuthorizationStore.set({ fetchingStatus: false, status });
    return status;
  } catch (error) {
    if (request === generation && getOrgId() === orgId)
      showErrorNotification({
        message: parseApiError(
          error,
          "Unable to check channel authorization. Try connecting again.",
        ),
      });
    return null;
  } finally {
    if (request === generation)
      channelAuthorizationStore.set((state) => ({
        ...state,
        fetchingStatus: false,
      }));
  }
}

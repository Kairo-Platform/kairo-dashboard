import { xApiBff } from "@/lib/bff/client";
import type {
  BackendChannelConfig,
  ChannelAuthorization,
  ChannelAuthorizationStatus,
  ChannelConfigAction,
  ChannelConnectRequest,
} from "./types";

function actionPath(
  orgId: string,
  channel: string,
  action: ChannelConfigAction,
  key: string,
  method: string,
  suffix: string,
) {
  const expected = `/v1/orgs/${encodeURIComponent(orgId)}/flow/channels/${encodeURIComponent(channel)}${suffix ? `/${suffix}` : ""}`;
  if (
    action.key !== key ||
    action.method !== method ||
    action.path !== expected
  )
    throw new Error(
      "This channel action is not supported. Reload the configuration.",
    );
  return expected;
}

export const channelAuthorization = {
  disconnect: (orgId: string, channel: string, action: ChannelConfigAction) =>
    xApiBff.request<{ status: string }>(
      actionPath(orgId, channel, action, "disconnect", "DELETE", ""),
      { method: "DELETE" },
    ),
  save: (
    orgId: string,
    channel: string,
    action: ChannelConfigAction,
    body: ChannelConnectRequest,
  ) =>
    xApiBff.request<BackendChannelConfig>(
      actionPath(orgId, channel, action, "save", "PUT", "config"),
      { method: "PUT", body },
    ),
  start: (orgId: string, channel: string, action: ChannelConfigAction) =>
    xApiBff.request<ChannelAuthorization>(
      actionPath(orgId, channel, action, "authorize", "POST", "authorize"),
      { method: "POST" },
    ),
  status: (orgId: string, channel: string, attemptId: string) =>
    xApiBff.request<ChannelAuthorizationStatus>(
      `v1/orgs/${encodeURIComponent(orgId)}/flow/channels/${encodeURIComponent(channel)}/authorization/${encodeURIComponent(attemptId)}`,
    ),
};

export function channelAuthorizationUrl(channel: string, value: string) {
  const url = new URL(value);
  if (
    channel !== "tiktok" ||
    url.origin !== "https://www.tiktok.com" ||
    !/^\/v2\/auth\/authorize\/?$/.test(url.pathname) ||
    url.username ||
    url.password
  )
    throw new Error("The channel returned an invalid authorization link.");
  return url.href;
}

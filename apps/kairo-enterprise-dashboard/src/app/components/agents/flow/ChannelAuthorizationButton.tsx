"use client";

import { useEffect, useRef, useState } from "react";
import { useEntity } from "simpler-state";
import { Button, ButtonClass, Flex } from "@kairo/ui";
import { showErrorNotification } from "@kairo/utils";
import { getOrgId } from "@/lib/auth/client";
import { unwrapApiData } from "@/lib/utils/apiResponse";
import { parseApiError } from "@/lib/utils/parseApiError";
import {
  channelAuthorizationStore,
  fetchChannelAuthorization,
  resetChannelAuthorization,
} from "@/app/store/channelAuthorization";
import { channelAuthorization, channelAuthorizationUrl } from "@/services/Flow";
import type {
  BackendChannelConfig,
  ChannelAuthorization,
  ChannelConnectRequest,
} from "@/services/Flow";

type Props = {
  channel: string;
  config: BackendChannelConfig;
  disabled: boolean;
  getPayload: () => ChannelConnectRequest | null;
  onBusy: (busy: boolean) => void;
  onSaved: (config: BackendChannelConfig) => void;
  onConnected: () => Promise<void>;
};

export function ChannelAuthorizationButton({
  channel,
  config,
  disabled,
  getPayload,
  onBusy,
  onSaved,
  onConnected,
}: Props) {
  const [busy, setBusy] = useState(false);
  const { status } = useEntity(channelAuthorizationStore);
  const run = useRef<AbortController | null>(null);
  const popup = useRef<Window | null>(null);
  useEffect(
    () => () => {
      run.current?.abort();
      popup.current?.close();
      resetChannelAuthorization();
    },
    [],
  );
  const action = config.actions?.find((item) => item.key === "authorize");
  const save = config.actions?.find((item) => item.key === "save");
  if (!action || !save) return null;

  const connect = async () => {
    const body = getPayload();
    if (!body || busy) return;
    const orgId = getOrgId();
    if (!orgId) {
      showErrorNotification({
        message: "Session expired. Please sign in again.",
      });
      return;
    }
    // Open synchronously so browsers do not block the authorization window.
    const windowRef = window.open(
      "about:blank",
      "_blank",
      "popup,width=620,height=760",
    );
    if (!windowRef) {
      showErrorNotification({
        message: "Allow pop-ups to connect this channel, then try again.",
      });
      return;
    }
    windowRef.opener = null;
    popup.current = windowRef;
    const controller = new AbortController();
    run.current = controller;
    const current = () => !controller.signal.aborted && getOrgId() === orgId;
    setBusy(true);
    onBusy(true);
    resetChannelAuthorization();
    try {
      const saved = unwrapApiData<BackendChannelConfig>(
        await channelAuthorization.save(orgId, channel, save, body),
      );
      if (!current()) return;
      onSaved(saved);
      const authorization = unwrapApiData<ChannelAuthorization>(
        await channelAuthorization.start(orgId, channel, action),
      );
      if (!current()) return;
      const expiry = Date.parse(authorization.expiresAt);
      if (
        !authorization.attemptId ||
        !Number.isFinite(expiry) ||
        expiry <= Date.now()
      )
        throw new Error("Authorization expired. Try connecting again.");
      windowRef.location.href = channelAuthorizationUrl(
        channel,
        authorization.authorizationUrl,
      );
      const deadline = Math.min(expiry, Date.now() + 10 * 60 * 1000);
      while (current() && Date.now() < deadline) {
        const result = await fetchChannelAuthorization(
          orgId,
          channel,
          authorization.attemptId,
        );
        if (!current() || !result) return;
        if (result.status === "CONNECTED") {
          windowRef.close();
          await onConnected();
          return;
        }
        if (["FAILED", "CANCELLED", "EXPIRED"].includes(result.status))
          throw new Error(
            "Authorization did not complete. Check your app access and try connecting again.",
          );
        // A cross-origin isolation policy may make closed unreliable; server status is authoritative.
        await new Promise<void>((resolve) => {
          const finish = () => {
            clearTimeout(timer);
            controller.signal.removeEventListener("abort", finish);
            resolve();
          };
          const timer = setTimeout(finish, 3000);
          controller.signal.addEventListener("abort", finish, { once: true });
        });
      }
      if (current())
        throw new Error("Authorization expired. Try connecting again.");
    } catch (error) {
      if (current())
        showErrorNotification({
          message: parseApiError(
            error,
            "Unable to connect this channel. Please try again.",
          ),
        });
    } finally {
      windowRef.close();
      if (!controller.signal.aborted) {
        setBusy(false);
        onBusy(false);
      }
    }
  };

  const label = busy
    ? status?.status === "PROCESSING"
      ? "Connecting..."
      : "Awaiting authorization..."
    : action.label;
  return (
    <Flex direction="column" align="flex-end" gap="0.5rem">
      <Button
        aria-label={label}
        type="button"
        classes={[ButtonClass.SOLID]}
        style={{ minWidth: "10rem" }}
        disabled={disabled || busy}
        loading={busy}
        onClick={() => void connect()}
      >
        {label}
      </Button>
      {busy && (
        <p role="status" className="ConnectChannels__help">
          Complete authorization in the opened window.
        </p>
      )}
    </Flex>
  );
}

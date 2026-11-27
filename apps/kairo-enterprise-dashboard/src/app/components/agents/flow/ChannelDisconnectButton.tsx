"use client";

import { useEffect, useRef, useState } from "react";
import { Button, ButtonClass, ConfirmationModal } from "@kairo/ui";
import { showErrorNotification } from "@kairo/utils";
import { getOrgId } from "@/lib/auth/client";
import { unwrapApiData } from "@/lib/utils/apiResponse";
import { parseApiError } from "@/lib/utils/parseApiError";
import { channelAuthorization } from "@/services/Flow";
import type { ChannelConfigAction } from "@/services/Flow";

type Props = {
  channel: string;
  action: ChannelConfigAction;
  disabled: boolean;
  onDisconnected: () => void;
};

export function ChannelDisconnectButton({
  channel,
  action,
  disabled,
  onDisconnected,
}: Props) {
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const disconnect = async () => {
    if (busy) return;
    const orgId = getOrgId();
    setBusy(true);
    try {
      if (!orgId) throw new Error("Session expired. Please sign in again.");
      const result = unwrapApiData<{ status: string }>(
        await channelAuthorization.disconnect(orgId, channel, action),
      );
      if (!mounted.current) return;
      if (orgId !== getOrgId())
        throw new Error("Organization changed. Reopen the connection.");
      if (result.status !== "DISCONNECTED")
        throw new Error(
          "The channel did not confirm disconnection. Reload and try again.",
        );
      setConfirm(false);
      onDisconnected();
    } catch (error) {
      if (!mounted.current) return;
      showErrorNotification({
        message: parseApiError(error, "Unable to disconnect this channel."),
      });
    } finally {
      if (mounted.current) setBusy(false);
    }
  };
  return (
    <>
      <Button
        type="button"
        classes={[ButtonClass.OUTLINED]}
        disabled={disabled || busy}
        onClick={() => setConfirm(true)}
      >
        {action.label}
      </Button>
      {confirm && (
        <ConfirmationModal
          title={action.label}
          confirmButtonText="Disconnect"
          closeOnConfirm={false}
          confirming={busy}
          onConfirm={disconnect}
          onClose={() => {
            if (!busy) setConfirm(false);
          }}
        >
          <p>Stop this channel connection? You can reconnect it later.</p>
        </ConfirmationModal>
      )}
    </>
  );
}

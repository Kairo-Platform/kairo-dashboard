"use client";

import { loadChannelForm, saveChannelForm } from "@/app/store/flow";
import type { BackendChannelConfig, ChannelFormValues } from "@/services/Flow";
import {
  channelFormFields,
  channelFormPayload,
  channelFormValues,
  channelInputTypes,
} from "@/services/Flow";
import { Icon } from "@iconify/react";
import { showErrorNotification } from "@kairo/utils";
import {
  Button,
  ButtonClass,
  ButtonSize,
  Flex,
  Loading,
  Modal,
} from "@kairo/ui";
import {
  FormInput,
  FormTextarea,
  SelectInput,
  SwitchInput,
} from "@kairo/ui/inputs";
import { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import { getChannelBrandColor } from "./helpers";
import { FALLBACK_CHANNELS } from "./resources";
import type { FlowChannel } from "./types";
import { ChannelAuthorizationButton } from "./ChannelAuthorizationButton";
import { ChannelDisconnectButton } from "./ChannelDisconnectButton";

const ConnectChannelsContainer = styled.div`
  max-width: 50rem;
  width: 100%;
  margin: 0 auto;
  border: 1.5px solid ${(props) => props.theme.colors.gray_02};
  border-radius: 2rem;
  padding: 1.5rem;

  .ConnectChannels_channels {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr));
    gap: 1rem;
  }

  .channelCard {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    width: 100%;
    min-width: 0;
    padding: 0.75rem 1rem;
    border-radius: 1rem;
    border: 1.5px solid ${(props) => props.theme.colors.gray_02};

    &__icon {
      display: inline-flex;
      flex-shrink: 0;
      color: inherit;
      padding: 0.5rem;
      background-color: ${(props) => props.theme.colors.gray_02};
      border-radius: 0.5rem;

      svg {
        width: 100%;
        height: 100%;
        display: block;
      }
    }
  }

  .channelCard.is-connected {
    border-color: var(
      --channel-brand-color,
      ${(props) => props.theme.colors.green_01}
    );
    background-color: color-mix(
      in srgb,
      var(--channel-brand-color, ${(props) => props.theme.colors.green_01}) 10%,
      transparent
    );
  }

  .ConnectChannels__help {
    margin: 0;
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1.25rem;
    letter-spacing: -0.008125rem;
    color: ${(props) => props.theme.colors.text_02};
  }

  .ConnectChannels__helpLink {
    color: ${(props) => props.theme.colors.orange};
    text-decoration: underline;
    text-underline-offset: 0.125rem;
  }

  .ConnectChannels__success {
    display: flex;
    flex-direction: column;
    gap: 3.5rem;
    width: 100%;
  }

  .ConnectChannels__successHeader {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
    text-align: center;
  }

  .ConnectChannels__successIcon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 4.375rem;
    height: 4.375rem;
    border-radius: 2.5rem;
    background-color: ${(props) => `${props.theme.colors.green}18`};
    color: ${(props) => props.theme.colors.green};
  }

  .ConnectChannels__successTitle {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1.875rem;
    letter-spacing: -0.0375rem;
    color: ${(props) => props.theme.colors.text_01};
  }

  .ConnectChannels__successSubtitle {
    margin: 0.25rem 0 0;
    max-width: 27.5rem;
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1.25rem;
    letter-spacing: -0.008125rem;
    color: ${(props) => props.theme.colors.text_02};
  }

  .ConnectChannels__successMeta {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    width: 100%;
  }

  .ConnectChannels__successMetaHeader {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .ConnectChannels__successMetaHint {
    margin: 0;
    font-size: 0.9375rem;
    font-weight: 500;
    line-height: 1.5rem;
    letter-spacing: -0.009375rem;
    color: ${(props) => props.theme.colors.text_02};
  }

  .ConnectChannels__copyAll {
    appearance: none;
    border: none;
    background: transparent;
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0;
    cursor: pointer;
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1.25rem;
    letter-spacing: -0.008125rem;
    color: ${(props) => props.theme.colors.orange};
    white-space: nowrap;
  }

  .ConnectChannels__credentialList {
    display: flex;
    flex-direction: column;
    width: 100%;
    border-radius: 0.75rem;
    overflow: hidden;
    background-color: ${(props) => props.theme.colors.gray_01};
  }

  .ConnectChannels__credentialRow {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.75rem 1rem;
    background-color: ${(props) => props.theme.colors.gray_01};

    &:first-child {
      padding-top: 1rem;
    }

    &:last-child {
      padding-bottom: 1rem;
    }
  }

  .ConnectChannels__credentialLabel {
    margin: 0;
    font-size: 0.8125rem;
    font-weight: 500;
    line-height: 1.25rem;
    letter-spacing: -0.008125rem;
    color: ${(props) => props.theme.colors.text_02};
  }

  .ConnectChannels__credentialValue {
    display: flex;
    align-items: center;
    min-height: 3.5rem;
    width: 100%;
    border: 1.2px solid ${(props) => props.theme.colors.gray_02};
    border-radius: 0.75rem;
    background-color: ${(props) => props.theme.colors.ui_07};
    overflow: hidden;
  }

  .ConnectChannels__credentialText {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.875rem;
    font-size: 0.9375rem;
    font-weight: 500;
    line-height: 1.3125rem;
    letter-spacing: -0.01875rem;
    color: ${(props) => props.theme.colors.text_01};
    word-break: break-all;
  }

  .ConnectChannels__credentialLinkIcon {
    flex-shrink: 0;
    color: ${(props) => props.theme.colors.text_02};
  }

  .ConnectChannels__copyButton {
    appearance: none;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    height: 3.5rem;
    padding: 0.8125rem 0.875rem;
    border: none;
    border-left: 1.5px solid ${(props) => props.theme.colors.gray_03};
    border-radius: 0 0.75rem 0.75rem 0;
    background-color: ${(props) => props.theme.colors.ui_07};
    cursor: pointer;
    font-size: 0.9375rem;
    font-weight: 500;
    line-height: 1.25rem;
    letter-spacing: -0.009375rem;
    color: ${(props) => props.theme.colors.text_01};

    svg {
      color: ${(props) => props.theme.colors.orange};
    }

    &:hover {
      background-color: ${(props) => props.theme.colors.gray_02};
    }
  }
`;

type ConnectChannelsProps = {
  channels: FlowChannel[];
  onContinue?: () => void;
  onChannelConnected?: (channelId: string) => void;
  onChannelDisconnected?: (channelId: string) => void;
  variant?: "setup" | "standalone";
  onBack?: () => void;
};

export const ConnectChannels = ({
  channels,
  onContinue,
  onChannelConnected,
  onChannelDisconnected,
  variant = "setup",
  onBack,
}: ConnectChannelsProps) => {
  const [connectionOverrides, setConnectionOverrides] = useState<
    Record<string, boolean>
  >({});
  const localChannels = useMemo(
    () =>
      (channels?.length ? channels : FALLBACK_CHANNELS).map((channel) => ({
        ...channel,
        isConnected: connectionOverrides[channel.id] ?? channel.isConnected,
      })),
    [channels, connectionOverrides],
  );
  const [selectedChannel, setSelectedChannel] = useState<FlowChannel | null>(
    null,
  );
  const [config, setConfig] = useState<BackendChannelConfig | null>(null);
  const [values, setValues] = useState<ChannelFormValues>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [loadingChannel, setLoadingChannel] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<{
    channel: FlowChannel;
    config: BackendChannelConfig;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const requestId = useRef(0);
  useEffect(
    () => () => {
      requestId.current++;
    },
    [],
  );

  const loadConfig = async (channel: FlowChannel) => {
    const id = ++requestId.current;
    setIsLoading(true);
    setLoadingChannel(channel.id);
    setLoadFailed(false);
    setConfig(null);
    setValues({});
    setErrors({});
    try {
      const next = await loadChannelForm(channel.id);
      if (id !== requestId.current) return;
      const nextFields = channelFormFields(next, channelFormValues(next));
      if (
        !next.enabled ||
        !nextFields.length ||
        nextFields.some(
          (field) => field.visible && !channelInputTypes.has(field.type),
        )
      ) {
        showErrorNotification({
          message:
            next.unavailableReason || "This channel is not available yet.",
        });
        return;
      }
      setSelectedChannel(channel);
      setConfig(next);
      setValues(channelFormValues(next));
      setConnectionOverrides((current) => ({
        ...current,
        [channel.id]: next.status === "CONNECTED",
      }));
    } catch {
      if (id === requestId.current) setLoadFailed(true);
    } finally {
      if (id === requestId.current) {
        setIsLoading(false);
        setLoadingChannel(null);
      }
    }
  };
  const open = (channel: FlowChannel) => {
    setSuccess(null);
    void loadConfig(channel);
  };
  const close = () => {
    if (
      isSubmitting &&
      !config?.actions?.some((action) => action.key === "authorize")
    )
      return;
    setIsSubmitting(false);
    setIsLoading(false);
    setLoadingChannel(null);
    setLoadFailed(false);
    requestId.current++;
    setSelectedChannel(null);
    setConfig(null);
    setValues({});
    setErrors({});
  };
  const fields = config ? channelFormFields(config, values) : [];
  const unsupported = fields.some(
    (field) => field.visible && !channelInputTypes.has(field.type),
  );
  const unavailable = !config?.enabled || unsupported || fields.length === 0;
  const authorizeAction = config?.actions?.find(
    (action) => action.key === "authorize",
  );
  const authorizationPayload = () => {
    const payload = channelFormPayload(fields, values);
    setErrors(payload.errors);
    if (Object.keys(payload.errors).length) return null;
    // Immutable app identifiers are required on config updates too.
    for (const field of fields) {
      if (
        field.visible &&
        field.readOnly &&
        field.type !== "password" &&
        values[field.key] !== undefined
      )
        payload.body[field.key] = values[field.key];
    }
    return payload.body;
  };
  const finishAuthorization = async () => {
    if (!selectedChannel) return;
    const id = requestId.current;
    const next = await loadChannelForm(selectedChannel.id);
    if (id !== requestId.current) return;
    if (next.status !== "CONNECTED")
      throw new Error("The channel is not connected. Please try again.");
    setConnectionOverrides((current) => ({
      ...current,
      [selectedChannel.id]: true,
    }));
    onChannelConnected?.(selectedChannel.id);
    setSuccess({ channel: selectedChannel, config: next });
    setSelectedChannel(null);
    setConfig(null);
    setValues({});
    setIsSubmitting(false);
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (
      !selectedChannel ||
      authorizeAction ||
      !config ||
      isLoading ||
      loadFailed ||
      isSubmitting ||
      unavailable
    )
      return;
    const payload = channelFormPayload(fields, values);
    setErrors(payload.errors);
    if (Object.keys(payload.errors).length) return;
    const channel = {
      ...selectedChannel,
      isConnected: config.status === "CONNECTED",
    };
    const id = requestId.current;
    setIsSubmitting(true);
    let saved = false;
    try {
      await saveChannelForm(channel.id, {
        ...payload.body,
        ...(config.schema.variantKey
          ? { [config.schema.variantKey]: values[config.schema.variantKey] }
          : {}),
      });
      saved = true;
      if (id !== requestId.current) return;
      setValues({});
      setConnectionOverrides((current) => ({ ...current, [channel.id]: true }));
      onChannelConnected?.(channel.id);
      const next = await loadChannelForm(channel.id);
      if (id !== requestId.current) return;
      setSuccess({ channel, config: next });
      setSelectedChannel(null);
      setConfig(null);
    } catch {
      if (saved && id === requestId.current) {
        setLoadFailed(true);
        showErrorNotification({
          message:
            "The connection was saved, but its configuration could not be reloaded. Click Retry to load the saved details.",
        });
      }
    } finally {
      if (id === requestId.current) setIsSubmitting(false);
    }
  };
  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(
        () => setCopiedKey((current) => (current === key ? null : current)),
        1500,
      );
    } catch {
      showErrorNotification({
        message: "Could not copy. Please select and copy the value.",
      });
    }
  };
  const successEntries =
    success?.config.entries.filter(
      (entry) => entry.showOnSuccess && entry.value,
    ) ?? [];
  const closeSuccess = () => {
    setSuccess(null);
    setCopiedKey(null);
  };
  const change = (key: string, value: string | boolean) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  return (
    <ConnectChannelsContainer>
      <Flex direction="column" gap="2rem">
        <h2>Connect Channels</h2>
        <div className="ConnectChannels_channels">
          {localChannels.map((channel) => (
            <div
              key={channel.id}
              className={`channelCard${channel.isConnected ? " is-connected" : ""}`}
              style={
                channel.isConnected
                  ? ({
                      "--channel-brand-color": getChannelBrandColor(channel),
                    } as React.CSSProperties)
                  : undefined
              }
            >
              <Flex gap="0.5rem" align="center">
                {typeof channel.icon === "string" ? (
                  <Icon
                    icon={channel.icon}
                    className="channelCard__icon"
                    width={24}
                    height={24}
                  />
                ) : (
                  <span className="channelCard__icon">{channel.icon}</span>
                )}
                <p>{channel.name}</p>
              </Flex>
              <Button
                classes={[ButtonClass.OUTLINED, ButtonClass.WITH_ICON]}
                style={{ height: "2.5rem", minWidth: "6rem" }}
                disabled={isLoading}
                loading={loadingChannel === channel.id}
                onClick={() => open(channel)}
              >
                {channel.isConnected ? "Update" : "Connect"}
              </Button>
            </div>
          ))}
        </div>
        <Flex justify="flex-end" style={{ marginTop: "2rem" }}>
          <Button
            classes={[ButtonClass.SOLID]}
            size={ButtonSize.WIDTH_140}
            disabled={
              variant === "setup" &&
              !localChannels.some((channel) => channel.isConnected)
            }
            onClick={variant === "setup" ? onContinue : onBack}
          >
            {variant === "setup" ? "Continue" : "Done"}
          </Button>
        </Flex>
      </Flex>
      {selectedChannel && (
        <Modal
          title={`${config?.status === "CONNECTED" ? "Update" : "Connect"} ${selectedChannel.name}`}
          onClose={close}
        >
          <form id="connect-channel-form" onSubmit={submit} noValidate>
            <Flex direction="column" gap="1.5rem">
              {isLoading ? (
                <Loading>
                  Loading {selectedChannel.name} configuration ...
                </Loading>
              ) : loadFailed ? (
                <Button
                  type="button"
                  classes={[ButtonClass.OUTLINED]}
                  onClick={() => void loadConfig(selectedChannel)}
                >
                  Retry
                </Button>
              ) : (
                config && (
                  <>
                    {config.status === "CONNECTED" &&
                      config.actions?.some(
                        (action) => action.key === "disconnect",
                      ) && (
                        <ChannelDisconnectButton
                          channel={selectedChannel.id}
                          action={
                            config.actions.find(
                              (action) => action.key === "disconnect",
                            )!
                          }
                          disabled={isSubmitting}
                          onDisconnected={() => {
                            setConnectionOverrides((current) => ({
                              ...current,
                              [selectedChannel.id]: false,
                            }));
                            onChannelDisconnected?.(selectedChannel.id);
                            void loadConfig(selectedChannel);
                          }}
                        />
                      )}
                    {config.entries
                      .filter(
                        (entry) =>
                          entry.showBeforeConnect &&
                          entry.value &&
                          !entry.sensitive,
                      )
                      .map((entry) => (
                        <FormInput
                          key={entry.key}
                          label={entry.displayName}
                          value={entry.value}
                          readOnly
                        />
                      ))}
                    {config.schema.variantKey &&
                      !!config.schema.variants?.length && (
                        <Flex
                          gap="0.5rem"
                          wrap="wrap"
                          role="group"
                          aria-label={`${selectedChannel.name} API setup`}
                        >
                          {config.schema.variants.map((variant) => (
                            <Button
                              key={variant.value}
                              type="button"
                              classes={[
                                values[config.schema.variantKey!] ===
                                variant.value
                                  ? ButtonClass.SOLID
                                  : ButtonClass.OUTLINED,
                              ]}
                              style={{ height: "2rem" }}
                              aria-pressed={
                                values[config.schema.variantKey!] ===
                                variant.value
                              }
                              disabled={isSubmitting}
                              onClick={() => {
                                setValues(
                                  channelFormValues(config, variant.value),
                                );
                                setErrors({});
                              }}
                            >
                              {variant.label}
                            </Button>
                          ))}
                        </Flex>
                      )}
                    {fields
                      .filter((field) => field.visible)
                      .map((field) => {
                        const label = `${field.label}${field.required ? "" : " (optional)"}`;
                        const message = errors[field.key]
                          ? {
                              type: "error" as const,
                              content: errors[field.key],
                            }
                          : undefined;
                        const disabled =
                          isSubmitting || !config.enabled || field.readOnly;
                        const common = {
                          name: field.key,
                          label,
                          required: field.required,
                          placeholder: field.placeholder,
                          message,
                          disabled,
                        };
                        return (
                          <Flex key={field.key} direction="column" gap="0.5rem">
                            {field.type === "textarea" ? (
                              <FormTextarea
                                {...common}
                                value={String(values[field.key] ?? "")}
                                maxLength={field.maxLength ?? undefined}
                                onChange={(event) =>
                                  change(field.key, event.target.value)
                                }
                              />
                            ) : field.type === "select" ? (
                              <SelectInput
                                {...common}
                                options={field.options}
                                value={values[field.key] ?? ""}
                                onChange={(value: string) =>
                                  change(field.key, value)
                                }
                              />
                            ) : field.type === "boolean" ? (
                              <>
                                <SwitchInput
                                  name={field.key}
                                  label={label}
                                  disabled={disabled}
                                  value={Boolean(values[field.key])}
                                  onChange={(value) => change(field.key, value)}
                                />
                                {message && <p>{message.content}</p>}
                              </>
                            ) : channelInputTypes.has(field.type) ? (
                              <FormInput
                                {...common}
                                type={
                                  field.type === "tel" ? "text" : field.type
                                }
                                inputMode={
                                  field.type === "tel"
                                    ? "tel"
                                    : (field.inputMode ?? undefined)
                                }
                                autoComplete={
                                  field.type === "password"
                                    ? "new-password"
                                    : undefined
                                }
                                maxLength={field.maxLength ?? undefined}
                                value={String(values[field.key] ?? "")}
                                onChange={(event) =>
                                  change(field.key, event.target.value)
                                }
                              />
                            ) : (
                              <p>
                                Update the dashboard to use this input type.
                              </p>
                            )}
                            {field.helpText && (
                              <p className="ConnectChannels__help">
                                {field.helpText}
                              </p>
                            )}
                          </Flex>
                        );
                      })}
                  </>
                )
              )}
            </Flex>
          </form>

          <Flex
            justify="flex-end"
            align="center"
            gap="0.75rem"
            wrap="wrap"
            style={{ marginTop: "2rem" }}
          >
            <Button
              classes={[ButtonClass.OUTLINED]}
              size={ButtonSize.WIDTH_140}
              type="button"
              onClick={close}
            >
              Cancel
            </Button>
            {authorizeAction && config ? (
              <ChannelAuthorizationButton
                channel={selectedChannel.id}
                config={config}
                disabled={isLoading || loadFailed || Boolean(unavailable)}
                getPayload={authorizationPayload}
                onBusy={setIsSubmitting}
                onConnected={finishAuthorization}
                onSaved={(next) => {
                  setConfig(next);
                  setValues(channelFormValues(next));
                  setConnectionOverrides((current) => ({
                    ...current,
                    [selectedChannel.id]: next.status === "CONNECTED",
                  }));
                }}
              />
            ) : (
              <Button
                classes={[ButtonClass.SOLID]}
                size={ButtonSize.WIDTH_140}
                type="submit"
                form="connect-channel-form"
                disabled={
                  isSubmitting ||
                  isLoading ||
                  loadFailed ||
                  Boolean(unavailable)
                }
                loading={isSubmitting}
              >
                {config?.status === "CONNECTED" ? "Update" : "Connect"}
              </Button>
            )}
          </Flex>
        </Modal>
      )}
      {success && (
        <Modal
          onClose={closeSuccess}
          showModalHeader={false}
          useDefaultTitleLayout={false}
          useDefaultCloseButton
        >
          <div className="ConnectChannels__success">
            <div className="ConnectChannels__successHeader">
              <span className="ConnectChannels__successIcon" aria-hidden>
                <Icon icon="carbon:checkmark-filled" width={36} height={36} />
              </span>
              <div>
                <h3 className="ConnectChannels__successTitle">
                  {success.channel.name}{" "}
                  {success.channel.isConnected ? "updated" : "connected"}{" "}
                  successfully!
                </h3>
                <p className="ConnectChannels__successSubtitle">
                  {success.config.entries.some(
                    (entry) =>
                      entry.key === "runtimeStatus" &&
                      entry.value === "FOUNDATION_ONLY",
                  )
                    ? "Your connection is active. Automatic replies are not enabled yet."
                    : `Your ${success.channel.name} connection is active. Use the information below to configure your channel.`}
                </p>
              </div>
            </div>
            <div className="ConnectChannels__successMeta">
              <div className="ConnectChannels__successMetaHeader">
                <p className="ConnectChannels__successMetaHint">
                  Channel configuration
                </p>
                <button
                  type="button"
                  className="ConnectChannels__copyAll"
                  onClick={() =>
                    void copyValue(
                      "all",
                      successEntries
                        .map((entry) => `${entry.displayName}: ${entry.value}`)
                        .join("\n"),
                    )
                  }
                >
                  <Icon icon="tabler:copy" width={16} height={16} />
                  {copiedKey === "all" ? "Copied" : "Copy all"}
                </button>
              </div>
              <div className="ConnectChannels__credentialList">
                {successEntries.map((entry) => (
                  <div
                    className="ConnectChannels__credentialRow"
                    key={entry.key}
                  >
                    <p className="ConnectChannels__credentialLabel">
                      {entry.displayName}
                    </p>
                    <div className="ConnectChannels__credentialValue">
                      <div className="ConnectChannels__credentialText">
                        <span>{entry.value}</span>
                      </div>
                      <button
                        type="button"
                        className="ConnectChannels__copyButton"
                        onClick={() => void copyValue(entry.key, entry.value)}
                      >
                        <Icon icon="tabler:copy" width={20} height={20} />
                        {copiedKey === entry.key ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <Flex justify="flex-end" align="center" gap="0.75rem">
              <Button
                classes={[ButtonClass.OUTLINED]}
                size={ButtonSize.WIDTH_140}
                type="button"
                onClick={closeSuccess}
              >
                Cancel
              </Button>
              <Button
                classes={[ButtonClass.SOLID]}
                size={ButtonSize.WIDTH_140}
                type="button"
                onClick={closeSuccess}
              >
                Done
              </Button>
            </Flex>
          </div>
        </Modal>
      )}
    </ConnectChannelsContainer>
  );
};
export default ConnectChannels;

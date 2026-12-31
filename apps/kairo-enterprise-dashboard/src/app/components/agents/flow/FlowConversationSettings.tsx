"use client";

import { Icon } from "@iconify/react";
import {
  Button,
  ButtonClass,
  ButtonSize,
  ConfirmationModal,
  Flex,
  Loading,
  Modal,
  ModalSize,
  Tabs,
  Tag,
  TagType,
} from "@kairo/ui";
import {
  CheckboxInput,
  FormInput,
  SearchInput,
  SelectInput,
  SwitchInput,
  SwitchInputSize,
} from "@kairo/ui/inputs";
import { getOrgId } from "@/lib/auth/client";
import {
  changedFlowSettings,
  findConversationSchema,
  fromBackendTypeId,
  getConversationDefaultsFromSchema,
  mergeBuiltInCatalogWithSchema,
  mergeConversationMessageVariables,
  toBackendTypeId,
  toSelectOptions,
  type BackendConversationType,
} from "@/services/Flow";
import {
  createFlowConversation,
  deleteFlowConversation,
  fetchFlowSchema,
  fetchFlowSettings,
  fetchFlowVariables,
  flowStore,
  saveFlowSettings,
} from "@/app/store/flow";
import { useEntity } from "simpler-state";
import {
  type CSSProperties,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { ConversationSettingsContainer as FlowConversationSettingsContainer } from "./ConversationSettingsStyles";
import { ConversationMessagePreview } from "./ConversationMessagePreview";
import {
  cloneTypeConfig,
  countWords,
  createDefaultTypeConfig,
  createEmptyButton,
  createInitialSettingsMap,
  formatTriggerCondition,
  triggerConditionKey,
  fromBackendConversationType,
  getButtonActionLabel,
  hasConversationSettingsChanges,
  interpolatePreviewMessage,
  NO_CONVERSATION_SETTINGS_CHANGES_ERROR,
  toBackendConversationsMap,
  toConversationSettingsSavePayload,
  wrapWhatsAppMarkdown,
} from "./helpers";
import { FlowMessageInput } from "./FlowMessageInput";
import { FlowConversationAutomationFields } from "./FlowConversationAutomationFields";
import {
  BUILT_IN_CONVERSATION_TYPES,
  COMMON_EMOJIS,
  CUSTOM_CONVERSATION_ICON,
  FALLBACK_BUTTON_ACTION_OPTIONS,
  FALLBACK_BUTTON_TYPE_OPTIONS,
  FALLBACK_LANGUAGE_OPTIONS,
  STATUS_OPTIONS,
} from "./resources";
import type {
  ConversationSettingsMap,
  ConversationStatus,
  ConversationTypeConfig,
  ConversationTypeId,
  ConversationTypeMeta,
  FlowConversationSettingsHandle,
  ConversationButton,
} from "./types";
import { useModal } from "@kairo/hooks";
import { AddFlowTriggerConditionModal } from "./AddFlowTriggerConditionModal";

export type { FlowConversationSettingsHandle };

type CustomConversationForm = {
  name: string;
  description: string;
  enableOnCreate: boolean;
};

const EMPTY_CUSTOM_CONVERSATION_FORM: CustomConversationForm = {
  name: "",
  description: "",
  enableOnCreate: false,
};

const DESCRIPTION_WORD_LIMIT = 10;
const MESSAGE_WORD_LIMIT = 500;

const statusTagType = (status: ConversationStatus) => {
  if (status === "ACTIVE") return TagType.GREEN;
  if (status === "INACTIVE") return TagType.RED;
  return TagType.YELLOW;
};

const statusLabel = (status: ConversationStatus) =>
  STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status;

type FlowConversationSettingsProps = {
  initialConversationType?: ConversationTypeId;
  onUnsavedChangesChange?: (hasChanges: boolean) => void;
};

const handleSelectValue = (value: string | { value: string }): string =>
  value && typeof value === "object" && "value" in value
    ? String(value.value)
    : String(value ?? "");

export const FlowConversationSettings = forwardRef<
  FlowConversationSettingsHandle,
  FlowConversationSettingsProps
>(function FlowConversationSettings(
  { initialConversationType = "onboarding", onUnsavedChangesChange },
  ref,
) {
  const [typeCatalog, setTypeCatalog] = useState<ConversationTypeMeta[]>(
    BUILT_IN_CONVERSATION_TYPES,
  );
  const [settings, setSettings] = useState(createInitialSettingsMap);
  const [savedSettings, setSavedSettings] = useState(() => {
    const initial = createInitialSettingsMap();
    const cloned: Record<string, ConversationTypeConfig> = {};
    for (const [id, config] of Object.entries(initial)) {
      cloned[id] = cloneTypeConfig(config);
    }
    return cloned;
  });
  const [activeTypeId, setActiveTypeId] = useState<ConversationTypeId>(
    initialConversationType,
  );
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [showAddCustomModal, setShowAddCustomModal] = useState(false);
  const [deletingConversation, setDeletingConversation] =
    useState<ConversationTypeMeta | null>(null);
  const [isDeletingConversation, setIsDeletingConversation] = useState(false);
  const deletingConversationRef = useRef(false);
  const [customForm, setCustomForm] = useState<CustomConversationForm>(
    EMPTY_CUSTOM_CONVERSATION_FORM,
  );
  const [emojiOpenFor, setEmojiOpenFor] = useState<string | null>(null);
  const messageRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const savedSettingsRef = useRef(savedSettings);
  savedSettingsRef.current = savedSettings;
  const settingsHydratedRef = useRef(false);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const activeType =
    typeCatalog.find((type) => type.id === activeTypeId) ??
    typeCatalog[0] ??
    BUILT_IN_CONVERSATION_TYPES[0];
  const activeConfig =
    settings[activeTypeId] ??
    createDefaultTypeConfig(activeType?.kind ?? "built-in");
  const activeTypeTitle =
    activeType?.title ?? activeConfig.title ?? activeType?.id ?? "conversation";

  const { flowSettings, flowSchema, flowVariables } = useEntity(flowStore);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsBootstrapping(true);
      try {
        await fetchFlowSchema();
        await fetchFlowVariables();
        if (cancelled) return;
        await fetchFlowSettings();
      } catch {
        // Store actions already surface toast errors.
      } finally {
        if (!cancelled) setIsBootstrapping(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (isBootstrapping) return;
    if (!flowSchema || !flowSettings?.conversations) return;
    if (settingsHydratedRef.current) return;
    settingsHydratedRef.current = true;

    const backendConversations = flowSettings.conversations;
    const newCatalog = mergeBuiltInCatalogWithSchema(
      BUILT_IN_CONVERSATION_TYPES,
      flowSchema,
    );
    const newSettings: ConversationSettingsMap = {};

    for (const meta of newCatalog.filter(
      (entry) => entry.kind === "built-in",
    )) {
      const backendId = toBackendTypeId(meta.id);
      const backendType =
        backendConversations[backendId] ?? backendConversations[meta.id];
      const conversationSchema = findConversationSchema(flowSchema, meta.id);
      const conversationDefaults = getConversationDefaultsFromSchema(
        conversationSchema,
        flowSchema,
      );

      if (backendType) {
        newSettings[meta.id] = fromBackendConversationType(
          backendType,
          "built-in",
          conversationDefaults,
          conversationSchema,
        );
      } else {
        newSettings[meta.id] = createDefaultTypeConfig(
          "built-in",
          "DRAFT",
          conversationDefaults,
          conversationSchema,
        );
      }

      if (conversationSchema?.description) {
        newSettings[meta.id].description = conversationSchema.description;
      }
    }

    for (const [backendId, backendType] of Object.entries(
      backendConversations,
    )) {
      if (!(backendType as BackendConversationType).custom) continue;
      const frontendId = fromBackendTypeId(backendId);
      if (newSettings[frontendId]) continue;
      const title =
        (backendType as BackendConversationType).displayName ?? frontendId;
      const conversationSchema = findConversationSchema(flowSchema, frontendId);
      const conversationDefaults = getConversationDefaultsFromSchema(
        conversationSchema,
        flowSchema,
      );
      const customMeta: ConversationTypeMeta = {
        id: frontendId,
        title,
        description: "Custom conversation",
        icon: CUSTOM_CONVERSATION_ICON,
        conversationsTitle: title,
        kind: "custom",
      };
      const catalogIndex = newCatalog.findIndex(
        (entry) => entry.id === frontendId,
      );
      if (catalogIndex === -1) newCatalog.push(customMeta);
      else newCatalog[catalogIndex] = customMeta;
      newSettings[frontendId] = fromBackendConversationType(
        backendType as BackendConversationType,
        "custom",
        conversationDefaults,
        conversationSchema,
      );
      newSettings[frontendId].title = title;
    }

    setTypeCatalog(newCatalog);
    setSettings(newSettings);
    setSavedSettings(
      Object.fromEntries(
        Object.entries(newSettings).map(([id, cfg]) => [
          id,
          cloneTypeConfig(cfg),
        ]),
      ),
    );

    const preferredTypeId =
      newCatalog.find((type) => type.id === activeTypeId)?.id ??
      newCatalog[0]?.id;
    if (preferredTypeId && preferredTypeId !== activeTypeId) {
      setActiveTypeId(preferredTypeId);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flowSettings, flowSchema, isBootstrapping]);

  useEffect(() => {
    if (!flowSchema?.conversations?.length || !settingsHydratedRef.current) {
      return;
    }
    setTypeCatalog((prev) =>
      mergeBuiltInCatalogWithSchema(
        BUILT_IN_CONVERSATION_TYPES,
        flowSchema,
        prev,
      ),
    );
  }, [flowSchema]);

  const hasUnsavedChanges = useMemo(
    () =>
      !isBootstrapping &&
      hasConversationSettingsChanges(settings, savedSettings),
    [settings, savedSettings, isBootstrapping],
  );

  useEffect(() => {
    onUnsavedChangesChange?.(hasUnsavedChanges);
  }, [hasUnsavedChanges, onUnsavedChangesChange]);

  useImperativeHandle(ref, () => ({
    getSavePayload: () =>
      toConversationSettingsSavePayload(settingsRef.current, flowSchema),
    hasUnsavedChanges: () =>
      hasConversationSettingsChanges(
        settingsRef.current,
        savedSettingsRef.current,
      ),
    discardChanges: () => {
      const restored: Record<string, ConversationTypeConfig> = {};
      for (const [id, config] of Object.entries(savedSettingsRef.current)) {
        restored[id] = cloneTypeConfig(config);
      }
      setSettings(restored);
      setEmojiOpenFor(null);
      setActiveTabIndex(0);
    },
    save: async () => {
      if (
        !hasConversationSettingsChanges(
          settingsRef.current,
          savedSettingsRef.current,
        )
      ) {
        throw new Error(NO_CONVERSATION_SETTINGS_CHANGES_ERROR);
      }

      const orgId = getOrgId();
      if (!orgId) {
        throw new Error("Organization not found");
      }

      const snapshot: Record<string, ConversationTypeConfig> = {};
      for (const [id, config] of Object.entries(settingsRef.current)) {
        const schema = findConversationSchema(flowSchema, id);
        if (
          schema?.merchantDispatch &&
          config.buttons.some(
            (button) => !button.label.trim() || !button.action,
          )
        ) {
          throw new Error(
            `Complete each quick reply for ${schema.displayName ?? id} before saving.`,
          );
        }
        snapshot[id] = cloneTypeConfig(config);
      }
      const before = toBackendConversationsMap(
        savedSettingsRef.current,
        flowSchema,
      );
      const after = toBackendConversationsMap(snapshot, flowSchema);
      await saveFlowSettings({
        conversations: changedFlowSettings(before, after),
      });
      setSavedSettings(snapshot);

      return toConversationSettingsSavePayload(snapshot, flowSchema);
    },
  }));

  const activeConversationSchema = useMemo(
    () => findConversationSchema(flowSchema, activeTypeId),
    [flowSchema, activeTypeId],
  );

  const schemaReady = Boolean(flowSchema?.conversations?.length);

  const intentOptions = useMemo(
    () =>
      schemaReady ? toSelectOptions(activeConversationSchema?.intents, []) : [],
    [schemaReady, activeConversationSchema],
  );

  const merchantDispatch = activeConversationSchema?.merchantDispatch;
  const showTriggerConditions = schemaReady && !merchantDispatch;
  const showIntentField = intentOptions.length > 0;
  const showAutomationTab =
    (activeConversationSchema?.automation?.length ?? 0) > 0;

  useEffect(() => {
    if (!showAutomationTab && activeTabIndex > 0) {
      setActiveTabIndex(0);
    }
  }, [activeTypeId, showAutomationTab, activeTabIndex]);

  const buttonActionOptions = useMemo(
    () =>
      merchantDispatch
        ? toSelectOptions(activeConversationSchema?.quickReplyActions)
        : toSelectOptions(
            flowSchema?.buttonActions,
            FALLBACK_BUTTON_ACTION_OPTIONS,
          ),
    [flowSchema, merchantDispatch, activeConversationSchema],
  );

  const getButtonPayloadFields = (actionValue: string) => {
    const action = flowSchema?.buttonActions.find(
      (option) => option.value === actionValue,
    );
    if (action?.payload === "NONE") return [];
    return (
      action?.payloadFields ??
      (actionValue === "OPEN_LINK"
        ? [
            {
              key: "url",
              required: true,
              type: "URI",
              description: "The destination URL",
            },
          ]
        : [])
    );
  };

  const buttonTypeOptions = useMemo(
    () =>
      toSelectOptions(flowSchema?.buttonTypes, FALLBACK_BUTTON_TYPE_OPTIONS),
    [flowSchema],
  );

  const fallbackLanguageOptions = useMemo(
    () => toSelectOptions(flowSchema?.languages, FALLBACK_LANGUAGE_OPTIONS),
    [flowSchema],
  );

  const [searchVariable, setSearchVariable] = useState("");
  const messageVariables = useMemo(
    () =>
      schemaReady
        ? mergeConversationMessageVariables(
            flowSchema,
            activeConversationSchema,
            activeConfig.customVariables,
            flowVariables?.map(
              ({
                key,
                description,
                example,
              }: {
                key: string;
                description: string;
                example?: string;
              }) => ({
                token: key,
                description,
                example,
              }),
            ) || [],
          )
        : [],
    [
      schemaReady,
      flowSchema,
      flowVariables,
      activeConversationSchema,
      activeConfig.customVariables,
    ],
  );

  const filteredMessageVariables = useMemo(() => {
    if (!searchVariable.trim()) return messageVariables;

    const lowerSearch = searchVariable.toLowerCase();

    return messageVariables.filter(
      (variable) =>
        variable.token.toLowerCase().includes(lowerSearch) ||
        (variable.description?.toLowerCase().includes(lowerSearch) ?? false),
    );
  }, [messageVariables, searchVariable]);

  const messageWordLimit =
    flowSchema?.messageWordLimit && flowSchema.messageWordLimit > 0
      ? flowSchema.messageWordLimit
      : MESSAGE_WORD_LIMIT;

  const isLoadingSettings = isBootstrapping;

  const previewMessage =
    interpolatePreviewMessage(
      activeConfig?.message?.trim() || "Write a personalised message here....",
      messageVariables,
    ) + (activeConversationSchema?.suffix ?? "");

  const previewButtons =
    activeConfig?.buttons.filter((button) => button.label.trim()) ?? [];

  const customDescriptionWordCount = countWords(customForm.description);
  const canAddCustomConversation =
    customForm.name.trim().length > 0 &&
    customDescriptionWordCount <= DESCRIPTION_WORD_LIMIT;

  const updateActiveConfig = (
    updater: (config: ConversationTypeConfig) => ConversationTypeConfig,
  ) => {
    setSettings((prev) => {
      const current =
        prev[activeTypeId] ?? createDefaultTypeConfig(activeType.kind);
      return {
        ...prev,
        [activeTypeId]: updater(cloneTypeConfig(current)),
      };
    });
  };

  const updateConversation = (updates: Partial<ConversationTypeConfig>) => {
    updateActiveConfig((config) => ({ ...config, ...updates }));
  };

  const updateAutomationField = (field: string, value: unknown) => {
    updateActiveConfig((config) => ({
      ...config,
      automationValues: {
        ...config.automationValues,
        [field]: value,
      },
    }));
  };

  const openAddCustomModal = () => {
    setCustomForm(EMPTY_CUSTOM_CONVERSATION_FORM);
    setShowAddCustomModal(true);
  };

  const closeAddCustomModal = () => {
    setShowAddCustomModal(false);
    setCustomForm(EMPTY_CUSTOM_CONVERSATION_FORM);
  };

  const handleAddCustomConversation = async () => {
    if (!canAddCustomConversation) return;

    const title = customForm.name.trim();
    const description = customForm.description.trim() || "Custom conversation";
    const status: ConversationStatus = customForm.enableOnCreate
      ? "ACTIVE"
      : "DRAFT";

    const addToState = (id: string, persisted: BackendConversationType) => {
      const meta: ConversationTypeMeta = {
        id,
        title,
        description,
        icon: CUSTOM_CONVERSATION_ICON,
        conversationsTitle: title,
        kind: "custom",
      };
      const config = createDefaultTypeConfig(
        "custom",
        status,
        getConversationDefaultsFromSchema(
          findConversationSchema(flowSchema, id),
          flowSchema,
        ),
        findConversationSchema(flowSchema, id),
      );
      config.title = title;
      config.description = description;

      setTypeCatalog((prev) => [...prev, meta]);
      setSettings((prev) => ({ ...prev, [id]: config }));
      setSavedSettings((prev) => ({
        ...prev,
        [id]: fromBackendConversationType(persisted, "custom"),
      }));
      setActiveTypeId(id);
      setActiveTabIndex(0);
    };

    const created = await createFlowConversation(title);
    if (!created) return;
    // Keep the exact server ID. Display names may contain spaces; IDs may not.
    addToState(created.type, created.conversation);
    closeAddCustomModal();
  };

  const closeDeleteConversation = () => {
    if (!deletingConversationRef.current) setDeletingConversation(null);
  };

  const handleDeleteConversation = async () => {
    if (
      !deletingConversation ||
      deletingConversation.kind !== "custom" ||
      deletingConversationRef.current
    )
      return;
    const id = deletingConversation.id;
    deletingConversationRef.current = true;
    setIsDeletingConversation(true);
    try {
      if (!(await deleteFlowConversation(id))) return;
      setTypeCatalog((previous) => previous.filter((entry) => entry.id !== id));
      const remaining = { ...settingsRef.current };
      const saved = { ...savedSettingsRef.current };
      delete remaining[id];
      delete saved[id];
      settingsRef.current = remaining;
      savedSettingsRef.current = saved;
      setSettings(remaining);
      setSavedSettings(saved);
      setActiveTypeId((current) => (current === id ? "welcome" : current));
      setActiveTabIndex(0);
      setEmojiOpenFor(null);
      setDeletingConversation(null);
    } finally {
      deletingConversationRef.current = false;
      setIsDeletingConversation(false);
    }
  };

  const handleSelectConversationType = (typeId: ConversationTypeId) => {
    setActiveTypeId(typeId);
    setActiveTabIndex(0);
    setEmojiOpenFor(null);
  };

  const handleEnabledToggle = (enabled: boolean) => {
    updateActiveConfig((config) => ({
      ...config,
      status: enabled ? "ACTIVE" : "INACTIVE",
    }));
  };

  const updateConversationButton = (
    buttonId: string,
    updates: Partial<ConversationButton>,
  ) => {
    updateConversation({
      buttons: activeConfig.buttons.map((button) =>
        button.id === buttonId ? { ...button, ...updates } : button,
      ),
    });
  };

  const addConversationButton = () => {
    const button = createEmptyButton();
    if (merchantDispatch) {
      const action = buttonActionOptions.find(
        (option) =>
          option.value === "REPLY_TO_MERCHANT" ||
          !activeConfig.buttons.some((item) => item.action === option.value),
      );
      if (!action || activeConfig.buttons.length >= 3) return;
      button.action = action.value;
      button.buttonType = "REPLY";
      button.label = action.value === "REPLY_TO_MERCHANT" ? "" : action.label;
    }
    updateConversation({ buttons: [...activeConfig.buttons, button] });
  };

  const removeConversationButton = (buttonId: string) => {
    updateConversation({
      buttons: activeConfig.buttons.filter((button) => button.id !== buttonId),
    });
  };

  const insertAtCursor = (insertion: string) => {
    const textarea = messageRefs.current[activeTypeId];

    if (!textarea) {
      updateConversation({
        message: `${activeConfig.message}${activeConfig.message ? " " : ""}${insertion}`,
      });
      return;
    }

    const start = textarea.selectionStart ?? activeConfig.message.length;
    const end = textarea.selectionEnd ?? activeConfig.message.length;
    const next = `${activeConfig.message.slice(0, start)}${insertion}${activeConfig.message.slice(end)}`;
    updateConversation({ message: next });

    requestAnimationFrame(() => {
      const node = messageRefs.current[activeTypeId];
      if (!node) return;
      const cursor = start + insertion.length;
      node.focus();
      node.setSelectionRange(cursor, cursor);
    });
  };

  const applyMarkdown = (wrapper: "*" | "_" | "~" | "```") => {
    const textarea = messageRefs.current[activeTypeId];

    const start = textarea?.selectionStart ?? 0;
    const end = textarea?.selectionEnd ?? 0;
    const next = wrapWhatsAppMarkdown(
      activeConfig.message,
      start,
      end,
      wrapper,
    );
    updateConversation({ message: next.value });

    requestAnimationFrame(() => {
      const node = messageRefs.current[activeTypeId];
      if (!node) return;
      node.focus();
      node.setSelectionRange(next.cursorStart, next.cursorEnd);
    });
  };

  const {
    showModal: showAddTriggerConditionModal,
    toggleModal: toggleAddTriggerConditionModal,
  } = useModal(false);

  const setMessageRef = (node: HTMLTextAreaElement | null) => {
    messageRefs.current[activeTypeId] = node;
  };

  const renderMessageEditor = () => {
    const wordCount = countWords(activeConfig.message);
    const allTriggerConditionsSelected =
      activeConfig.triggerConditions.length > 0 &&
      activeConfig.triggerConditions.every(({ selected }) => selected);

    return (
      <div className="FlowConversationSettings__messageCard" key={activeTypeId}>
        {showTriggerConditions && (
          <div className="FlowConversationSettings__checkboxCard">
            <div className="FlowConversationSettings__checkboxCard-header">
              <span>Trigger conditions</span>
              <div className="FlowConversationSettings__checkboxCard-actions">
                <button
                  type="button"
                  className="FlowConversationSettings__ghostButton"
                  onClick={toggleAddTriggerConditionModal}
                >
                  Add condition
                </button>
                {activeConfig.triggerConditions.length > 0 && (
                  <button
                    type="button"
                    className="FlowConversationSettings__checkboxCard-selectAll"
                    onClick={() =>
                      updateConversation({
                        triggerConditions: activeConfig.triggerConditions.map(
                          (entry) => ({
                            ...entry,
                            selected: !allTriggerConditionsSelected,
                          }),
                        ),
                      })
                    }
                  >
                    {allTriggerConditionsSelected ? "Clear" : "Select all"}
                  </button>
                )}
              </div>
            </div>
            {activeConfig.triggerConditions.length > 0 ? (
              <CheckboxInput
                name={`triggerConditionsOptions-${activeTypeId}`}
                options={activeConfig.triggerConditions.map(
                  ({ condition }) => ({
                    label: formatTriggerCondition(condition),
                    value: triggerConditionKey(condition),
                  }),
                )}
                value={activeConfig.triggerConditions
                  .filter(({ selected }) => selected)
                  .map(({ condition }) => triggerConditionKey(condition))}
                onChange={(values) =>
                  updateConversation({
                    triggerConditions: activeConfig.triggerConditions.map(
                      (entry) => ({
                        ...entry,
                        selected: values.includes(
                          triggerConditionKey(entry.condition),
                        ),
                      }),
                    ),
                  })
                }
                direction="column"
              />
            ) : (
              <p className="FlowConversationSettings__noOptions">
                No condition created yet
              </p>
            )}
          </div>
        )}

        {showIntentField && (
          <SelectInput
            label="Intent"
            placeholder="Select intent"
            options={intentOptions}
            value={activeConfig.intent}
            onChange={(val: string | { value: string }) =>
              updateConversation({
                intent: handleSelectValue(val),
              })
            }
          />
        )}

        <div className="FlowConversationSettings__messageEditor">
          <div className="FlowConversationSettings__messageEditorHeader">
            <div>
              <p className="FlowConversationSettings__messageEditorTitle">
                Message editor
              </p>
              <p className="FlowConversationSettings__messageEditorDescription">
                Use {"{{variables}}"} and WhatsApp markdown (*bold*, _italic_,
                ~strike~, monospace).
              </p>
            </div>
          </div>

          <div className="FlowConversationSettings__messageEditorBody">
            <div className="FlowConversationSettings__variables">
              <p className="FlowConversationSettings__variables-title">
                Insert variable
              </p>
              <SearchInput
                value={searchVariable}
                onChange={(e) => setSearchVariable(e.target.value)}
                onClear={() => setSearchVariable("")}
                className="FlowConversationSettings__variablesSearch"
              />
              <div className="FlowConversationSettings__variables-list">
                {filteredMessageVariables.map((variable) => (
                  <button
                    key={variable.token}
                    type="button"
                    className="FlowConversationSettings__variables-item"
                    onClick={() => insertAtCursor(variable.token)}
                  >
                    <span className="FlowConversationSettings__variables-item-token">
                      {variable.token}
                    </span>
                    <span className="FlowConversationSettings__variables-item-description">
                      {variable.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="FlowConversationSettings__editorPane">
              <div className="FlowConversationSettings__editorToolbar">
                <div className="FlowConversationSettings__editorTools">
                  <div className="FlowConversationSettings__editorToolsGroup">
                    <button
                      type="button"
                      className="FlowConversationSettings__toolbarButton"
                      aria-label="Bold"
                      onClick={() => applyMarkdown("*")}
                    >
                      <Icon icon="octicon:bold-16" width={16} height={16} />
                    </button>
                    <button
                      type="button"
                      className="FlowConversationSettings__toolbarButton"
                      aria-label="Italic"
                      onClick={() => applyMarkdown("_")}
                    >
                      <Icon icon="tabler:italic" width={16} height={16} />
                    </button>
                    <button
                      type="button"
                      className="FlowConversationSettings__toolbarButton"
                      aria-label="Strikethrough"
                      onClick={() => applyMarkdown("~")}
                    >
                      <Icon
                        icon="material-symbols:format-strikethrough"
                        width={16}
                        height={16}
                      />
                    </button>
                    <button
                      type="button"
                      className="FlowConversationSettings__toolbarButton"
                      aria-label="Monospace"
                      onClick={() => applyMarkdown("```")}
                    >
                      <Icon
                        icon="material-symbols:code"
                        width={16}
                        height={16}
                      />
                    </button>
                  </div>
                </div>
                <span className="FlowConversationSettings__wordCount">
                  {merchantDispatch ? (
                    activeConfig.message.length +
                    "/" +
                    activeConversationSchema.maxLength +
                    " characters"
                  ) : (
                    <>
                      {wordCount}/{messageWordLimit} words
                    </>
                  )}
                </span>
              </div>

              <div className="FlowConversationSettings__editorInput">
                <FlowMessageInput
                  key={activeTypeId}
                  name={`message-${activeTypeId}`}
                  value={activeConfig.message}
                  variables={messageVariables}
                  onChange={(message) => updateConversation({ message })}
                  ref={setMessageRef}
                />
                {emojiOpenFor === activeTypeId && (
                  <div className="FlowConversationSettings__emojiPopover">
                    {COMMON_EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        className="FlowConversationSettings__emojiOption"
                        onClick={() => {
                          insertAtCursor(emoji);
                          setEmojiOpenFor(null);
                        }}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  className="FlowConversationSettings__emojiButton"
                  aria-label="Insert emoji"
                  onClick={() =>
                    setEmojiOpenFor((current) =>
                      current === activeTypeId ? null : activeTypeId,
                    )
                  }
                >
                  <Icon icon="mingcute:emoji-line" width={16} height={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {(!merchantDispatch || buttonActionOptions.length > 0) && (
          <div className="FlowConversationSettings__buttonsSection">
            <div className="FlowConversationSettings__sectionHeader">
              <p className="FlowConversationSettings__messageEditorTitle">
                Button
              </p>
              <button
                type="button"
                className="FlowConversationSettings__ghostButton"
                disabled={merchantDispatch && activeConfig.buttons.length >= 3}
                onClick={() => addConversationButton()}
              >
                <Icon icon="basil:plus-outline" width={16} height={16} />
                Add button
              </button>
            </div>

            <div className="FlowConversationSettings__buttonsCard">
              {activeConfig.buttons.map((button, index) => (
                <div
                  key={button.id}
                  className="FlowConversationSettings__buttonRow"
                  style={
                    {
                      "--button-field-count":
                        3 + getButtonPayloadFields(button.action).length,
                    } as CSSProperties
                  }
                >
                  <FormInput
                    label={index === 0 ? "Button label" : undefined}
                    name={`button-label-${button.id}`}
                    aria-label={`Button label ${index + 1}`}
                    maxLength={merchantDispatch ? 20 : undefined}
                    message={
                      merchantDispatch && !button.label.trim()
                        ? { type: "error", content: "Enter a button label." }
                        : undefined
                    }
                    value={button.label}
                    onChange={(event) =>
                      updateConversationButton(button.id, {
                        label: event.target.value,
                        labelCustomized: true,
                      })
                    }
                    placeholder="Enter label"
                  />
                  <SelectInput
                    label={index === 0 ? "Action" : undefined}
                    placeholder="Select action"
                    options={
                      merchantDispatch
                        ? buttonActionOptions.filter(
                            (option) =>
                              option.value === "REPLY_TO_MERCHANT" ||
                              !activeConfig.buttons.some(
                                (other) =>
                                  other.id !== button.id &&
                                  other.action === option.value,
                              ),
                          )
                        : buttonActionOptions
                    }
                    value={button.action}
                    onChange={(val: string | { value: string }) => {
                      const action = handleSelectValue(val);
                      if (merchantDispatch) {
                        updateConversationButton(button.id, {
                          action,
                          buttonType: "REPLY",
                          payload: {},
                          labelCustomized: false,
                          label:
                            action === "REPLY_TO_MERCHANT"
                              ? ""
                              : getButtonActionLabel(
                                  action,
                                  buttonActionOptions,
                                ),
                        });
                        return;
                      }
                      const actionSchema = flowSchema?.buttonActions.find(
                        (option) => option.value === action,
                      );
                      updateConversationButton(button.id, {
                        action,
                        buttonType:
                          actionSchema?.type ??
                          (action === "OPEN_LINK" ? "URL" : "REPLY"),
                        ...(!button.labelCustomized
                          ? {
                              label: getButtonActionLabel(
                                action,
                                buttonActionOptions,
                              ),
                            }
                          : {}),
                        payload: {},
                      });
                    }}
                  />
                  <SelectInput
                    label={index === 0 ? "Button type" : undefined}
                    placeholder="Select type"
                    options={
                      merchantDispatch
                        ? [{ value: "REPLY", label: "Quick reply" }]
                        : buttonTypeOptions.filter((option) => {
                            const action = flowSchema?.buttonActions.find(
                              (item) => item.value === button.action,
                            );
                            return (
                              !action?.type || option.value === action.type
                            );
                          })
                    }
                    value={button.buttonType}
                    onChange={(val: string | { value: string }) =>
                      updateConversationButton(button.id, {
                        buttonType: handleSelectValue(val),
                      })
                    }
                  />
                  {getButtonPayloadFields(button.action).map((field) => (
                    <FormInput
                      key={field.key}
                      label={field.key === "url" ? "URL" : field.key}
                      name={`button-payload-${button.id}-${field.key}`}
                      value={button.payload[field.key] ?? ""}
                      required={field.required}
                      onChange={(event) =>
                        updateConversationButton(button.id, {
                          payload: {
                            ...button.payload,
                            [field.key]: event.target.value,
                          },
                        })
                      }
                      placeholder={
                        field.type === "URI"
                          ? "https://example.com"
                          : field.description
                      }
                    />
                  ))}
                  <button
                    type="button"
                    className="FlowConversationSettings__deleteButton"
                    aria-label="Delete button"
                    onClick={() => removeConversationButton(button.id)}
                  >
                    <Icon
                      icon="fluent:delete-12-regular"
                      width={20}
                      height={20}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        {!merchantDispatch && (
          <div>
            <SelectInput
              label="Fall back language"
              placeholder="Select language"
              options={fallbackLanguageOptions}
              value={activeConfig.fallbackLanguage}
              onChange={(val: string | { value: string }) =>
                updateConversation({
                  fallbackLanguage: handleSelectValue(val),
                })
              }
            />
            <div className="FlowConversationSettings__fallbackHint">
              <Icon icon="si:warning-line" width={16} height={16} />
              Used when selected language is unavailable.
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <FlowConversationSettingsContainer>
      {isLoadingSettings ? (
        <Flex align="center" justify="center" style={{ height: "10rem" }}>
          <Loading>Loading settings ...</Loading>
        </Flex>
      ) : (
        <>
          <aside>
            <p className="FlowConversationSettings__navLabel">
              Conversation types
            </p>
            <nav
              className="FlowConversationSettings__nav"
              aria-label="Conversation types"
            >
              {typeCatalog.map((type) => (
                <div
                  key={type.id}
                  className={`FlowConversationSettings__navRow${type.kind === "custom" ? " is-custom" : ""}`}
                >
                  <button
                    type="button"
                    className={`FlowConversationSettings__navItem${
                      activeTypeId === type.id ? " is-active" : ""
                    }`}
                    onClick={() => handleSelectConversationType(type.id)}
                  >
                    <span className="FlowConversationSettings__navItem-icon">
                      <Icon icon={type.icon} width={20} height={20} />
                    </span>
                    <span className="FlowConversationSettings__navItem-text">
                      <span className="FlowConversationSettings__navItem-title">
                        {type.title}
                      </span>
                      <span className="FlowConversationSettings__navItem-description">
                        {type.description}
                      </span>
                    </span>
                  </button>
                  {type.kind === "custom" && (
                    <Button
                      type="button"
                      classes={[ButtonClass.ICON_ONLY]}
                      className="FlowConversationSettings__deleteConversation"
                      aria-label={`Delete ${type.title}`}
                      title={`Delete ${type.title}`}
                      onClick={() => setDeletingConversation(type)}
                      disabled={isDeletingConversation}
                    >
                      <Icon
                        icon="solar:trash-bin-trash-linear"
                        width={18}
                        height={18}
                      />
                    </Button>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="FlowConversationSettings__addConversation"
                onClick={openAddCustomModal}
              >
                <Icon icon="basil:plus-solid" width={16} height={16} />
                Add custom conversation
              </button>
            </nav>
          </aside>

          <div
            className={`FlowConversationSettings__workspace${
              activeTabIndex === 1 ? " is-full-width" : ""
            }`}
          >
            <div className="FlowConversationSettings__main">
              <div className="FlowConversationSettings__conversationHeader">
                <Flex align="flex-start" gap="0.75rem">
                  <div>
                    <h3 className="FlowConversationSettings__conversationTitle">
                      {activeType?.kind === "custom"
                        ? activeTypeTitle
                        : (activeType?.conversationsTitle ?? activeTypeTitle)}
                    </h3>
                    <p className="FlowConversationSettings__conversationDescription">
                      {activeType?.description ?? ""}
                    </p>
                  </div>
                  <Tag
                    type={statusTagType(activeConfig.status)}
                    style={{ height: "1.5625rem" }}
                  >
                    {statusLabel(activeConfig.status)}
                  </Tag>
                </Flex>
                <div className="FlowConversationSettings__headerActions">
                  <SwitchInput
                    size={SwitchInputSize.SMALL}
                    value={activeConfig.status === "ACTIVE"}
                    onChange={handleEnabledToggle}
                    name="conversationActive"
                  />
                </div>
              </div>

              <Tabs
                tabsWrapperClassName="FlowConversationSettings__tabsWrapper"
                activeTabIndex={activeTabIndex}
                onActiveTabChange={setActiveTabIndex}
                tabs={[
                  {
                    title: "Messaging setup",
                    content: (
                      <>
                        <div className="FlowConversationSettings__sectionHeader">
                          <h4 className="FlowConversationSettings__sectionTitle">
                            Setup {activeTypeTitle.toLowerCase()} message
                          </h4>
                        </div>

                        <div className="FlowConversationSettings__messages">
                          {renderMessageEditor()}
                        </div>
                      </>
                    ),
                  },
                  ...(showAutomationTab
                    ? [
                        {
                          title: "Automation",
                          content: (
                            <FlowConversationAutomationFields
                              fields={
                                activeConversationSchema?.automation ?? []
                              }
                              values={activeConfig.automationValues}
                              onFieldChange={updateAutomationField}
                            />
                          ),
                        },
                      ]
                    : []),
                ]}
              />
            </div>

            {activeTabIndex === 0 && (
              <ConversationMessagePreview
                message={previewMessage}
                buttons={previewButtons}
              />
            )}
          </div>

          {deletingConversation && (
            <ConfirmationModal
              title="Delete custom conversation"
              confirmButtonText="Delete"
              cancelButtonText="Cancel"
              confirmButtonClasses={[ButtonClass.SOLID_RED]}
              onClose={closeDeleteConversation}
              onCancel={closeDeleteConversation}
              onConfirm={handleDeleteConversation}
              confirming={isDeletingConversation}
              closeOnConfirm={false}
            >
              <p style={{ textAlign: "center", margin: 0 }}>
                Delete <strong>{deletingConversation.title}</strong> and its
                message settings? This action cannot be undone.
              </p>
            </ConfirmationModal>
          )}

          {showAddCustomModal && (
            <Modal
              title="Add custom conversation"
              onClose={closeAddCustomModal}
              size={ModalSize.MEDIUM}
              Footer={() => (
                <Flex
                  gap="0.75rem"
                  align="center"
                  justify="flex-end"
                  style={{ marginTop: "1rem" }}
                >
                  <Button
                    classes={[ButtonClass.OUTLINED]}
                    size={ButtonSize.WIDTH_140}
                    type="button"
                    onClick={closeAddCustomModal}
                  >
                    Cancel
                  </Button>
                  <Button
                    classes={[ButtonClass.SOLID]}
                    size={ButtonSize.WIDTH_140}
                    type="button"
                    onClick={handleAddCustomConversation}
                    disabled={!canAddCustomConversation}
                  >
                    Add
                  </Button>
                </Flex>
              )}
            >
              <Flex direction="column" gap="1rem">
                <FormInput
                  label="Conversation name"
                  name="customConversationName"
                  placeholder="Enter conversation name"
                  value={customForm.name}
                  onChange={(event) =>
                    setCustomForm((prev) => ({
                      ...prev,
                      name: event.target.value,
                    }))
                  }
                  required
                />

                <div>
                  <FormInput
                    label="Description"
                    name="customConversationDescription"
                    placeholder="Enter description"
                    value={customForm.description}
                    onChange={(event) =>
                      setCustomForm((prev) => ({
                        ...prev,
                        description: event.target.value,
                      }))
                    }
                  />
                  <p className="FlowConversationSettings__fieldHint">
                    {DESCRIPTION_WORD_LIMIT} words max
                    {customDescriptionWordCount > DESCRIPTION_WORD_LIMIT
                      ? ` · ${customDescriptionWordCount}/${DESCRIPTION_WORD_LIMIT}`
                      : ""}
                  </p>
                </div>

                <Flex
                  justify="space-between"
                  align="center"
                  gap="1rem"
                  style={{ marginTop: "0.5rem" }}
                  className="FlowConversationSettings__modalEnable"
                >
                  <span>Enable conversation upon creation</span>
                  <SwitchInput
                    size={SwitchInputSize.SMALL}
                    value={customForm.enableOnCreate}
                    onChange={(value) =>
                      setCustomForm((prev) => ({
                        ...prev,
                        enableOnCreate: value,
                      }))
                    }
                    name="enableCustomConversation"
                  />
                </Flex>
              </Flex>
            </Modal>
          )}

          {showAddTriggerConditionModal && (
            <AddFlowTriggerConditionModal
              onClose={toggleAddTriggerConditionModal}
              onSuccess={(condition) => {
                updateActiveConfig((config) => ({
                  ...config,
                  triggerConditions: config.triggerConditions.some(
                    (entry) =>
                      triggerConditionKey(entry.condition) ===
                      triggerConditionKey(condition),
                  )
                    ? config.triggerConditions.map((entry) => ({
                        ...entry,
                        selected:
                          entry.selected ||
                          triggerConditionKey(entry.condition) ===
                            triggerConditionKey(condition),
                      }))
                    : [
                        ...config.triggerConditions,
                        { condition, selected: true },
                      ],
                }));
              }}
            />
          )}
        </>
      )}
    </FlowConversationSettingsContainer>
  );
});

export default FlowConversationSettings;

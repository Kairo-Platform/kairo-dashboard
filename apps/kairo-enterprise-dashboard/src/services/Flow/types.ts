export type BackendButton = {
  label: string;
  action: string;
  type: string;
  payload?: Record<string, string>;
};

export type BackendTemplate = {
  id: string;
  name: string;
  trigger: string;
  triggerConditions: string[];
  intent: string;
  message: string;
  buttons: BackendButton[];
  fallbackLanguage: string;
};

export type BackendConversationType = {
  active: boolean;
  custom: boolean;
  triggerConditions?: FlowTriggerCondition | null;
  intent?: string | null;
  message?: string;
  buttons?: BackendButton[];
  fallbackLanguage?: string;
  automation?: Record<string, unknown>;
  displayName?: string;
};

export type BackendGeneralSetup = {
  tone: string;
  languages: string[];
  voiceToTextResponse?: boolean;
  [field: string]: unknown;
};

export type BackendConversationMemory = {
  rememberOnboardingProgress: boolean;
  rememberPreferredLanguage: boolean;
  rememberPreviousInteractions: boolean;
  rememberUnfinishedActions: boolean;
};

export type BackendProactiveAssistance = {
  suggestNextActions: boolean;
  recommendOnboardingSteps: boolean;
  remindInactiveUsers: boolean;
  recommendWalletFunding: boolean;
};

export type BackendEscalationIntelligence = {
  detectFrustration: boolean;
  detectRepeatedConfusion: boolean;
  escalateUnresolvedIssues: boolean;
  escalateFinancialDisputes: boolean;
};

export type BackendAiBehaviour = {
  conversationMemory: BackendConversationMemory;
  memoryRetentionPeriod: { duration: number; unit: string };
  proactiveAssistance: BackendProactiveAssistance;
  escalationIntelligence: BackendEscalationIntelligence;
  responseStyle: string;
  voiceType?: string;
};

export type BackendGuardrails = {
  restrictedTopics: string[];
  escalationConditions: string[];
  requireApprovalFor: string[];
  responseRestrictions: string[];
  behaviorDetection: string[];
};

export type BackendSettings = {
  schemaVersion?: number;
  general: {
    setup: BackendGeneralSetup;
    aiBehaviour: BackendAiBehaviour;
    guardrails: BackendGuardrails;
    knowledgeBase: { items: unknown[] };
  };
  conversations: Record<string, BackendConversationType>;
};

export type BackendChannel = {
  webhookId: string;
  channel: string;
  externalId?: string;
  status: "CONNECTED" | "DISCONNECTED" | string;
};

export type BackendChannelConfigEntry = {
  key: string;
  displayName: string;
  value: string;
  sensitive: boolean;
  showOnSuccess?: boolean;
  showBeforeConnect?: boolean;
};

export type FlowMessageVariables = {
  key: string;
  description: string;
  example?: string;
};

export type FlowTriggerCondition = {
  kind?: string;
  value?: unknown;
  label?: string;
  conditionType?: string;
  conditionOperator?: string;
  operator?: string;
  operators?:
    | {
        value: string;
        label: string;
        input: string;
        values: unknown;
      }[]
    | [];
  children: FlowTriggerCondition[];
};

export type LogicalOperator = "AND" | "OR";

export type ConditionRowState = {
  id: string;
  conditionType: string | null;
  conditionOperator: string | null;
  value: any;
  errors: {
    conditionType?: string;
    conditionOperator?: string;
    value?: string;
    from?: string;
    to?: string;
    amount?: string;
    unit?: string;
    preset?: string;
  };
};

export type ChannelConfigAction = {
  key: string;
  label: string;
  method: string;
  path: string;
};

export type ChannelAuthorization = {
  attemptId: string;
  authorizationUrl: string;
  expiresAt: string;
};

export type ChannelAuthorizationStatus = {
  status:
    "PENDING" | "PROCESSING" | "CONNECTED" | "FAILED" | "CANCELLED" | "EXPIRED";
  expiresAt: string;
};

export type BackendChannelConfig = {
  actions?: ChannelConfigAction[];
  channel: string;
  entries: BackendChannelConfigEntry[];
  status: string;
  enabled: boolean;
  unavailableReason?: string | null;
  schema: {
    version: number;
    fields: ChannelFormField[];
    variantKey?: string | null;
    defaultVariant?: string | null;
    variants?: { value: string; label: string; fields: ChannelFormField[] }[];
    helpText?: string | null;
  };
};

export type ChannelFormField = {
  key: string;
  label: string;
  type: string;
  required: boolean;
  visible: boolean;
  readOnly: boolean;
  placeholder: string;
  helpText?: string | null;
  inputMode?: "text" | "numeric" | "decimal" | "tel" | "email" | "url" | null;
  pattern?: string | null;
  maxLength?: number | null;
  hasValue: boolean;
  defaultValue?: string | null;
  options: { label: string; value: string }[];
  valueType: "string" | "number" | "boolean";
};
export type ChannelFormValues = Record<string, string | boolean>;
export type ChannelConnectRequest = Record<string, string | number | boolean>;

export type BackendSchemaOption = {
  value: string;
  label: string;
};

export type BackendSchemaField = {
  field: string;
  label: string;
  kind: "MULTI_SELECT" | "SELECT" | "TOGGLE" | "TIME" | string;
  options: BackendSchemaOption[];
  allowsCustom: boolean;
};

export type BackendGuardrailField = BackendSchemaField;

export type BackendSchemaVariable = {
  token: string;
  description: string;
  sample: string;
};

export type BackendConversationSchemaMeta = {
  typeId?: string;
  type?: string;
  id?: string;
  label?: string;
  name?: string;
  displayName?: string;
  description?: string;
  triggers?: BackendSchemaOption[];
  triggerConditions?: FlowTriggerCondition | FlowTriggerCondition[];
  intents?: BackendSchemaOption[];
  templateTypes?: BackendSchemaOption[];
  merchantDispatch?: boolean;
  quickReplyActions?: BackendSchemaOption[];
  maxLength?: number;
  suffix?: string;
  variables?: BackendSchemaVariable[];
  automation?: BackendSchemaField[];
};

export type BackendSettingsSchema = {
  schemaVersion?: number;
  messageWordLimit?: number;
  setupFields?: BackendSchemaField[];
  aiBehaviourFields?: BackendSchemaField[];
  tones: BackendSchemaOption[];
  responseStyles: BackendSchemaOption[];
  retentionUnits: BackendSchemaOption[];
  languages: BackendSchemaOption[];
  guardrails: BackendGuardrailField[];
  buttonActions: BackendButtonAction[];
  conditions?: FlowTriggerCondition[];
  buttonTypes: BackendSchemaOption[];
  commonVariables: BackendSchemaVariable[];
  conversations: BackendConversationSchemaMeta[];
};

export type BackendButtonAction = BackendSchemaOption & {
  type?: string;
  payload?: string;
  payloadFields?: {
    key: string;
    required: boolean;
    type: string;
    description?: string;
  }[];
};

export interface FlowConversationMessage {
  id: string;
  sender: "USER" | "KAIRO" | "ADMIN";
  text: string;
  createdAt: string;
  interaction?: { type: string; flow: string };
}

export interface FlowConversation {
  id: string;
  user: {
    id: string;
    displayName?: string | null;
    channel: string;
    channelUserId: string;
    username?: string | null;
    linkedWhatsAppNumber?: string | null;
    accountId?: string | null;
  };
  messages: FlowConversationMessage[];
  lastMessageAt: string;
}

export interface FlowConversationsQuery {
  channel?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page: number;
  limit: number;
  messageLimit?: number;
  agent?: "all" | "flow";
}

export interface FlowConversationsResponse extends FlowConversationsQuery {
  items: FlowConversation[];
  totalCount: number;
  totalPages: number;
}

export type BackendBankingBackendRequest = {
  kind: "ORANGE" | "CUSTOM";
  url: string;
  headers?: Record<string, string>;
};

export type BackendBankingBackendState =
  { configured: true; kind: string } | { configured: false; kind: null };

export type BackendBankingBackendResponse = BackendBankingBackendState & {
  status: "saved";
};

export interface ConversationControl {
  suspended?: boolean;
  suspensionReason?: string | null;
  canManageSuspension?: boolean;
  mode: "AGENT" | "HUMAN";
  takeoverId?: string | null;
  expiresAt?: string | null;
  ownedByMe: boolean;
  canSend: boolean;
  messagingWindowOpen: boolean;
  takeoverSupported?: boolean;
}
export interface AdminMessageRequest {
  requestId: string;
  takeoverId: string;
  text: string;
}
export interface AdminMessageResult {
  requestId: string;
  status: "SENT" | "UNKNOWN";
  messageId?: string | null;
}

/** Partial settings objects merge on the backend; arrays replace the saved selection. */
export type SettingsUpdate<T> = {
  [K in keyof T]?: T[K] extends readonly unknown[]
    ? T[K]
    : T[K] extends object
      ? SettingsUpdate<T[K]>
      : T[K];
};

export interface FlowKnowledgeItem {
  id: string;
  name: string;
  type: "NOTE" | "FILE";
  content: string;
  mimeType?: string;
  dateAdded: string;
}

export interface FlowKnowledgeBase {
  items: FlowKnowledgeItem[];
}

export interface FlowKnowledgeNote {
  title: string;
  content: string;
}

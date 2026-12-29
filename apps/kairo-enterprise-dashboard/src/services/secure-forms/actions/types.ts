import type { SecureFormOrigin } from "../origin";

export type ActionFormType =
  "transfer_pin" | "business_setup" | "dashboard_login";
export type ActionFormSession = {
  type: ActionFormType;
  stage:
    | "PIN_AUTHORIZATION"
    | import("./businessSetup").BusinessSetupStep
    | "PROCESSING"
    | "DONE"
    | "PASSWORD_SETUP"
    | "PASSCODE_SETUP"
    | "UNCERTAIN"
    | "UNAVAILABLE";
  expiresAt: string;
  credentialType?: "PASSWORD" | "PASSCODE";
  instructions?: string;
  message?: string;
  loginUrl?: string;
  origin?: SecureFormOrigin;
  data: {
    setup_version?: string;
    summary?: string;
    documentTypes?: string[];
    coverUrl?: string;
    coverLabel?: string;
    hasCover?: boolean;
    values?: import("./businessSetup").BusinessSetupFields;
    authorization_heading?: string;
    authorization_detail?: string;
    show_authorization_detail?: boolean;
    error_message?: string;
    show_error?: boolean;
  };
};

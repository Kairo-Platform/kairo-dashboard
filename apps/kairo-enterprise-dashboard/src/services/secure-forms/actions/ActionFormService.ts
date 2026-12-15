import { createSecureFormService } from "..";
import type { ActionFormSession, ActionFormType } from "./types";

export const actionFormService = (type: ActionFormType) =>
  createSecureFormService<ActionFormSession>(type);

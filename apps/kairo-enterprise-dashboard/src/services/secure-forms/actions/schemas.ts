import { z } from "zod";

export const transferPinSchema = z.object({
  action: z.literal("submit"),
  screen: z.literal("PIN_AUTHORIZATION"),
  data: z.object({
    pin: z.string().regex(/^[0-9]{4}$/, "Enter your four-digit PIN."),
  }),
});
const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(1024)
  .regex(/[a-z]/, "Include a lowercase letter.")
  .regex(/[A-Z]/, "Include an uppercase letter.")
  .regex(/[0-9]/, "Include a digit.")
  .regex(/[@$!%*?&]/, "Include one of @$!%*?&.");
const passcode = z.string().regex(/^[0-9]{6}$/, "Enter a six-digit passcode.");
export const dashboardLoginSchema = z
  .discriminatedUnion("screen", [
    z
      .object({
        action: z.literal("submit"),
        screen: z.literal("PASSWORD_SETUP"),
        data: z
          .object({ password, confirmation: z.string().max(1024) })
          .strict(),
      })
      .strict(),
    z
      .object({
        action: z.literal("submit"),
        screen: z.literal("PASSCODE_SETUP"),
        data: z.object({ passcode, confirmation: z.string().max(6) }).strict(),
      })
      .strict(),
  ])
  .superRefine((value, context) => {
    const credential =
      value.screen === "PASSWORD_SETUP"
        ? value.data.password
        : value.data.passcode;
    if (credential !== value.data.confirmation)
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["data", "confirmation"],
        message: "The two entries don’t match. Please enter them again.",
      });
  });

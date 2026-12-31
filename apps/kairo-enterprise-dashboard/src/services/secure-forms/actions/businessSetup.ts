import { z } from "zod";

export const businessSetupSteps = [
  "BUSINESS_INFO",
  "BUSINESS_CAC",
  "BUSINESS_CATEGORIES",
  "BUSINESS_ENGAGEMENT",
  "BUSINESS_MESSAGES",
  "BUSINESS_BRIEFINGS",
  "BUSINESS_REPORTS",
  "BUSINESS_REVIEW",
] as const;
export type BusinessSetupStep = (typeof businessSetupSteps)[number];
export type BusinessSetupFields = Record<string, string | string[]>;

export const businessCoverSchema = z.object({
  size: z
    .number()
    .int()
    .min(1, "Choose an image.")
    .max(5 * 1024 * 1024, "Choose an image up to 5 MB."),
  type: z.enum(["image/jpeg", "image/png"], {
    message: "Choose a JPEG or PNG image.",
  }),
});

export const registrationOptions = [
  { value: "NONE", label: "Skip registration" },
  { value: "BUSINESS_NAME", label: "Business name" },
  { value: "LIMITED_LIABILITY_COMPANY", label: "Limited liability company" },
  { value: "INCORPORATED_TRUSTEES", label: "Incorporated trustees" },
  { value: "LIMITED_PARTNERSHIP", label: "Limited partnership" },
  {
    value: "LIMITED_LIABILITY_PARTNERSHIP",
    label: "Limited liability partnership",
  },
];

export const documentOptions = [
  { value: "CAC_STATUS_REPORT", label: "CAC status report" },
  { value: "PROOF_OF_ADDRESS", label: "Proof of address" },
  { value: "CAC_CERTIFICATE", label: "CAC certificate" },
  {
    value: "CERTIFICATE_OF_INCORPORATION",
    label: "Certificate of incorporation",
  },
  { value: "MEMART", label: "Memorandum and articles" },
];

export const documentChunkSize = 4 * 1024 * 1024;
export const documentTypeSchema = z
  .string()
  .refine((type) => documentOptions.some(({ value }) => value === type));
export const businessDocumentSchema = z.object({
  size: z
    .number()
    .int()
    .min(1, "Choose a document.")
    .max(10 * 1024 * 1024, "Choose a document up to 10 MB."),
  type: z.enum(["application/pdf", "image/jpeg", "image/png"], {
    message: "Choose a PDF, JPEG or PNG.",
  }),
});

export const businessCategoryOptions = [
  {
    value: "PHYSICAL_PRODUCT",
    label: "Physical products",
    description: "Clothing, food, electronics and tangible goods",
  },
  {
    value: "DIGITAL_PRODUCT",
    label: "Digital products",
    description: "E-books, courses, templates and downloadable files",
  },
  {
    value: "SERVICE",
    label: "Services",
    description: "Consultations, bookings, appointments and other services",
  },
];
export const engagementOptions = [
  { value: "OFF", label: "Not now" },
  { value: "ONCE_WEEKLY", label: "Once a week" },
  { value: "TWICE_WEEKLY", label: "Twice a week" },
  { value: "ONCE_MONTHLY", label: "Once a month" },
  { value: "TWICE_MONTHLY", label: "Twice a month" },
];
export const messageTypeOptions = [
  { value: "CHECK_IN", label: "Check-ins" },
  { value: "NEW_ARRIVAL", label: "New arrivals" },
  { value: "BIRTHDAY", label: "Birthdays" },
  { value: "STORE_ADVERT", label: "Store adverts" },
  { value: "SPECIAL_OFFER", label: "Special offers" },
];
export const briefingOptions = [
  { value: "MORNING", label: "Morning" },
  { value: "DAYTIME", label: "Daytime" },
  { value: "EVENING", label: "Evening" },
];
export const reportOptions = [
  { value: "BEGINNING", label: "Beginning of the month" },
  { value: "MIDDLE", label: "Middle of the month" },
  { value: "END", label: "End of the month" },
];

const text = (max: number) =>
  z.string().trim().min(1, "Complete all required fields.").max(max);
const choices = (values: string[], required = false) =>
  z
    .array(z.string())
    .max(values.length)
    .refine(
      (items) =>
        new Set(items).size === items.length &&
        items.every((item) => values.includes(item)),
      "Choose valid options.",
    )
    .refine(
      (items) => !required || items.length > 0,
      "Choose at least one option.",
    );
const step = <T extends z.ZodRawShape>(screen: BusinessSetupStep, data: T) =>
  z
    .object({
      action: z.literal("submit"),
      screen: z.literal(screen),
      data: z.object({ ...data, setup_version: z.literal("2") }).strict(),
    })
    .strict();
const newSetupSchema = z.union([
  step("BUSINESS_INFO", {
    businessName: text(120).min(2, "Enter your business name."),
    businessType: text(120),
    description: text(2000),
    email: z.string().trim().email("Enter a valid business email.").max(255),
    address: text(500),
    companyType: z
      .string()
      .refine((type) => registrationOptions.some(({ value }) => value === type))
      .optional(),
    serviceArea: z.string().trim().max(500).optional(),
  }),
  step("BUSINESS_CAC", { rcNumber: text(120) }),
  step("BUSINESS_CATEGORIES", {
    categories: choices(
      businessCategoryOptions.map((option) => option.value),
      true,
    ),
  }),
  step("BUSINESS_ENGAGEMENT", {
    engagementFrequency: z.enum([
      "OFF",
      "ONCE_WEEKLY",
      "TWICE_WEEKLY",
      "ONCE_MONTHLY",
      "TWICE_MONTHLY",
    ]),
  }),
  step("BUSINESS_MESSAGES", {
    messageTypes: choices(
      messageTypeOptions.map((option) => option.value),
      true,
    ),
  }),
  step("BUSINESS_BRIEFINGS", {
    briefingSlots: choices(briefingOptions.map((option) => option.value)),
  }),
  step("BUSINESS_REPORTS", {
    monthlyReportTiming: choices(reportOptions.map((option) => option.value)),
  }),
  step("BUSINESS_REVIEW", { decision: z.enum(["CONFIRM", "EDIT"]) }),
]);
const legacySetupSchema = z
  .object({
    action: z.literal("submit"),
    screen: z.literal("BUSINESS_INFO"),
    data: z
      .object({
        businessName: text(255).min(2),
        businessType: text(255),
        email: z.string().trim().email().max(255),
        address: text(500),
        tagline: z.string().trim().max(255).optional(),
        rcNumber: z.string().trim().max(255).optional(),
      })
      .strict(),
  })
  .strict();
export const businessSetupSchema = z.union([newSetupSchema, legacySetupSchema]);

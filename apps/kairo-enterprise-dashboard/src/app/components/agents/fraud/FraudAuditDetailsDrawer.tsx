"use client";

import { DATE_TIME_FORMAT, formatDate } from "@kairo/lib/utils";
import { Drawer, DrawerSize } from "@kairo/ui";
import { FraudDetailsContent, FraudDetailFields } from "./FraudDetails";
import { fraudLabel, type AuditRecord } from "@/services/Fraud";

const label = (key: string) =>
  fraudLabel(key.replace(/([a-z0-9])([A-Z])/g, "$1_$2"));

function detailFields(value: unknown, path = ""): [string, string][] {
  if (Array.isArray(value)) {
    return value.length
      ? value.flatMap((item, index) =>
          detailFields(item, `${path} (${index + 1})`),
        )
      : [[path || "Details", "None"]];
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value);
    return entries.length
      ? entries.flatMap(([key, item]) =>
          detailFields(item, [path, label(key)].filter(Boolean).join(" / ")),
        )
      : [[path || "Details", "None"]];
  }
  const text =
    value == null || value === ""
      ? "Not provided"
      : typeof value === "boolean"
        ? value
          ? "Yes"
          : "No"
        : String(value);
  return [
    [
      path || "Note",
      text === "WHATSAPP"
        ? "WhatsApp"
        : /(?:Mode|Channel|Status|Action|Severity|Direction)$/.test(path)
          ? fraudLabel(text)
          : text,
    ],
  ];
}

function parseDetails(details: string): [string, string][] {
  if (!details.trim()) return [["Details", "No additional details"]];
  try {
    return detailFields(JSON.parse(details));
  } catch {
    if (/^\w+=/.test(details)) {
      return details.split(";").map((part) => {
        const separator = part.indexOf("=");
        return separator < 0
          ? ["Note", part.trim()]
          : [
              label(part.slice(0, separator).trim()),
              part.slice(separator + 1).trim(),
            ];
      });
    }
    return [["Note", details]];
  }
}

export function FraudAuditDetailsDrawer({
  record,
  onClose,
}: {
  record: AuditRecord;
  onClose: () => void;
}) {
  return (
    <Drawer
      title="Audit log details"
      subtitle="Review this action and the recorded changes."
      size={DrawerSize.MEDIUM}
      onClose={onClose}
    >
      <FraudDetailsContent>
        <section>
          <h3>Summary</h3>
          <FraudDetailFields
            fields={[
              ["Action", fraudLabel(record.action)],
              [
                "Actor",
                record.actorName ||
                  (record.actorId
                    ? "Unknown administrator"
                    : "Automatic policy"),
              ],
              ["Target", record.targetName || "Unavailable"],
              [
                "Date",
                String(formatDate(record.createdAt, DATE_TIME_FORMAT) ?? ""),
              ],
            ]}
          />
        </section>
        <section>
          <h3>Details</h3>
          <FraudDetailFields fields={parseDetails(record.details)} />
        </section>
      </FraudDetailsContent>
    </Drawer>
  );
}

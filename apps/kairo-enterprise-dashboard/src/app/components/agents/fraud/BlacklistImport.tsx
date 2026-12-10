"use client";

import { useState, useRef } from "react";
import { Button, ButtonClass, Modal, Table } from "@kairo/ui";
import { FileInput } from "@kairo/ui/inputs";
import { showErrorNotification, showSuccessNotification } from "@kairo/utils";
import { unwrapApiData } from "@/lib/utils/apiResponse";
import { getOrgId } from "@/lib/auth/client";
import { parseApiError } from "@/lib/utils/parseApiError";
import { fraudMutationOrganization } from "@/app/store/fraud";
import { fraud, type BulkResult, type BlacklistInput } from "@/services/Fraud";
import { FraudContainer } from "./styles";

export function BlacklistImport({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const expectedOrg = useRef(getOrgId()).current;
  const [csv, setCsv] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [preview, setPreview] = useState<BulkResult | null>(null);
  const [busy, setBusy] = useState(false);
  const fileSequence = useRef(0);
  const [previewPage, setPreviewPage] = useState(1);

  const run = async (validateOnly: boolean) => {
    setBusy(true);
    try {
      const result = unwrapApiData<BulkResult>(
        await fraud.importCsv(
          await fraudMutationOrganization(expectedOrg),
          csv,
          validateOnly,
        ),
      );
      setPreview(result.valid ? result : null);
      setPreviewPage(1);
      if (!result.valid) {
        const errors = Object.entries(result.errors);
        const details = errors
          .slice(0, 5)
          .map(([row, reason]) => `Row ${row}: ${reason}`)
          .join("\n");
        const remaining =
          errors.length > 5
            ? `\nAnd ${errors.length - 5} more invalid rows.`
            : "";
        showErrorNotification({
          message: `${details || "The CSV contains invalid entries."}${remaining}\nCorrect the CSV and validate it again.`,
        });
        return;
      }
      if (!validateOnly && result.valid) {
        showSuccessNotification({
          message: `${result.records.length} blacklist entries added.`,
        });
        onSaved();
        onClose();
      }
    } catch (e) {
      showErrorNotification({
        message: parseApiError(e, "Unable to import accounts."),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Import blacklisted accounts"
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <FraudContainer>
        <p>
          Upload a CSV with bankCode, bankName, accountNumber, direction, action
          and reason columns. Optional: accountName, customerReason, evidence,
          startsAt and expiresAt. Preserve leading zeros. Maximum 500 rows and 1
          MB.
        </p>
        <fieldset disabled={busy}>
          <FileInput
            label="Accounts CSV"
            accept=".csv,text/csv"
            files={files}
            onChange={async (e) => {
              if (busy) return;
              const request = ++fileSequence.current;
              const selected = e.target.files;
              const file = selected?.[0];
              setFiles(selected);
              setPreview(null);
              setCsv("");
              if (!file) return;
              if (file.size > 1000000) {
                showErrorNotification({
                  message: "CSV must be smaller than 1 MB.",
                });
                return;
              }
              const content = await file.text();
              if (request === fileSequence.current) setCsv(content);
            }}
          />
        </fieldset>
        <Button
          classes={[ButtonClass.OUTLINED]}
          disabled={!csv || busy}
          loading={busy}
          onClick={() => void run(true)}
        >
          Validate and preview
        </Button>
        {preview && (
          <>
            <p>
              {preview.preview.length} accounts ready. Review before importing.
            </p>
            <Table
              showPagination={false}
              rows={preview.preview.slice(
                (previewPage - 1) * 20,
                previewPage * 20,
              )}
              headers={[
                { title: "Bank", render: (r: BlacklistInput) => r.bankName },
                {
                  title: "Account",
                  render: (r: BlacklistInput) => r.accountNumber,
                },
                {
                  title: "Direction",
                  render: (r: BlacklistInput) => r.direction,
                },
                { title: "Action", render: (r: BlacklistInput) => r.action },
              ]}
            />
            {preview.preview.length > 20 && (
              <div>
                <Button
                  disabled={previewPage === 1 || busy}
                  onClick={() => setPreviewPage((v) => v - 1)}
                >
                  Previous
                </Button>
                <span>
                  {" "}
                  Page {previewPage} of{" "}
                  {Math.ceil(preview.preview.length / 20)}{" "}
                </span>
                <Button
                  disabled={previewPage * 20 >= preview.preview.length || busy}
                  onClick={() => setPreviewPage((v) => v + 1)}
                >
                  Next
                </Button>
              </div>
            )}
            <Button
              disabled={!preview.valid || busy}
              loading={busy}
              onClick={() => void run(false)}
            >
              Import {preview.preview.length} accounts
            </Button>
          </>
        )}
      </FraudContainer>
    </Modal>
  );
}

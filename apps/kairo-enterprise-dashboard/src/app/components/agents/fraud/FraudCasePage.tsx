"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useEntity } from "simpler-state";
import Link from "next/link";
import {
  Button,
  ButtonClass,
  ConfirmationModal,
  Flex,
  Loading,
} from "@kairo/ui";
import { FormInput, FormTextarea, SelectInput } from "@kairo/ui/inputs";
import { showErrorNotification, showSuccessNotification } from "@kairo/utils";
import { DashboardLayout } from "@/app/components/dashboard";
import {
  fetchFraud,
  fraudMutationOrganization,
  fraudStore,
} from "@/app/store/fraud";
import { getOrgId } from "@/lib/auth/client";
import { parseApiError } from "@/lib/utils/parseApiError";
import {
  fraud,
  fraudLabel,
  type FraudCaseDetails,
  type FraudSchema,
} from "@/services/Fraud";
import { FraudContainer } from "./styles";
import { FraudAuditTable, FraudTransactionsTable } from "./FraudTables";

export function FraudCasePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const state = useEntity(fraudStore);
  const reload = () => void fetchFraud("cases", {}, id);
  useEffect(() => {
    void fetchFraud("cases", {}, id);
  }, [id]);
  return (
    <DashboardLayout
      pageTitle="Fraud investigation"
      breadcrumbs={[
        {
          title: "Fraud",
          onClick: () => router.push("/agents/fraud?tab=cases"),
        },
        { title: "Case details" },
      ]}
    >
      <FraudContainer>
        {state.error ? null : state.fetching ||
          state.orgId !== getOrgId() ||
          state.details?.case.id !== id ||
          !state.schema ? (
          <Loading>Loading investigation...</Loading>
        ) : (
          <CaseContent
            key={`${id}:${state.details.case.version}:${state.details.suspended}`}
            data={state.details}
            catalog={state.schema}
            reload={reload}
          />
        )}
      </FraudContainer>
    </DashboardLayout>
  );
}

function CaseContent({
  data,
  catalog,
  reload,
}: {
  data: FraudCaseDetails;
  catalog: FraudSchema;
  reload: () => void;
}) {
  const expectedOrg = useRef(getOrgId()).current;
  const [status, setStatus] = useState(data.case.status);
  const [assignee, setAssignee] = useState(data.case.assignedTo ?? "");
  const [reason, setReason] = useState("");
  const [customerReason, setCustomerReason] = useState(
    "Please contact support for help with this restriction.",
  );
  const [saving, setSaving] = useState(false);
  const [restrict, setRestrict] = useState(false);

  const save = async (restriction: boolean) => {
    if (!reason.trim() || reason.length > (restriction ? 900 : 2000)) {
      showErrorNotification({
        message: "Enter a reason within the allowed length.",
      });
      return;
    }
    setSaving(true);
    try {
      const org = await fraudMutationOrganization(expectedOrg);
      if (restriction)
        await fraud.restrict(org, data.case.id, {
          action: data.suspended ? "UNSUSPEND" : "SUSPEND",
          reason,
          customerReason,
        });
      else
        await fraud.updateCase(org, data.case.id, {
          status,
          reason,
          version: data.case.version,
          assignedTo: assignee.trim() || null,
        });
      showSuccessNotification({ message: "Investigation updated." });
      setRestrict(false);
      reload();
    } catch (e) {
      showErrorNotification({
        message: parseApiError(e, "Unable to update investigation."),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fraud-card">
        <h3>{fraudLabel(data.case.ruleId)}</h3>
        <p>{data.case.reason}</p>
        <p>
          Status: {fraudLabel(data.case.status)} · Action:{" "}
          {fraudLabel(data.case.action)} · Policy version:{" "}
          {data.case.policyVersion}
        </p>
        <p>Kairo access: {data.suspended ? "Suspended" : "Not suspended"}</p>
        <Link href={`/agents/flow/conversations/${data.case.accountId}`}>
          Open customer conversation
        </Link>
      </div>
      <h3>Related accounts</h3>
      <Flex gap="1rem" direction="column">
        {data.case.relatedAccounts.map((id) => (
          <Link key={id} href={`/agents/flow/conversations/${id}`}>
            {id}
          </Link>
        ))}
      </Flex>
      <h3>Onboarding context</h3>
      <p className="fraud-muted">
        Supporting context only. Display names, greetings and referral absence
        do not establish fraud.
      </p>
      <dl>
        {Object.entries(data.onboarding).map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value || "Not available"}</dd>
          </div>
        ))}
      </dl>
      <h3>Transaction evidence</h3>
      <div className="fraud-table">
        <FraudTransactionsTable
          paginated={false}
          data={{
            items: data.transactions,
            totalCount: data.transactions.length,
            page: 1,
            limit: 200,
          }}
        />
      </div>
      {catalog.canManage && (
        <div className="fraud-stack">
          <h3>Review decision</h3>
          <div className="fraud-fields">
            <SelectInput
              label="Case status"
              value={status}
              options={catalog.caseStatuses.map((v) => ({
                value: v,
                label: fraudLabel(v),
              }))}
              onChange={(v: string) => setStatus(v)}
            />
            <FormInput
              aria-label="Assigned reviewer ID (optional)"
              label="Assigned reviewer ID (optional)"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
            />
          </div>
          <FormTextarea
            aria-label="Internal reason / investigation note"
            label="Internal reason / investigation note"
            required
            rows={4}
            maxLength={2000}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <p className="fraud-muted">
            Resolving a case releases its review hold, but does not remove a
            blacklist entry or unsuspend the account. A new transfer still
            requires customer authorization.
          </p>
          <Flex gap="1rem">
            <Button
              loading={saving}
              disabled={saving}
              onClick={() => void save(false)}
            >
              Save review
            </Button>
            <Button
              classes={[
                data.suspended ? ButtonClass.OUTLINED : ButtonClass.SOLID_RED,
              ]}
              disabled={saving}
              onClick={() => setRestrict(true)}
            >
              {data.suspended ? "Unsuspend user" : "Suspend user"}
            </Button>
          </Flex>
        </div>
      )}
      <h3>Case history</h3>
      <FraudAuditTable
        paginated={false}
        data={{
          items: data.audit,
          page: 1,
          limit: 200,
          totalCount: data.audit.length,
        }}
      />
      {restrict && (
        <ConfirmationModal
          title={data.suspended ? "Unsuspend user" : "Suspend user"}
          cancelButtonText="Cancel"
          confirmButtonText={data.suspended ? "Unsuspend" : "Suspend"}
          confirmButtonClasses={[
            data.suspended ? ButtonClass.SOLID : ButtonClass.SOLID_RED,
          ]}
          closeOnConfirm={false}
          confirming={saving}
          onClose={() => {
            if (!saving) setRestrict(false);
          }}
          onConfirm={() => void save(true)}
        >
          <div className="fraud-stack">
            <FormTextarea
              aria-label="Internal reason"
              label="Internal reason"
              required
              maxLength={900}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            {!data.suspended && (
              <FormTextarea
                aria-label="Customer-facing reason"
                label="Customer-facing reason"
                maxLength={900}
                value={customerReason}
                onChange={(e) => setCustomerReason(e.target.value)}
              />
            )}
          </div>
        </ConfirmationModal>
      )}
    </>
  );
}

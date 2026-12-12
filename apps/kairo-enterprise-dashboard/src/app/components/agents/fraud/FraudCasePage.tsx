"use client";

import { type ChangeEvent, useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useEntity } from "simpler-state";
import Link from "next/link";
import { Icon } from "@iconify/react";
import styled from "styled-components";
import {
  Button,
  ButtonClass,
  ConfirmationModal,
  Flex,
  Loading,
  EmptyState,
  Tabs,
  Tag,
  TagType,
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
  const reload = () => void fetchFraud("cases", {}, id, { force: true });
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
          !state.details ||
          state.details.case.id !== id ||
          !state.schema ? (
          <Flex justify="center" align="center" style={{ minHeight: "14rem" }}>
            <Loading>Loading investigation...</Loading>
          </Flex>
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
  const [tab, setTab] = useState("evidence");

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
      <Flex justify="space-between" align="center" wrap="wrap">
        <div>
          <h2>{fraudLabel(data.case.ruleId)}</h2>
          <p className="fraud-muted">Case {data.case.id}</p>
        </div>
        {catalog.canManage && (
          <div>
            <Button
              style={{ minWidth: "5rem" }}
              classes={[
                data.suspended ? ButtonClass.OUTLINED : ButtonClass.SOLID_RED,
              ]}
              disabled={saving}
              onClick={() => setRestrict(true)}
            >
              {data.suspended ? "Unsuspend user" : "Suspend user"}
            </Button>
          </div>
        )}
      </Flex>
      <CaseLayout>
        <main>
          <Tabs
            tabsWrapperClassName="fraud-navigation-tabs"
            activeTabIndex={["evidence", "review", "history"].indexOf(tab)}
            onActiveTabChange={(index) =>
              setTab(["evidence", "review", "history"][index]!)
            }
            tabs={[
              { title: "Transaction evidence" },
              { title: "Review decision" },
              { title: "Case history" },
            ]}
          />
          <div className="case-panel">
            {tab === "evidence" && (
              <>
                <p>{data.case.reason}</p>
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
              </>
            )}
            {tab === "review" && catalog.canManage && (
              <div className="fraud-stack">
                <h3>Review decision</h3>
                <div className="fraud-fields">
                  <SelectInput
                    label="Case status"
                    placeholder="Select the investigation status"
                    value={status}
                    options={catalog.caseStatuses.map((v) => ({
                      value: v,
                      label: fraudLabel(v),
                    }))}
                    onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                      setStatus(event.target.value)
                    }
                  />
                  <FormInput
                    aria-label="Assigned reviewer ID (optional)"
                    label="Assigned reviewer ID (optional)"
                    placeholder="Enter the reviewer’s user ID"
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                  />
                </div>
                <FormTextarea
                  aria-label="Internal reason / investigation note"
                  label="Internal reason / investigation note"
                  placeholder="Summarize your findings and the reason for this decision"
                  required
                  rows={4}
                  maxLength={2000}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
                <p className="fraud-muted">
                  Resolving a case releases its review hold, but does not remove
                  a blacklist entry or unsuspend the account. A new transfer
                  still requires customer authorization.
                </p>
                <Flex
                  className="fraud-modal-actions"
                  gap="1rem"
                  justify="flex-end"
                >
                  <Button
                    style={{ minWidth: "5rem" }}
                    classes={[ButtonClass.SOLID]}
                    loading={saving}
                    disabled={saving}
                    onClick={() => void save(false)}
                  >
                    Save review
                  </Button>
                </Flex>
              </div>
            )}
            {tab === "review" && !catalog.canManage && (
              <EmptyState
                title="Review access required"
                message="Only administrators can update investigations."
                icon={<Icon icon="solar:shield-keyhole-outline" width={48} />}
              />
            )}
            {tab === "history" && (
              <FraudAuditTable
                paginated={false}
                data={{
                  items: data.audit,
                  page: 1,
                  limit: 200,
                  totalCount: data.audit.length,
                }}
              />
            )}
          </div>
        </main>
        <aside className="case-sidebar">
          <section>
            <h3>Case details</h3>
            <dl>
              <div>
                <dt>Status</dt>
                <dd>
                  <Tag
                    type={
                      data.case.status === "OPEN"
                        ? TagType.YELLOW
                        : TagType.BLUE
                    }
                  >
                    {fraudLabel(data.case.status)}
                  </Tag>
                </dd>
              </div>
              <div>
                <dt>Severity</dt>
                <dd>
                  <Tag
                    type={
                      data.case.severity === "HIGH"
                        ? TagType.RED
                        : TagType.YELLOW
                    }
                  >
                    {fraudLabel(data.case.severity)}
                  </Tag>
                </dd>
              </div>
              <div>
                <dt>Action</dt>
                <dd>{fraudLabel(data.case.action)}</dd>
              </div>
              <div>
                <dt>Kairo access</dt>
                <dd>
                  <Tag type={data.suspended ? TagType.RED : TagType.GREEN}>
                    {data.suspended ? "Suspended" : "Active"}
                  </Tag>
                </dd>
              </div>
              <div>
                <dt>Policy version</dt>
                <dd>{data.case.policyVersion}</dd>
              </div>
            </dl>
            <Link href={`/agents/flow/conversations/${data.case.accountId}`}>
              Open customer conversation
            </Link>
          </section>
          <section>
            <h3>Onboarding context</h3>
            <p className="fraud-muted">
              Supporting context only; these details do not establish fraud.
            </p>
            <dl>
              {Object.entries(data.onboarding).map(([key, value]) => (
                <div key={key}>
                  <dt>{fraudLabel(key.replace(/([a-z])([A-Z])/g, "$1 $2"))}</dt>
                  <dd>{value || "Not available"}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h3>Related accounts</h3>
            {data.case.relatedAccounts.length ? (
              <Flex direction="column" gap="0.75rem">
                {data.case.relatedAccounts.map((id) => (
                  <Link key={id} href={`/agents/flow/conversations/${id}`}>
                    {data.case.relatedAccountNames?.[id] || "Customer"}
                  </Link>
                ))}
              </Flex>
            ) : (
              <EmptyState
                title="No related accounts"
                message="Linked accounts will appear here."
              />
            )}
          </section>
        </aside>
      </CaseLayout>
      {restrict && (
        <ConfirmationModal
          title={data.suspended ? "Unsuspend user" : "Suspend user"}
          subtitle={
            data.suspended
              ? "Restore access to Kairo and record the reason for this decision."
              : "Restrict access to Kairo. The customer receives the suspension notice when they next message."
          }
          actionsAlign="flex-end"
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
          <FraudContainer style={{ marginTop: 0 }}>
            <FormTextarea
              aria-label="Internal reason"
              label="Internal reason"
              placeholder="Explain the reason for suspending or restoring access"
              required
              maxLength={900}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            {!data.suspended && (
              <FormTextarea
                aria-label="Customer-facing reason"
                label="Customer-facing reason"
                placeholder="Enter the reason the customer should receive"
                maxLength={900}
                value={customerReason}
                onChange={(e) => setCustomerReason(e.target.value)}
              />
            )}
          </FraudContainer>
        </ConfirmationModal>
      )}
    </>
  );
}

const CaseLayout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(18rem, 1fr);
  border: 1px solid ${({ theme }) => theme.colors.gray_02};
  border-radius: 1rem;
  background: ${({ theme }) => theme.colors.ui_07};
  overflow: hidden;
  main {
    min-width: 0;
  }
  .case-panel {
    padding: 1.5rem;
    display: grid;
    gap: 1.5rem;
  }
  .case-sidebar {
    min-width: 0;
    border-left: 1px solid ${({ theme }) => theme.colors.gray_02};
  }
  .case-sidebar section {
    padding: 1.5rem;
    border-bottom: 1px solid ${({ theme }) => theme.colors.gray_02};
    display: grid;
    gap: 1rem;
  }
  h3 {
    font-size: 1rem;
    font-weight: 500;
  }
  dl {
    display: grid;
    gap: 1rem;
    margin: 0;
  }
  dl > div {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
  }
  dt,
  .fraud-muted {
    color: ${({ theme }) => theme.colors.text_02};
    font-size: 0.8125rem;
  }
  dd {
    margin: 0;
    text-align: right;
    font-size: 0.875rem;
  }
  a {
    color: ${({ theme }) => theme.colors.orangeDark};
    overflow-wrap: anywhere;
    font-size: 0.875rem;
  }
  @media (max-width: ${({ theme }) => theme.breakpoint.lg}) {
    grid-template-columns: 1fr;
    .case-sidebar {
      border-left: none;
      border-top: 1px solid ${({ theme }) => theme.colors.gray_02};
    }
  }
`;

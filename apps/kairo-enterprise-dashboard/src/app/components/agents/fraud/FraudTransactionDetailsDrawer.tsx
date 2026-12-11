"use client";

import { DATE_TIME_FORMAT, formatDate } from "@kairo/lib/utils";
import { Drawer, DrawerSize } from "@kairo/ui";
import { fraudLabel, type FraudFact } from "@/services/Fraud";
import { FraudDetailsContent, FraudDetailFields } from "./FraudDetails";

export function FraudTransactionDetailsDrawer({
  transaction,
  onClose,
}: {
  transaction: FraudFact;
  onClose: () => void;
}) {
  const amount = (kobo: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: transaction.currency || "NGN",
    }).format(kobo / 100);

  return (
    <Drawer
      title="Transaction details"
      subtitle="Review the transaction recorded for fraud monitoring."
      size={DrawerSize.MEDIUM}
      onClose={onClose}
    >
      <FraudDetailsContent>
        <section>
          <h3>Summary</h3>
          <FraudDetailFields
            fields={[
              ["Reference", transaction.reference],
              ["Direction", fraudLabel(transaction.kind)],
              ["Account", transaction.accountName || "Customer"],
              ["Amount", amount(transaction.amountKobo)],
              [
                "Date",
                String(
                  formatDate(transaction.occurredAt, DATE_TIME_FORMAT) ?? "",
                ),
              ],
            ]}
          />
        </section>
        <section>
          <h3>Details</h3>
          <FraudDetailFields
            fields={[
              [
                "Channel",
                transaction.channel === "WHATSAPP"
                  ? "WhatsApp"
                  : fraudLabel(transaction.channel),
              ],
              [
                "Counterparty name",
                transaction.counterpartyName || "Not provided",
              ],
              [
                "Counterparty account",
                transaction.counterpartyAccount || "Not provided",
              ],
              [
                "Counterparty bank",
                transaction.counterpartyBankName || "Not provided",
              ],
              ["Bank code", transaction.counterpartyBankCode || "Not provided"],
              [
                "Balance",
                transaction.balanceKobo == null
                  ? "Not provided"
                  : amount(transaction.balanceKobo),
              ],
              ["Currency", transaction.currency],
              [
                "Date source",
                transaction.providerTimestamp
                  ? "Provider"
                  : "Recorded on receipt",
              ],
              ["Account ID", transaction.accountId],
              ["Wallet ID", transaction.walletId],
              ["Event ID", transaction.eventId],
            ]}
          />
        </section>
      </FraudDetailsContent>
    </Drawer>
  );
}

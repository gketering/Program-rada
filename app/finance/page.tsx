import { AppShell } from "@/components/layout/app-shell";
import { PaymentTrackingWorkspace } from "@/components/finance/PaymentTrackingWorkspace";
import { paymentTrackingRepository } from "@/lib/db/repositories/payment-tracking-repository";
import { unstable_noStore as noStore } from "next/cache";

export default async function FinancePage() {
  noStore();
  const snapshot = await paymentTrackingRepository.getSnapshot();

  return (
    <AppShell>
      <PaymentTrackingWorkspace
        initialInvoices={snapshot.invoices}
        initialSummary={snapshot.summary}
        companyInfoById={snapshot.companyInfoById}
      />
    </AppShell>
  );
}

import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/common/PageHeader";
import { AdvanceInvoiceForm } from "@/components/finance/AdvanceInvoiceForm";
import { advanceInvoicesRepository } from "@/lib/db/repositories";

export default async function NewAdvanceInvoicePage() {
  const offers = await advanceInvoicesRepository.listOfferOptions();

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Novi predračun"
          description="Predračun se kreira isključivo iz postojeće ponude."
        />
        <AdvanceInvoiceForm offers={offers} />
      </div>
    </AppShell>
  );
}

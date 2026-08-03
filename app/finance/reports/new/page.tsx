import { AppShell } from "@/components/layout/app-shell";
import { FinalInvoiceForm } from "@/components/finance/FinalInvoiceForm";
import { finalInvoicesRepository } from "@/lib/db/repositories/final-invoices-repository";

export default async function NewFinalInvoicePage() {
  const options = await finalInvoicesRepository.getCreateOptions();

  return (
    <AppShell>
      <FinalInvoiceForm mode="create" options={options} />
    </AppShell>
  );
}

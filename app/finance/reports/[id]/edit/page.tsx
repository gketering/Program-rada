import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { FinalInvoiceForm } from "@/components/finance/FinalInvoiceForm";
import { finalInvoicesRepository } from "@/lib/db/repositories/final-invoices-repository";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditFinalInvoicePage({ params }: PageProps) {
  const { id } = await params;
  const [invoice, options] = await Promise.all([
    finalInvoicesRepository.getById(id),
    finalInvoicesRepository.getCreateOptions(),
  ]);

  if (!invoice) {
    notFound();
  }

  return (
    <AppShell>
      <FinalInvoiceForm mode="edit" options={options} initial={invoice} />
    </AppShell>
  );
}

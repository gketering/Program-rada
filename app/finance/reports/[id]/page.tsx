import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { FinalInvoiceDetails } from "@/components/finance/FinalInvoiceDetails";
import { finalInvoicesRepository } from "@/lib/db/repositories/final-invoices-repository";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function FinalInvoiceDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const invoice = await finalInvoicesRepository.getById(id);

  if (!invoice) {
    notFound();
  }

  return (
    <AppShell>
      <FinalInvoiceDetails invoice={invoice} />
    </AppShell>
  );
}

import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/common/PageHeader";
import { AdvanceInvoicesTable } from "@/components/finance/AdvanceInvoicesTable";
import { advanceInvoicesRepository } from "@/lib/db/repositories";
import type { AdvanceInvoiceStatus } from "@/lib/db/repositories/advance-invoices-repository";
import { unstable_noStore as noStore } from "next/cache";

type PaymentsSearchParams = {
  q?: string;
  status?: "Svi" | AdvanceInvoiceStatus;
  page?: string;
};

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<PaymentsSearchParams>;
}) {
  noStore();
  const params = await searchParams;
  const page = Number(params.page ?? "1");
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;

  const result = await advanceInvoicesRepository.listPaginated({
    search: params.q?.trim() ?? "",
    status: params.status ?? "Svi",
    page: safePage,
    pageSize: 10,
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Predračuni"
          description="Predračuni avansa kreirani iz postojećih ponuda."
          actionLabel="Novi predračun"
          actionHref="/finance/payments/new"
        />
        <AdvanceInvoicesTable result={result} searchParams={params} />
      </div>
    </AppShell>
  );
}

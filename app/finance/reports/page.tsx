import { AppShell } from "@/components/layout/app-shell";
import { FinalInvoicesList } from "@/components/finance/FinalInvoicesList";
import {
  type FinalInvoiceStatus,
  finalInvoicesRepository,
} from "@/lib/db/repositories/final-invoices-repository";

type PageProps = {
  searchParams?: Promise<{
    page?: string;
    search?: string;
    status?: string;
  }>;
};

function normalizeStatus(value?: string): "Svi" | FinalInvoiceStatus {
  if (!value) return "Svi";
  if (
    value === "Nacrt" ||
    value === "Poslata" ||
    value === "Djelimično plaćena" ||
    value === "Plaćena" ||
    value === "Otkazana"
  ) {
    return value;
  }

  return "Svi";
}

export default async function FinanceReportsPage({ searchParams }: PageProps) {
  const params = (await searchParams) ?? {};
  const page = Number.isFinite(Number(params.page)) ? Number(params.page) : 1;
  const search = (params.search ?? "").trim();
  const status = normalizeStatus(params.status);

  const data = await finalInvoicesRepository.listPaginated({
    page: page > 0 ? page : 1,
    pageSize: 10,
    search,
    status,
  });

  return (
    <AppShell>
      <FinalInvoicesList
        invoices={data.invoices}
        total={data.total}
        page={data.page}
        pageSize={data.pageSize}
        totalPages={data.totalPages}
        search={search}
        status={status}
      />
    </AppShell>
  );
}

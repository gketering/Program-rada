import { AppShell } from "@/components/layout/app-shell";
import { ProcurementWorkspace } from "@/components/procurement/ProcurementWorkspace";
import { procurementRepository } from "@/lib/db/repositories/procurement-repository";
import type { ProcurementStatus } from "@/types/procurement";

type SearchParams = {
  q?: string;
  status?: "Svi" | ProcurementStatus;
  page?: string;
};

export default async function ProcurementPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const page = Number(params.page ?? "1");
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const status = params.status === "Nacrt" || params.status === "Poslano" || params.status === "Primljeno" ? params.status : "Svi";
  const [result, productionPlans] = await Promise.all([
    procurementRepository.list({ search: params.q?.trim() ?? "", status, page: safePage, pageSize: 10 }),
    procurementRepository.listProductionPlanOptions(),
  ]);

  return (
    <AppShell>
      <ProcurementWorkspace
        procurements={result.procurements}
        productionPlans={productionPlans}
        filters={{ q: params.q?.trim() ?? "", status }}
        total={result.total}
        page={result.page}
        totalPages={result.totalPages}
      />
    </AppShell>
  );
}

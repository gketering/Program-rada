import { AppShell } from "@/components/layout/app-shell";
import { ProductionDashboard } from "@/components/production/ProductionDashboard";
import { productionRepository } from "@/lib/db/repositories/production-repository";
import type { ProductionStatus } from "@/types/production";

type SearchParams = {
  q?: string;
  status?: "Svi" | ProductionStatus;
  page?: string;
};

export default async function ProductionPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const page = Number(params.page ?? "1");
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const status = params.status === "Planirano" || params.status === "U pripremi" || params.status === "Završeno" ? params.status : "Svi";

  const [result, eventOptions] = await Promise.all([
    productionRepository.list({
      search: params.q?.trim() ?? "",
      status,
      page: safePage,
      pageSize: 10,
    }),
    productionRepository.listEventOptions(),
  ]);

  return (
    <AppShell>
      <ProductionDashboard
        plans={result.plans}
        eventOptions={eventOptions}
        filters={{ q: params.q?.trim() ?? "", status }}
        total={result.total}
        page={result.page}
        totalPages={result.totalPages}
      />
    </AppShell>
  );
}

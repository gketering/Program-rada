import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/common/PageHeader";
import { OffersTable } from "@/components/offers/OffersTable";
import { offersRepository } from "@/lib/db/repositories";
import type { OfferUiStatus } from "@/lib/db/repositories/offers-repository";
import { unstable_noStore as noStore } from "next/cache";

type OffersSearchParams = {
  q?: string;
  status?: "Svi" | OfferUiStatus;
  page?: string;
};

export default async function OffersPage({
  searchParams,
}: {
  searchParams: Promise<OffersSearchParams>;
}) {
  noStore();
  const params = await searchParams;
  const page = Number(params.page ?? "1");
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;

  const result = await offersRepository.listPaginated({
    search: params.q?.trim() ?? "",
    status: params.status ?? "Svi",
    page: safePage,
    pageSize: 10,
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Ponude"
          description="Komercijalni početak svakog ketering angažmana."
          actionLabel="Nova ponuda"
          actionHref="/offers/new"
        />
        <OffersTable result={result} searchParams={params} />
      </div>
    </AppShell>
  );
}

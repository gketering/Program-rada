import { ClientsDirectory } from "@/components/clients/ClientsDirectory";
import { AppShell } from "@/components/layout/app-shell";
import { clientsRepository } from "@/lib/db/repositories";
import { unstable_noStore as noStore } from "next/cache";

type ClientsSearchParams = {
  q?: string;
  page?: string;
  toast?: "deleted" | "created" | "updated";
};

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<ClientsSearchParams>;
}) {
  noStore();
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const page = Number(params.page ?? "1");
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const result = await clientsRepository.listPaginated({
    search: query,
    page: safePage,
    pageSize: 10,
  });

  return (
    <AppShell>
      <ClientsDirectory result={result} search={query} initialToast={params.toast} />
    </AppShell>
  );
}

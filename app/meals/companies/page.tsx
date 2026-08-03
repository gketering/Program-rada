import { AppShell } from "@/components/layout/app-shell";
import { MealCompanyDirectory } from "@/components/meals/companies/MealCompanyDirectory";
import { mealCompaniesRepository } from "@/lib/db/repositories";
import { unstable_noStore as noStore } from "next/cache";

export default async function MealCompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ toast?: "deleted" }>;
}) {
  noStore();
  const params = await searchParams;
  const companies = await mealCompaniesRepository.list();

  return (
    <AppShell>
      <MealCompanyDirectory companies={companies} toast={params.toast} />
    </AppShell>
  );
}

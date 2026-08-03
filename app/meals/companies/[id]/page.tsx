import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { MealCompanyProfile } from "@/components/meals/companies/MealCompanyProfile";
import { mealCompaniesRepository } from "@/lib/db/repositories";
import { unstable_noStore as noStore } from "next/cache";

export default async function MealCompanyDetailPage({
  params,
}: PageProps<"/meals/companies/[id]">) {
  noStore();
  const { id } = await params;
  const company = await mealCompaniesRepository.getById(id);
  if (!company) notFound();

  return (
    <AppShell>
      <MealCompanyProfile company={company} />
    </AppShell>
  );
}

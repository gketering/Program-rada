import { notFound } from "next/navigation";
import { ProductionTaskWorkspace } from "@/components/production/ProductionTaskWorkspace";
import { AppShell } from "@/components/layout/app-shell";
import { productionRepository } from "@/lib/db/repositories/production-repository";

export default async function ProductionTaskPage({
  params,
}: PageProps<"/production/[id]">) {
  const { id } = await params;
  const plan = await productionRepository.getById(id);
  if (!plan) notFound();
  return <AppShell><ProductionTaskWorkspace plan={plan} /></AppShell>;
}

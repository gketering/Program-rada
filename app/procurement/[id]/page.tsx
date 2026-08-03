import { notFound } from "next/navigation";
import { IngredientProfile } from "@/components/procurement/IngredientProfile";
import { AppShell } from "@/components/layout/app-shell";
import { procurementRepository } from "@/lib/db/repositories/procurement-repository";

export default async function IngredientDetailsPage({
  params,
}: PageProps<"/procurement/[id]">) {
  const { id } = await params;
  const item = await procurementRepository.getById(id);
  if (!item) notFound();
  return <AppShell><IngredientProfile item={item} /></AppShell>;
}

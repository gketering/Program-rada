import { notFound } from "next/navigation";
import { IngredientProfile } from "@/components/procurement/IngredientProfile";
import { AppShell } from "@/components/layout/app-shell";
import { shoppingItems } from "@/data/procurement";

export default async function IngredientDetailsPage({
  params,
}: PageProps<"/procurement/[id]">) {
  const { id } = await params;
  const item = shoppingItems.find((entry) => entry.id === id);
  if (!item) notFound();
  return <AppShell><IngredientProfile item={item} /></AppShell>;
}

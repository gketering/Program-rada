import { notFound } from "next/navigation";
import { DishProfile } from "@/components/menus/DishProfile";
import { MenuDetailsWorkspace } from "@/components/menus/MenuDetailsWorkspace";
import { AppShell } from "@/components/layout/app-shell";
import { dishes } from "@/data/dishes";
import { cateringMenus } from "@/data/menus";

export default async function MenuOrRecipeDetailsPage({
  params,
}: PageProps<"/menus/[id]">) {
  const { id } = await params;
  const menu = cateringMenus.find((item) => item.id === id);
  if (menu) return <AppShell><MenuDetailsWorkspace menu={menu} recipeLibrary={dishes} /></AppShell>;
  const dish = dishes.find((item) => item.id === id);
  if (!dish) notFound();
  return <AppShell><DishProfile dish={dish} /></AppShell>;
}

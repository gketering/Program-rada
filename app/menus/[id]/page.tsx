import { AppShell } from "@/components/layout/app-shell";
import { notFound } from "next/navigation";
import { RecipeDetails } from "@/components/recipes/RecipeDetails";
import { MenuWorkspace } from "@/components/menus/MenuWorkspace";
import { menusRepository } from "@/lib/db/repositories/menus-repository";
import { recipesRepository } from "@/lib/db/repositories/recipes-repository";

export default async function MenuOrRecipeDetailsPage({
  params,
  searchParams,
}: PageProps<"/menus/[id]">) {
  const { id } = await params;
  const menu = await menusRepository.getById(id);
  if (menu) {
    const recipeOptions = await menusRepository.listRecipeOptions();
    const search = await searchParams;
    return (
      <AppShell>
        <MenuWorkspace
          title="Meni"
          subtitle="Pregledajte, uređujte i pratite recepture povezane sa menijem."
          recipeOptions={recipeOptions}
          menu={menu}
          initialEditMode={search?.edit === "1" || search?.mode === "edit"}
        />
      </AppShell>
    );
  }

  const recipe = await recipesRepository.getById(id);
  if (!recipe) notFound();

  return (
    <AppShell>
      <RecipeDetails recipe={recipe} />
    </AppShell>
  );
}

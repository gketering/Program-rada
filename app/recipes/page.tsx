import { AppShell } from "@/components/layout/app-shell";
import { RecipesLibrary } from "@/components/recipes/RecipesLibrary";
import { recipesRepository } from "@/lib/db/repositories/recipes-repository";

export default async function RecipesPage() {
  const recipes = await recipesRepository.list();

  return (
    <AppShell>
      <RecipesLibrary recipes={recipes} />
    </AppShell>
  );
}

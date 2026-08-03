import { AppShell } from "@/components/layout/app-shell";
import { RecipeForm } from "@/components/recipes/RecipeForm";
import { recipesRepository } from "@/lib/db/repositories/recipes-repository";

export default async function NewRecipePage() {
  const options = await recipesRepository.getCreateOptions();

  return (
    <AppShell>
      <RecipeForm mode="create" options={options} />
    </AppShell>
  );
}

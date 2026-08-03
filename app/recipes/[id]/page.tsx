import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { RecipeDetails } from "@/components/recipes/RecipeDetails";
import { recipesRepository } from "@/lib/db/repositories/recipes-repository";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function RecipeDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const recipe = await recipesRepository.getById(id);

  if (!recipe) {
    notFound();
  }

  return (
    <AppShell>
      <RecipeDetails recipe={recipe} />
    </AppShell>
  );
}

import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { RecipeForm } from "@/components/recipes/RecipeForm";
import { recipesRepository } from "@/lib/db/repositories/recipes-repository";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditRecipePage({ params }: PageProps) {
  const { id } = await params;
  const [recipe, options] = await Promise.all([
    recipesRepository.getById(id),
    recipesRepository.getCreateOptions(),
  ]);

  if (!recipe) {
    notFound();
  }

  return (
    <AppShell>
      <RecipeForm mode="edit" options={options} initial={recipe} />
    </AppShell>
  );
}

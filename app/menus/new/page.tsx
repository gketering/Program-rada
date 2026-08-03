import { AppShell } from "@/components/layout/app-shell";
import { MenuWorkspace } from "@/components/menus/MenuWorkspace";
import { menusRepository } from "@/lib/db/repositories/menus-repository";

export default async function NewMenuPage() {
  const recipeOptions = await menusRepository.listRecipeOptions();

  return (
    <AppShell>
      <MenuWorkspace
        title="Novi meni"
        subtitle="Sastavite prodajni meni od postojećih receptura i automatski pratite trošak i maržu."
        recipeOptions={recipeOptions}
      />
    </AppShell>
  );
}

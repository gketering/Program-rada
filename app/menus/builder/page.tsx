import { AppShell } from "@/components/layout/app-shell";
import { MenuWorkspace } from "@/components/menus/MenuWorkspace";
import { menusRepository } from "@/lib/db/repositories/menus-repository";

export default async function MenuBuilderPage() {
  const recipeOptions = await menusRepository.listRecipeOptions();

  return (
    <AppShell>
      <MenuWorkspace
        title="Kreator menija"
        subtitle="Složi prodajni meni izborom postojećih receptura iz baze." 
        recipeOptions={recipeOptions}
      />
    </AppShell>
  );
}

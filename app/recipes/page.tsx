import { AppShell } from "@/components/layout/app-shell";
import { MenuLibrary } from "@/components/menus/MenuLibrary";
import { dishes } from "@/data/dishes";

export default function RecipesPage() {
  return <AppShell><MenuLibrary dishes={dishes} /></AppShell>;
}

import { AppShell } from "@/components/layout/app-shell";
import { NewMenuWorkspace } from "@/components/menus/NewMenuWorkspace";
import { dishes } from "@/data/dishes";

export default function NewMenuPage() {
  return <AppShell><NewMenuWorkspace recipeLibrary={dishes} /></AppShell>;
}

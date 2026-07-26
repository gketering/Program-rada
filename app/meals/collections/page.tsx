import { AppShell } from "@/components/layout/app-shell";
import { WorkspaceModulePage } from "@/components/workspace/WorkspaceModulePage";
import { mealModules } from "@/data/workspaces";

export default function MealCollectionsPage() {
  return <AppShell><WorkspaceModulePage module={mealModules.collections} /></AppShell>;
}

import { AppShell } from "@/components/layout/app-shell";
import { WorkspaceModulePage } from "@/components/workspace/WorkspaceModulePage";
import { mealModules } from "@/data/workspaces";

export default function MealFinancePage() {
  return <AppShell><WorkspaceModulePage module={mealModules.finance} /></AppShell>;
}

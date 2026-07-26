import { AppShell } from "@/components/layout/app-shell";
import { WorkspaceModulePage } from "@/components/workspace/WorkspaceModulePage";
import { mealModules } from "@/data/workspaces";

export default function MealDeliveryPage() {
  return <AppShell><WorkspaceModulePage module={mealModules.delivery} /></AppShell>;
}

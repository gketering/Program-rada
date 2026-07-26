import { AppShell } from "@/components/layout/app-shell";
import { WorkspaceModulePage } from "@/components/workspace/WorkspaceModulePage";
import { sharedModules } from "@/data/workspaces";

export default function VehiclesPage() {
  return <AppShell><WorkspaceModulePage module={sharedModules.vehicles} /></AppShell>;
}

import { AppShell } from "@/components/layout/app-shell";
import { WorkspaceModulePage } from "@/components/workspace/WorkspaceModulePage";
import { sharedModules } from "@/data/workspaces";

export default function SuppliersPage() {
  return <AppShell><WorkspaceModulePage module={sharedModules.suppliers} /></AppShell>;
}

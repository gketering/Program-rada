import { AppShell } from "@/components/layout/app-shell";
import { WorkspaceModulePage } from "@/components/workspace/WorkspaceModulePage";
import { sharedModules } from "@/data/workspaces";

export default function EmployeesPage() {
  return <AppShell><WorkspaceModulePage module={sharedModules.employees} /></AppShell>;
}

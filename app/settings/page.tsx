import { AppShell } from "@/components/layout/app-shell";
import { WorkspaceModulePage } from "@/components/workspace/WorkspaceModulePage";
import { sharedModules } from "@/data/workspaces";

export default function SettingsPage() {
  return <AppShell><WorkspaceModulePage module={sharedModules.settings} /></AppShell>;
}

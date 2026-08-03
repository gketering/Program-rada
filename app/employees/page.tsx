import { AppShell } from "@/components/layout/app-shell";
import { EmployeesWorkspace } from "@/components/employees/EmployeesWorkspace";

export default function EmployeesPage() {
  return (
    <AppShell>
      <EmployeesWorkspace />
    </AppShell>
  );
}

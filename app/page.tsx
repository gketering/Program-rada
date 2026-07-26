import { Dashboard } from "@/components/dashboard/Dashboard";
import { AppShell } from "@/components/layout/app-shell";
import { formatLongBosnianDate } from "@/components/dashboard/date";

export default function HomePage() {
  return (
    <AppShell>
      <Dashboard currentDate={formatLongBosnianDate(new Date())} />
    </AppShell>
  );
}

import { Dashboard } from "@/components/dashboard/Dashboard";
import { AppShell } from "@/components/layout/app-shell";
import { formatLongBosnianDate } from "@/components/dashboard/date";
import { eventsRepository } from "@/lib/db/repositories";
import { unstable_noStore as noStore } from "next/cache";

export default async function HomePage() {
  noStore();
  const overview = await eventsRepository.getDashboardOverview();

  return (
    <AppShell>
      <Dashboard
        currentDate={formatLongBosnianDate(new Date())}
        upcomingEvents={overview.upcomingEvents}
        todayEvents={overview.todayEvents}
        recentActivity={overview.recentActivity}
        pendingAdvanceCount={overview.pendingAdvanceCount}
      />
    </AppShell>
  );
}

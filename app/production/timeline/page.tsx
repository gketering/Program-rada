import { DailyTimeline } from "@/components/production/DailyTimeline";
import { AppShell } from "@/components/layout/app-shell";
import { productionRepository } from "@/lib/db/repositories/production-repository";

export default async function ProductionTimelinePage() {
  const entries = await productionRepository.listTimelineEntries();
  return <AppShell><DailyTimeline entries={entries} /></AppShell>;
}

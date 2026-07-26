import { DailyTimeline } from "@/components/production/DailyTimeline";
import { AppShell } from "@/components/layout/app-shell";
import { productionTimeline } from "@/data/production";

export default function ProductionTimelinePage() {
  return <AppShell><DailyTimeline entries={productionTimeline} /></AppShell>;
}

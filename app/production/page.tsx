import { ProductionDashboard } from "@/components/production/ProductionDashboard";
import { AppShell } from "@/components/layout/app-shell";
import { productionTasks } from "@/data/production";

export default function ProductionPage() {
  return <AppShell><ProductionDashboard tasks={productionTasks} /></AppShell>;
}

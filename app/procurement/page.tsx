import { ProcurementOverview } from "@/components/procurement/ProcurementOverview";
import { AppShell } from "@/components/layout/app-shell";
import { categorySummaries, shoppingItems } from "@/data/procurement";

export default function ProcurementPage() {
  return <AppShell><ProcurementOverview categories={categorySummaries} items={shoppingItems} /></AppShell>;
}

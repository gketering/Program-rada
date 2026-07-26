import { AppShell } from "@/components/layout/app-shell";
import { FinanceOverview } from "@/components/finance/FinanceOverview";
import { financeEvents } from "@/data/finance";

export default function FinancePage() {
  return <AppShell><FinanceOverview events={financeEvents} /></AppShell>;
}

import { AppShell } from "@/components/layout/app-shell";
import { InventoryIssues } from "@/components/inventory/InventoryIssues";
import { formatLongBosnianDate } from "@/components/dashboard/date";
import { inventoryIssues } from "@/data/inventory";

export default function InventoryIssuesPage() {
  return (
    <AppShell>
      <InventoryIssues issues={inventoryIssues} date={formatLongBosnianDate(new Date())} />
    </AppShell>
  );
}

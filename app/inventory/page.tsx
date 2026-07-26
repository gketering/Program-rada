import { AppShell } from "@/components/layout/app-shell";
import { InventoryOverview } from "@/components/inventory/InventoryOverview";
import { inventoryItems } from "@/data/inventory";

export default function InventoryPage() {
  return <AppShell><InventoryOverview items={inventoryItems} /></AppShell>;
}

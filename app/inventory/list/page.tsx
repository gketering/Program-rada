import { AppShell } from "@/components/layout/app-shell";
import { InventoryList } from "@/components/inventory/InventoryList";
import { formatLongBosnianDate } from "@/components/dashboard/date";
import { inventoryItems } from "@/data/inventory";

export default async function InventoryListPage({
  searchParams,
}: PageProps<"/inventory/list">) {
  const { category } = await searchParams;
  return (
    <AppShell>
      <InventoryList
        items={inventoryItems}
        date={formatLongBosnianDate(new Date())}
        initialCategory={typeof category === "string" ? category : undefined}
      />
    </AppShell>
  );
}

import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { InventoryItemProfile } from "@/components/inventory/InventoryItemProfile";
import { inventoryIssues, inventoryItems } from "@/data/inventory";

export default async function InventoryItemPage({
  params,
}: PageProps<"/inventory/[id]">) {
  const { id } = await params;
  const item = inventoryItems.find((entry) => entry.id === id);
  if (!item) notFound();
  return (
    <AppShell>
      <InventoryItemProfile
        item={item}
        issues={inventoryIssues.filter((issue) => issue.itemId === item.id)}
      />
    </AppShell>
  );
}

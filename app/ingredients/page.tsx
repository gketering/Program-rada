import { AppShell } from "@/components/layout/app-shell";
import { IngredientsWorkspace } from "@/components/ingredients/IngredientsWorkspace";
import { prisma } from "@/lib/db/prisma";
import { ensureIngredientGroups } from "@/lib/ingredient-groups";
import type { IngredientStatus } from "@/types/ingredients";

function parseMetadata(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as { preferredSupplier?: string };
}

function toNumber(value: unknown) {
  return Number(value ?? 0);
}

export default async function IngredientsPage() {
  const groups = await ensureIngredientGroups();
  const items = await prisma.item.findMany({
    include: {
      group: true,
      preferredSupplier: true,
      procurementItems: true,
      recipeIngredients: true,
      inventoryItems: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const mappedItems = items.map((item) => {
    const metadata = parseMetadata(item.metadata);

    return {
      id: item.id,
      code: item.code,
      name: item.name,
      groupId: item.groupId,
      group: item.group?.name ?? "",
      unit: item.unit,
      packageQuantity: toNumber(item.packageQuantity) || 1,
      packageUnit: item.packageUnit || item.unit,
      packagePrice: toNumber(item.packagePrice),
      netQuantity: item.netQuantity == null ? null : toNumber(item.netQuantity),
      netUnit: item.netUnit ?? null,
      purchasePrice: toNumber(item.purchasePrice),
      taxRate: toNumber(item.taxRate),
      minimumStock: toNumber(item.minimumStock),
      preferredSupplier: metadata.preferredSupplier ?? item.preferredSupplier?.name ?? "",
      note: item.note ?? "",
      status: (item.status === "ACTIVE" ? "Aktivan" : "Neaktivan") as IngredientStatus,
      links: {
        recipes: item.recipeIngredients.length,
        procurement: item.procurementItems.length,
        inventory: item.inventoryItems.length,
        incomingDocuments: 0,
      },
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    };
  });

  const mappedGroups = groups.map((group) => ({
    id: group.id,
    name: group.name,
    sortOrder: group.sortOrder,
    isEditable: group.isEditable,
  }));

  return (
    <AppShell>
      <IngredientsWorkspace items={mappedItems} groups={mappedGroups} />
    </AppShell>
  );
}

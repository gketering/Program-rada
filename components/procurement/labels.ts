import type { ProcurementCategory, PurchaseStatus } from "@/types/procurement";

export const procurementCategoryLabels: Record<ProcurementCategory, string> = {
  Meat: "Meso",
  Vegetables: "Povrće",
  Dairy: "Mlečni proizvodi",
  "Dry Goods": "Suve namirnice",
  Drinks: "Piće",
};

export const purchaseStatusLabels: Record<PurchaseStatus, string> = {
  "To Buy": "Za kupovinu",
  Ordered: "Naručeno",
  Purchased: "Kupljeno",
};

export const procurementFilterLabels: Record<
  "All" | ProcurementCategory | PurchaseStatus,
  string
> = {
  All: "Sve",
  ...procurementCategoryLabels,
  ...purchaseStatusLabels,
};

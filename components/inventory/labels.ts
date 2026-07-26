import type {
  InventoryCategory,
  InventoryStatus,
  IssueStatus,
  ReservationStatus,
} from "@/types/inventory";

export const inventoryCategoryLabels: Record<InventoryCategory, string> = {
  KitchenEquipment: "Oprema za kuhinju",
  ServingInventory: "Inventar za serviranje",
  TransportEquipment: "Transportna oprema",
  TablesAndDecor: "Stolovi i dekoracija",
  Consumables: "Potrošni materijal",
  Packaging: "Ambalaža",
  BarEquipment: "Piće i barska oprema",
};

export const inventoryStatusLabels: Record<InventoryStatus, string> = {
  Available: "Dostupno",
  PartiallyAvailable: "Delimično dostupno",
  Reserved: "Rezervisano",
  AtEvent: "Na događaju",
  Washing: "Na pranju",
  Damaged: "Oštećeno",
  Missing: "Nedostaje",
  OutOfService: "Van upotrebe",
};

export const reservationStatusLabels: Record<ReservationStatus, string> = {
  Ready: "Spremno",
  PartiallyReady: "Delimično spremno",
  Missing: "Nedostaje",
  Loaded: "Utovareno",
  AtEvent: "Na događaju",
  Returned: "Vraćeno",
  Washing: "Na pranju",
};

export const issueStatusLabels: Record<IssueStatus, string> = {
  Damaged: "Oštećeno",
  Missing: "Nedostaje",
  Repair: "Za popravku",
  Replacement: "Za zamenu",
  WrittenOff: "Otpisano",
};

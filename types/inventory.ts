export type InventoryCategory =
  | "KitchenEquipment"
  | "ServingInventory"
  | "TransportEquipment"
  | "TablesAndDecor"
  | "Consumables"
  | "Packaging"
  | "BarEquipment";

export type InventoryStatus =
  | "Available"
  | "PartiallyAvailable"
  | "Reserved"
  | "AtEvent"
  | "Washing"
  | "Damaged"
  | "Missing"
  | "OutOfService";

export type ReservationStatus =
  | "Ready"
  | "PartiallyReady"
  | "Missing"
  | "Loaded"
  | "AtEvent"
  | "Returned"
  | "Washing";

export type IssueStatus =
  | "Damaged"
  | "Missing"
  | "Repair"
  | "Replacement"
  | "WrittenOff";

export type InventoryItem = {
  id: string;
  name: string;
  category: InventoryCategory;
  status: InventoryStatus;
  totalQuantity: number;
  availableQuantity: number;
  reservedQuantity: number;
  atEventQuantity: number;
  damagedQuantity: number;
  missingQuantity: number;
  unit: string;
  location: string;
  notes: string;
  reservations: Array<{
    eventId: string;
    eventName: string;
    date: string;
    quantity: number;
    status: ReservationStatus;
  }>;
  usageHistory: Array<{
    date: string;
    eventName: string;
    quantity: number;
    status: ReservationStatus;
  }>;
};

export type EventReservationItem = {
  itemId: string;
  name: string;
  requiredQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  shortage: number;
  unit: string;
  status: ReservationStatus;
};

export type EventReservation = {
  id: string;
  eventName: string;
  date: string;
  location: string;
  guestCount: number;
  eventStatus: string;
  responsiblePerson: string;
  items: EventReservationItem[];
};

export type InventoryIssue = {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  eventName?: string;
  date: string;
  responsiblePerson?: string;
  description: string;
  estimatedDamage: string;
  status: IssueStatus;
};

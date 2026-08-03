export type ProcurementStatus = "Nacrt" | "Poslano" | "Primljeno";

export type ProcurementPlanOption = {
  id: string;
  number: string;
  eventName: string;
  eventDate: string;
  clientName: string;
};

export type ProcurementListItem = {
  id: string;
  number: string;
  productionPlanId: string | null;
  productionPlanNumber: string;
  eventName: string;
  supplierName: string;
  status: ProcurementStatus;
  createdAt: string;
};

export type ProcurementLineItem = {
  id: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  requiredQuantity: number;
  currentStock: number;
  quantityToPurchase: number;
  unit: string;
  estimatedCost: number;
  unitPrice: number;
};

export type ProcurementRecord = ProcurementListItem & {
  date: string;
  note: string;
  totalAmount: number;
  items: ProcurementLineItem[];
};

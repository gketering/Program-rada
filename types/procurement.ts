export type ProcurementCategory =
  | "Meat"
  | "Vegetables"
  | "Dairy"
  | "Dry Goods"
  | "Drinks";

export type PurchaseStatus = "To Buy" | "Ordered" | "Purchased";

export type Supplier = {
  name: string;
  contact: string;
  leadTime: string;
};

export type ShoppingItem = {
  id: string;
  ingredient: string;
  category: ProcurementCategory;
  requiredQuantity: number;
  unit: string;
  relatedEvents: string[];
  status: PurchaseStatus;
  supplier: string;
  estimatedValue: number;
  averagePrice: string;
  storageNotes: string;
  alternativeSuppliers: Supplier[];
  purchaseHistory: Array<{ date: string; quantity: string; price: string }>;
  menus: string[];
};

export type ProcurementCategorySummary = {
  category: ProcurementCategory;
  label: string;
  estimatedValue: string;
  progress: number;
  tone: string;
  emoji: string;
};

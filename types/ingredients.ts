export type IngredientStatus = "Aktivan" | "Neaktivan";

export type IngredientGroup = {
  id: string;
  name: string;
  sortOrder: number;
  isEditable: boolean;
};

export type IngredientLinkState = {
  recipes: number;
  procurement: number;
  inventory: number;
  incomingDocuments: number;
};

export type Ingredient = {
  id: string;
  code: string;
  name: string;
  groupId: string | null;
  group: string;
  unit: string;
  packageQuantity: number;
  packageUnit: string;
  packagePrice: number;
  netQuantity: number | null;
  netUnit: string | null;
  purchasePrice: number;
  taxRate: number;
  minimumStock: number;
  preferredSupplier: string;
  note: string;
  status: IngredientStatus;
  links: IngredientLinkState;
  createdAt: string;
  updatedAt: string;
};

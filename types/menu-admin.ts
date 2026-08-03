export type MenuStatus = "Aktivan" | "Neaktivan";

export type MenuType =
  | "Topli"
  | "Hladni"
  | "Hladno-topli"
  | "Finger food"
  | "Slavski"
  | "Korporativni";

export type MenuRecipeInput = {
  recipeId: string;
  servingsPerGuest: number;
  displayOrder: number;
};

export type MenuRecipeRecord = {
  id: string;
  recipeId: string;
  recipeCode: string;
  recipeName: string;
  servingsPerGuest: number;
  displayOrder: number;
  costPerPortion: number;
  foodCostPerGuest: number;
};

export type MenuListItem = {
  id: string;
  code: string;
  name: string;
  type: MenuType;
  pricePerPerson: number;
  description: string;
  status: MenuStatus;
  minimumGuests: number;
  defaultGuests: number;
  recipeCount: number;
  createdAt: string;
  updatedAt: string;
};

export type MenuRecord = MenuListItem & {
  recipes: MenuRecipeRecord[];
  foodCostPerGuest: number;
  totalFoodCost: number;
  grossMargin: number;
  foodCostPercent: number;
};

export type MenuUpsertInput = {
  id?: string;
  name: string;
  type: MenuType;
  pricePerPerson: number;
  description: string;
  status: MenuStatus;
  recipes: MenuRecipeInput[];
};

export type MenuFilters = {
  search?: string;
  type?: MenuType | "Sve";
  status?: MenuStatus | "Sve";
};

export type MenuRecipeOption = {
  id: string;
  code: string;
  name: string;
  costPerPortion: number;
  purpose: string;
};

export type DishCategory =
  | "Predjelo"
  | "Glavno jelo"
  | "Prilog"
  | "Zalogaji"
  | "Desert";

export type Ingredient = {
  name: string;
  quantity: number;
  unit: string;
  purchasePrice: number;
  cost: number;
};

export type RecipeUsage = {
  id: string;
  name: string;
  context: string;
};

export type RecipeVersion = {
  id: string;
  version: number;
  date: string;
  author: string;
  note: string;
};

export type RecipePurpose = "Catering" | "Meals" | "Both";

export type Dish = {
  id: string;
  name: string;
  category: DishCategory;
  unit: string;
  yield: number;
  imageTone: string;
  emoji: string;
  ingredients: Ingredient[];
  foodCost: number;
  costPerPortion: number;
  purpose: RecipePurpose;
  usage: RecipeUsage[];
  versions: RecipeVersion[];
};

export type MenuType =
  | "Buffet"
  | "FingerFood"
  | "Served"
  | "Cocktail"
  | "Children"
  | "Fasting";

export type MenuStatus = "Active" | "Draft" | "Archived";

export type MenuRecipe = {
  recipeId: string;
  servingsPerGuest: number;
};

export type MenuUsage = {
  id: string;
  name: string;
  kind: "CateringEvent" | "MealContract";
  dateOrPeriod: string;
};

export type MenuVersion = {
  id: string;
  version: number;
  date: string;
  author: string;
  note: string;
};

export type CateringMenu = {
  id: string;
  name: string;
  type: MenuType;
  pricePerPerson: number;
  minimumGuests: number;
  defaultGuests: number;
  status: MenuStatus;
  recipes: MenuRecipe[];
  usage: MenuUsage[];
  versions: MenuVersion[];
};

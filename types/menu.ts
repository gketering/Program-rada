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
  cost: number;
};

export type Dish = {
  id: string;
  name: string;
  category: DishCategory;
  description: string;
  preparationTime: number;
  foodCost: number;
  suggestedPrice: number;
  targetMargin: number;
  tags: string[];
  suitableFor: string[];
  favorite: boolean;
  canPrepareAhead: boolean;
  regeneration: string;
  imageTone: string;
  emoji: string;
  ingredients: Ingredient[];
  preparationNotes: string;
  kitchenInstructions: string;
  platingNotes: string;
  notes: string;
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

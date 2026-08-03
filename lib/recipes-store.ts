import type { Dish } from "@/types/menu";

const STORAGE_KEY = "gataric-recipes";

export function getRecipesFromStorage(): Dish[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Dish[]) : [];
  } catch {
    return [];
  }
}

export function saveRecipesToStorage(recipes: Dish[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
}

export function getRecipeById(id: string) {
  return getRecipesFromStorage().find((recipe) => recipe.id === id);
}

export function upsertRecipe(recipe: Dish) {
  const current = getRecipesFromStorage();
  const next = current.filter((item) => item.id !== recipe.id);
  next.push(recipe);
  saveRecipesToStorage(next);
  return next;
}

export function mergeRecipesWithBase(baseRecipes: Dish[]) {
  const stored = getRecipesFromStorage();
  const byId = new Map(baseRecipes.map((recipe) => [recipe.id, recipe]));

  return [
    ...baseRecipes,
    ...stored.filter((recipe) => !byId.has(recipe.id)),
  ];
}

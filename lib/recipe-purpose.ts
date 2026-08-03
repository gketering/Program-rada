import type { Dish } from "@/types/menu";

export type RecipeScope = "Meals" | "Catering";

export function getRecipesForScope(recipes: Dish[], scope: RecipeScope) {
  return recipes.filter((recipe) => {
    const purpose = recipe.purpose ?? "Both";
    return purpose === "Both" || purpose === scope;
  });
}

import type { Dish, CateringMenu } from "@/types/menu";
import type { Offer, OfferRecipeOverride, OfferService } from "@/types/offer";

export function getOfferRecipeIds(menu: CateringMenu, overrides: OfferRecipeOverride[]) {
  return menu.recipes.map((entry) => {
    const override = overrides.find((item) => item.originalRecipeId === entry.recipeId);
    return override?.replacementRecipeId ?? entry.recipeId;
  });
}

export function calculateOffer(
  menu: CateringMenu | undefined,
  recipes: Dish[],
  guestCount: number,
  overrides: OfferRecipeOverride[],
  beverageTotal: number,
  services: OfferService[],
  discount: number,
) {
  const foodTotal = menu
    ? getOfferRecipeIds(menu, overrides).reduce((sum, recipeId) => {
        const recipe = recipes.find((item) => item.id === recipeId);
        return sum + (recipe?.foodCost ?? 0) * guestCount;
      }, 0)
    : 0;
  const serviceTotal = services.reduce((sum, service) => sum + service.quantity * service.unitPrice, 0);
  return {
    foodTotal,
    beverageTotal,
    serviceTotal,
    discount,
    finalAmount: Math.max(0, foodTotal + beverageTotal + serviceTotal - discount),
  };
}

export function calculateStoredOffer(offer: Offer, menus: CateringMenu[], recipes: Dish[]) {
  return calculateOffer(
    menus.find((menu) => menu.id === offer.menuId),
    recipes,
    offer.guestCount,
    offer.recipeOverrides,
    offer.beverageTotal,
    offer.services,
    offer.discount,
  );
}

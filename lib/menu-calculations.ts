type MenuCostInput = {
  foodCostPerGuest: number;
};

export function calculateMenuFinancials(recipes: MenuCostInput[], pricePerPerson: number, guestCount: number) {
  const foodCostPerGuest = recipes.reduce((sum, recipe) => sum + recipe.foodCostPerGuest, 0);
  const totalFoodCost = foodCostPerGuest * guestCount;
  const revenue = pricePerPerson * guestCount;
  const grossMargin = revenue - totalFoodCost;

  return {
    foodCostPerGuest,
    totalFoodCost,
    grossMargin,
    foodCostPercent: revenue ? (totalFoodCost / revenue) * 100 : 0,
  };
}

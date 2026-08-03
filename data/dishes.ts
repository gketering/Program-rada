import type { Dish, Ingredient } from "@/types/menu";

type DishInput = Omit<Dish, "foodCost" | "costPerPortion" | "ingredients"> & {
  ingredients: Array<Omit<Ingredient, "cost">>;
};

function buildDish(recipe: DishInput): Dish {
  const ingredients = recipe.ingredients.map((ingredient) => ({
    ...ingredient,
    cost: ingredient.quantity * ingredient.purchasePrice,
  }));

  const foodCost = ingredients.reduce((sum, ingredient) => sum + ingredient.cost, 0);
  const costPerPortion = recipe.yield > 0 ? foodCost / recipe.yield : 0;

  return {
    ...recipe,
    ingredients,
    foodCost,
    costPerPortion,
  };
}

export const dishes: Dish[] = [
  buildDish({
    id: "teleci-medaljoni",
    name: "Teleći medaljoni",
    category: "Glavno jelo",
    unit: "porcija",
    yield: 4,
    imageTone: "bg-orange-100",
    emoji: "🥩",
    purpose: "Both",
    ingredients: [
      { name: "Teleći file", quantity: 220, unit: "g", purchasePrice: 0.04 },
      { name: "Šumske gljive", quantity: 80, unit: "g", purchasePrice: 0.025 },
      { name: "Vrhnje za kuhanje", quantity: 60, unit: "ml", purchasePrice: 0.01 },
      { name: "Začinsko bilje", quantity: 5, unit: "g", purchasePrice: 0.06 },
    ],
    usage: [
      { id: "usage-teleci-1", name: "Premijum svadbeni meni", context: "Glavno jelo u meniju za svadbe." },
      { id: "usage-teleci-2", name: "Korporativni bife", context: "Povezano sa poslovnim događajem." },
    ],
    versions: [
      { id: "version-teleci-1", version: 1, date: "28.07.2026", author: "Aleksa Gatarić", note: "Početna verzija recepture." },
    ],
  }),
  buildDish({
    id: "bruschetta-trio",
    name: "Bruschetta trio",
    category: "Zalogaji",
    unit: "porcija",
    yield: 8,
    imageTone: "bg-green-100",
    emoji: "🥖",
    purpose: "Catering",
    ingredients: [
      { name: "Baguette", quantity: 90, unit: "g", purchasePrice: 0.008 },
      { name: "Paradajz", quantity: 70, unit: "g", purchasePrice: 0.007 },
      { name: "Mozzarella", quantity: 45, unit: "g", purchasePrice: 0.018 },
    ],
    usage: [{ id: "usage-bruschetta-1", name: "Koktel zalogaji", context: "Korišćeno kao hladni zalogaj za koktel događaje." }],
    versions: [{ id: "version-bruschetta-1", version: 1, date: "28.07.2026", author: "Aleksa Gatarić", note: "Početna verzija recepture." }],
  }),
  buildDish({
    id: "rižoto-vrganji",
    name: "Rižoto sa vrganjima",
    category: "Glavno jelo",
    unit: "porcija",
    yield: 6,
    imageTone: "bg-amber-100",
    emoji: "🍚",
    purpose: "Meals",
    ingredients: [
      { name: "Arborio riža", quantity: 100, unit: "g", purchasePrice: 0.01 },
      { name: "Vrganji", quantity: 70, unit: "g", purchasePrice: 0.04 },
      { name: "Parmezan", quantity: 25, unit: "g", purchasePrice: 0.045 },
    ],
    usage: [{ id: "usage-rizoto-1", name: "Korporativni bife", context: "Vegetarijanska opcija za poslovne evente." }],
    versions: [{ id: "version-rizoto-1", version: 1, date: "28.07.2026", author: "Aleksa Gatarić", note: "Početna verzija recepture." }],
  }),
  buildDish({
    id: "mini-burger",
    name: "Mini burger",
    category: "Zalogaji",
    unit: "porcija",
    yield: 8,
    imageTone: "bg-rose-100",
    emoji: "🍔",
    purpose: "Catering",
    ingredients: [
      { name: "Juneće meso", quantity: 80, unit: "g", purchasePrice: 0.02 },
      { name: "Mini pecivo", quantity: 1, unit: "kom", purchasePrice: 0.5 },
      { name: "Cheddar", quantity: 20, unit: "g", purchasePrice: 0.02 },
    ],
    usage: [{ id: "usage-burger-1", name: "Koktel zalogaji", context: "Uključeno u meni za kasni obrok." }],
    versions: [{ id: "version-burger-1", version: 1, date: "28.07.2026", author: "Aleksa Gatarić", note: "Početna verzija recepture." }],
  }),
  buildDish({
    id: "gratinirani-krompir",
    name: "Gratinirani krompir",
    category: "Prilog",
    unit: "porcija",
    yield: 10,
    imageTone: "bg-yellow-100",
    emoji: "🥔",
    purpose: "Meals",
    ingredients: [
      { name: "Krompir", quantity: 220, unit: "g", purchasePrice: 0.0025 },
      { name: "Vrhnje", quantity: 80, unit: "ml", purchasePrice: 0.008 },
      { name: "Sir", quantity: 35, unit: "g", purchasePrice: 0.017 },
    ],
    usage: [{ id: "usage-krompir-1", name: "Premijum svadbeni meni", context: "Prilog za glavno jelo u svadbenom meniju." }],
    versions: [{ id: "version-krompir-1", version: 1, date: "28.07.2026", author: "Aleksa Gatarić", note: "Početna verzija recepture." }],
  }),
  buildDish({
    id: "panna-cotta",
    name: "Panna cotta",
    category: "Desert",
    unit: "porcija",
    yield: 6,
    imageTone: "bg-violet-100",
    emoji: "🍮",
    purpose: "Both",
    ingredients: [
      { name: "Slatko vrhnje", quantity: 100, unit: "ml", purchasePrice: 0.008 },
      { name: "Šumsko voće", quantity: 45, unit: "g", purchasePrice: 0.012 },
      { name: "Želatin", quantity: 2, unit: "g", purchasePrice: 0.05 },
    ],
    usage: [{ id: "usage-panna-1", name: "Premijum svadbeni meni", context: "Desert u svadbenom meniju." }],
    versions: [{ id: "version-panna-1", version: 1, date: "28.07.2026", author: "Aleksa Gatarić", note: "Početna verzija recepture." }],
  }),
];

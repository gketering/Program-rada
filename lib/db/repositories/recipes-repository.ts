import { Prisma, type RecipeIngredient as PrismaRecipeIngredient } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export type RecipePurpose = "Catering" | "Meals" | "Both";
export type RecipeCategory = "Predjelo" | "Glavno jelo" | "Prilog" | "Zalogaji" | "Desert";

export type RecipeItemOption = {
  id: string;
  code: string;
  name: string;
  unit: string;
  purchasePrice: number;
};

export type RecipeIngredientInput = {
  itemId: string;
  quantity: number;
};

export type RecipeUpsertInput = {
  id?: string;
  name: string;
  category: RecipeCategory;
  unit: string;
  yield: number;
  purpose: RecipePurpose;
  ingredients: RecipeIngredientInput[];
};

export type RecipeIngredientRecord = {
  id: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  quantity: number;
  unit: string;
  purchasePrice: number;
  cost: number;
};

export type RecipeRecord = {
  id: string;
  code: string;
  name: string;
  category: RecipeCategory;
  unit: string;
  yield: number;
  purpose: RecipePurpose;
  notes: string;
  ingredients: RecipeIngredientRecord[];
  totalCost: number;
  costPerPortion: number;
  createdAt: string;
  updatedAt: string;
};

export type RecipeCreateOptions = {
  items: RecipeItemOption[];
};

export type RecipeListFilters = {
  search?: string;
  category?: RecipeCategory | "Sve";
  purpose?: RecipePurpose | "Sve";
};

function normalizeMoney(value: Prisma.Decimal | number | null | undefined) {
  return Number(new Prisma.Decimal(value ?? 0).toFixed(2));
}

function normalizeUnitPrice(value: Prisma.Decimal | number | null | undefined) {
  return Number(new Prisma.Decimal(value ?? 0).toFixed(6));
}

function normalizeQuantity(value: Prisma.Decimal | number | null | undefined) {
  return Number(new Prisma.Decimal(value ?? 0).toFixed(3));
}

function toIsoDate(value: Date) {
  return value.toISOString();
}

function toRecipePurpose(value: string | null | undefined): RecipePurpose {
  if (value === "Catering" || value === "Meals" || value === "Both") return value;
  return "Both";
}

function toRecipeCategory(value: string | null | undefined): RecipeCategory {
  if (value === "Predjelo" || value === "Glavno jelo" || value === "Prilog" || value === "Zalogaji" || value === "Desert") {
    return value;
  }
  return "Glavno jelo";
}

function mapIngredient(ingredient: PrismaRecipeIngredient & { item: { code: string; name: string } }): RecipeIngredientRecord {
  const purchasePrice = normalizeUnitPrice(ingredient.purchasePrice);
  const quantity = normalizeQuantity(ingredient.quantity);
  const cost = normalizeMoney(new Prisma.Decimal(quantity).mul(purchasePrice));

  return {
    id: ingredient.id,
    itemId: ingredient.itemId,
    itemCode: ingredient.item.code,
    itemName: ingredient.item.name,
    quantity,
    unit: ingredient.unit,
    purchasePrice,
    cost,
  };
}

function mapRecipe(
  recipe: Prisma.RecipeGetPayload<{
    include: {
      ingredients: {
        include: {
          item: true;
        };
      };
    };
  }>,
): RecipeRecord {
  const ingredients = recipe.ingredients.map(mapIngredient);
  const totalCost = ingredients.reduce((sum, ingredient) => sum + ingredient.cost, 0);
  const recipeYield = normalizeMoney(recipe.yield);
  const costPerPortion = recipeYield > 0 ? totalCost / recipeYield : 0;

  return {
    id: recipe.id,
    code: recipe.code,
    name: recipe.name,
    category: toRecipeCategory(recipe.category),
    unit: recipe.unit ?? "porcija",
    yield: recipeYield,
    purpose: toRecipePurpose(recipe.purpose),
    notes: recipe.notes ?? "",
    ingredients,
    totalCost,
    costPerPortion,
    createdAt: toIsoDate(recipe.createdAt),
    updatedAt: toIsoDate(recipe.updatedAt),
  };
}

function getNextRecipeCodeFromSequence(sequence: number) {
  return `REC-${String(sequence).padStart(4, "0")}`;
}

async function getNextRecipeCode(tx: Prisma.TransactionClient) {
  const latest = await tx.recipe.findFirst({
    where: {
      code: { startsWith: "REC-" },
    },
    orderBy: { code: "desc" },
    select: { code: true },
  });

  const latestSequence = latest?.code.startsWith("REC-")
    ? Number(latest.code.slice(4))
    : 0;

  return getNextRecipeCodeFromSequence(Number.isFinite(latestSequence) ? latestSequence + 1 : 1);
}

async function hydrateIngredientRows(
  itemsById: Map<string, { id: string; code: string; name: string; unit: string; purchasePrice: Prisma.Decimal }>,
  ingredients: RecipeIngredientInput[],
) {
  return ingredients.map((ingredient) => {
    const item = itemsById.get(ingredient.itemId);
    if (!item) {
      throw new Error("Izabrani artikal nije pronađen.");
    }

    return {
      itemId: item.id,
      quantity: ingredient.quantity,
      unit: item.unit,
      purchasePrice: normalizeUnitPrice(item.purchasePrice),
    };
  });
}

function parseRecipeMetadata(value: Prisma.JsonValue | null | undefined) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as { notes?: string };
}

function validateUniqueIngredients(ingredients: RecipeIngredientInput[]) {
  const seen = new Set<string>();
  for (const ingredient of ingredients) {
    if (seen.has(ingredient.itemId)) {
      throw new Error("Isti artikal ne može biti dodat više puta u istoj recepturi.");
    }
    seen.add(ingredient.itemId);
  }
}

export const recipesRepository = {
  async list(filters: RecipeListFilters = {}) {
    const search = filters.search?.trim().toLowerCase() ?? "";
    const category = filters.category ?? "Sve";
    const purpose = filters.purpose ?? "Sve";

    const recipes = await prisma.recipe.findMany({
      include: {
        ingredients: {
          include: { item: true },
            orderBy: { itemId: "asc" },
        },
      },
      orderBy: [{ createdAt: "desc" }, { updatedAt: "desc" }],
    });

    return recipes
      .map(mapRecipe)
      .filter((recipe) => {
        const matchesSearch =
          !search ||
          recipe.code.toLowerCase().includes(search) ||
          recipe.name.toLowerCase().includes(search) ||
          recipe.category.toLowerCase().includes(search);
        const matchesCategory = category === "Sve" || recipe.category === category;
        const matchesPurpose = purpose === "Sve" || recipe.purpose === purpose;
        return matchesSearch && matchesCategory && matchesPurpose;
      });
  },

  async getById(id: string) {
    const recipe = await prisma.recipe.findUnique({
      where: { id },
      include: {
        ingredients: {
          include: { item: true },
          orderBy: { itemId: "asc" },
        },
        menuItems: true,
      },
    });

    if (!recipe) return null;
    return mapRecipe(recipe);
  },

  async getCreateOptions(): Promise<RecipeCreateOptions> {
    const items = await prisma.item.findMany({
      where: { status: "ACTIVE" },
      orderBy: [{ name: "asc" }],
      select: { id: true, code: true, name: true, unit: true, purchasePrice: true },
    });

    return {
      items: items.map((item) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        unit: item.unit,
        purchasePrice: normalizeUnitPrice(item.purchasePrice),
      })),
    };
  },

  async create(input: RecipeUpsertInput) {
    validateUniqueIngredients(input.ingredients);

    const items = await prisma.item.findMany({
      where: { id: { in: input.ingredients.map((ingredient) => ingredient.itemId) } },
      select: { id: true, code: true, name: true, unit: true, purchasePrice: true, status: true },
    });

    const itemsById = new Map(items.map((item) => [item.id, item]));
    const ingredientRows = await hydrateIngredientRows(itemsById as Map<string, { id: string; code: string; name: string; unit: string; purchasePrice: Prisma.Decimal }>, input.ingredients);

    for (const row of ingredientRows) {
      if (row.quantity <= 0) {
        throw new Error("Količina sastojka mora biti veća od 0.");
      }
    }

    const recipeYield = new Prisma.Decimal(input.yield);
    const totalCost = ingredientRows.reduce((sum, row) => sum + row.quantity * row.purchasePrice, 0);
    const costPerPortion = input.yield > 0 ? totalCost / input.yield : 0;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await prisma.$transaction(async (tx) => {
          const code = await getNextRecipeCode(tx);
          const created = await tx.recipe.create({
            data: {
              code,
              name: input.name.trim(),
              category: input.category,
              unit: input.unit.trim() || "porcija",
              yield: recipeYield,
              purpose: input.purpose,
              notes: null,
              metadata: {
                summary: {
                  totalCost,
                  costPerPortion,
                },
              },
            },
          });

          if (ingredientRows.length > 0) {
            await tx.recipeIngredient.createMany({
              data: ingredientRows.map((row) => ({
                recipeId: created.id,
                itemId: row.itemId,
                quantity: new Prisma.Decimal(row.quantity),
                unit: row.unit,
                purchasePrice: new Prisma.Decimal(row.purchasePrice),
                metadata: {
                  itemCode: itemsById.get(row.itemId)?.code ?? "",
                  itemName: itemsById.get(row.itemId)?.name ?? "",
                },
              })),
            });
          }

          const hydrated = await tx.recipe.findUnique({
            where: { id: created.id },
            include: {
              ingredients: {
                include: { item: true },
                orderBy: { itemId: "asc" },
              },
            },
          });

          if (!hydrated) {
            throw new Error("Receptura nije sačuvana.");
          }

          return mapRecipe(hydrated);
        });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002" && attempt < 2) {
          continue;
        }
        throw error;
      }
    }

    throw new Error("Kreiranje šifre recepture nije uspjelo. Pokušajte ponovo.");
  },

  async update(id: string, input: RecipeUpsertInput) {
    validateUniqueIngredients(input.ingredients);

    const items = await prisma.item.findMany({
      where: { id: { in: input.ingredients.map((ingredient) => ingredient.itemId) } },
      select: { id: true, code: true, name: true, unit: true, purchasePrice: true, status: true },
    });

    const itemsById = new Map(items.map((item) => [item.id, item]));
    const ingredientRows = await hydrateIngredientRows(itemsById as Map<string, { id: string; code: string; name: string; unit: string; purchasePrice: Prisma.Decimal }>, input.ingredients);

    for (const row of ingredientRows) {
      if (row.quantity <= 0) {
        throw new Error("Količina sastojka mora biti veća od 0.");
      }
    }

    const recipeYield = new Prisma.Decimal(input.yield);
    const totalCost = ingredientRows.reduce((sum, row) => sum + row.quantity * row.purchasePrice, 0);
    const costPerPortion = input.yield > 0 ? totalCost / input.yield : 0;

    return prisma.$transaction(async (tx) => {
      await tx.recipe.update({
        where: { id },
        data: {
          name: input.name.trim(),
          category: input.category,
          unit: input.unit.trim() || "porcija",
          yield: recipeYield,
          purpose: input.purpose,
          notes: null,
          metadata: {
            summary: {
              totalCost,
              costPerPortion,
            },
          },
        },
      });

      await tx.recipeIngredient.deleteMany({ where: { recipeId: id } });

      if (ingredientRows.length > 0) {
        await tx.recipeIngredient.createMany({
          data: ingredientRows.map((row) => ({
            recipeId: id,
            itemId: row.itemId,
            quantity: new Prisma.Decimal(row.quantity),
            unit: row.unit,
            purchasePrice: new Prisma.Decimal(row.purchasePrice),
            metadata: {
              itemCode: itemsById.get(row.itemId)?.code ?? "",
              itemName: itemsById.get(row.itemId)?.name ?? "",
            },
          })),
        });
      }

      const hydrated = await tx.recipe.findUnique({
        where: { id },
        include: {
          ingredients: {
            include: { item: true },
            orderBy: { itemId: "asc" },
          },
        },
      });

      if (!hydrated) {
        throw new Error("Receptura nije sačuvana.");
      }

      return mapRecipe(hydrated);
    });
  },

  async delete(id: string) {
    try {
      await prisma.recipe.delete({ where: { id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
        throw new Error("Receptura se koristi u meniju i ne može biti obrisana. Prvo je deaktivirajte ili uklonite iz povezanih zapisa.");
      }
      throw error;
    }
  },
};

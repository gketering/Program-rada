import { Prisma, RecordStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { recipesRepository } from "@/lib/db/repositories/recipes-repository";
import type {
  MenuFilters,
  MenuListItem,
  MenuRecord,
  MenuRecipeInput,
  MenuRecipeOption,
  MenuUpsertInput,
} from "@/types/menu-admin";

function toNumber(value: Prisma.Decimal | number | null | undefined) {
  return Number(value ?? 0);
}

function toMenuStatus(value: RecordStatus): MenuRecord["status"] {
  return value === RecordStatus.INACTIVE ? "Neaktivan" : "Aktivan";
}

function toRecordStatus(value: MenuRecord["status"]): RecordStatus {
  return value === "Neaktivan" ? RecordStatus.INACTIVE : RecordStatus.ACTIVE;
}

function parseDescription(metadata: Prisma.JsonValue | null | undefined) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return "";
  const typed = metadata as { description?: string };
  return typed.description ?? "";
}

function getNextMenuCode(sequence: number) {
  return `MEN-${String(sequence).padStart(4, "0")}`;
}

async function getNextMenuCodeFromDatabase(tx: Prisma.TransactionClient) {
  const latest = await tx.menu.findFirst({
    where: { code: { startsWith: "MEN-" } },
    orderBy: { code: "desc" },
    select: { code: true },
  });

  const latestSequence = latest?.code.startsWith("MEN-") ? Number(latest.code.slice(4)) : 0;
  return getNextMenuCode(Number.isFinite(latestSequence) ? latestSequence + 1 : 1);
}

async function getRecipeLibrary() {
  return recipesRepository.list();
}

function toRecipeOptions(recipes: Awaited<ReturnType<typeof recipesRepository.list>>): MenuRecipeOption[] {
  return recipes.map((recipe) => ({
    id: recipe.id,
    code: recipe.code,
    name: recipe.name,
    costPerPortion: recipe.costPerPortion,
    purpose: recipe.purpose,
  }));
}

function normalizeRecipes(recipes: MenuRecipeInput[]) {
  const seen = new Set<string>();
  return recipes
    .filter((recipe) => recipe.recipeId.trim().length > 0)
    .sort((left, right) => left.displayOrder - right.displayOrder)
    .map((recipe, index) => ({
      ...recipe,
      displayOrder: Number.isFinite(recipe.displayOrder) ? recipe.displayOrder : index + 1,
      servingsPerGuest: Number(recipe.servingsPerGuest) || 0,
    }))
    .filter((recipe) => {
      if (seen.has(recipe.recipeId)) return false;
      seen.add(recipe.recipeId);
      return true;
    });
}

function buildMenuRecord(
  menu: Prisma.MenuGetPayload<{
    include: {
      menuRecipes: {
        include: {
          recipe: {
            include: {
              ingredients: {
                include: {
                  item: true;
                };
              };
            };
          };
        };
      };
    };
  }>,
  recipeMap: Map<string, { code: string; name: string; costPerPortion: number }>,
): MenuRecord {
  const recipes = menu.menuRecipes
    .slice()
    .sort((left, right) => left.displayOrder - right.displayOrder)
    .map((entry) => {
      const recipe = recipeMap.get(entry.recipeId);
      const costPerPortion = recipe?.costPerPortion ?? 0;
      const servingsPerGuest = toNumber(entry.servingsPerGuest);
      return {
        id: entry.id,
        recipeId: entry.recipeId,
        recipeCode: recipe?.code ?? entry.recipe.code,
        recipeName: recipe?.name ?? entry.recipe.name,
        servingsPerGuest,
        displayOrder: entry.displayOrder,
        costPerPortion,
        foodCostPerGuest: costPerPortion * servingsPerGuest,
      };
    });

  const foodCostPerGuest = recipes.reduce((sum, recipe) => sum + recipe.foodCostPerGuest, 0);
  const pricePerPerson = toNumber(menu.pricePerPerson);
  const guestBaseline = menu.defaultGuests > 0 ? menu.defaultGuests : 1;
  const totalFoodCost = foodCostPerGuest * guestBaseline;
  const grossMargin = pricePerPerson * guestBaseline - totalFoodCost;

  return {
    id: menu.id,
    code: menu.code,
    name: menu.name,
    type: menu.type as MenuRecord["type"],
    pricePerPerson,
    description: parseDescription(menu.metadata),
    status: toMenuStatus(menu.status),
    minimumGuests: menu.minimumGuests,
    defaultGuests: menu.defaultGuests,
    recipeCount: recipes.length,
    recipes,
    foodCostPerGuest,
    totalFoodCost,
    grossMargin,
    foodCostPercent: pricePerPerson > 0 ? (foodCostPerGuest / pricePerPerson) * 100 : 0,
    createdAt: menu.createdAt.toISOString(),
    updatedAt: menu.updatedAt.toISOString(),
  };
}

export const menusRepository = {
  async list(filters: MenuFilters = {}) {
    const search = filters.search?.trim().toLowerCase() ?? "";
    const type = filters.type ?? "Sve";
    const status = filters.status ?? "Sve";

    const [menus, recipes] = await Promise.all([
      prisma.menu.findMany({
        include: {
          menuRecipes: {
            include: {
              recipe: {
                include: {
                  ingredients: {
                    include: {
                      item: true,
                    },
                  },
                },
              },
            },
          },
        },
        orderBy: [{ createdAt: "desc" }, { updatedAt: "desc" }],
      }),
      getRecipeLibrary(),
    ]);

    const recipeMap = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    return menus
      .map((menu) => buildMenuRecord(menu, recipeMap))
      .filter((menu) => {
        const matchesSearch =
          !search ||
          menu.code.toLowerCase().includes(search) ||
          menu.name.toLowerCase().includes(search) ||
          menu.type.toLowerCase().includes(search);
        const matchesType = type === "Sve" || menu.type === type;
        const matchesStatus = status === "Sve" || menu.status === status;
        return matchesSearch && matchesType && matchesStatus;
      });
  },

  async listRecipeOptions() {
    const recipes = await getRecipeLibrary();
    return toRecipeOptions(recipes);
  },

  async getById(id: string) {
    const [menu, recipes] = await Promise.all([
      prisma.menu.findUnique({
        where: { id },
        include: {
          menuRecipes: {
            include: {
              recipe: {
                include: {
                  ingredients: {
                    include: {
                      item: true,
                    },
                  },
                },
              },
            },
          },
          offers: true,
        },
      }),
      getRecipeLibrary(),
    ]);

    if (!menu) return null;
    const recipeMap = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    return buildMenuRecord(menu, recipeMap);
  },

  async getCreateOptions() {
    return {
      recipes: await this.listRecipeOptions(),
    };
  },

  async create(input: MenuUpsertInput) {
    const recipes = normalizeRecipes(input.recipes);
    const recipeIds = recipes.map((recipe) => recipe.recipeId);
    const availableRecipes = await getRecipeLibrary();
    const validRecipeIds = new Set(availableRecipes.map((recipe) => recipe.id));

    for (const recipeId of recipeIds) {
      if (!validRecipeIds.has(recipeId)) {
        throw new Error("Odabrana receptura nije dostupna za meni.");
      }
    }

    return prisma.$transaction(async (tx) => {
      const code = await getNextMenuCodeFromDatabase(tx);
      const menu = await tx.menu.create({
        data: {
          code,
          name: input.name,
          type: input.type,
          status: toRecordStatus(input.status),
          pricePerPerson: input.pricePerPerson,
          metadata: {
            description: input.description,
          },
          menuRecipes: {
            create: recipes.map((recipe) => ({
              recipeId: recipe.recipeId,
              servingsPerGuest: recipe.servingsPerGuest,
              displayOrder: recipe.displayOrder,
            })),
          },
        },
      });

      return menu;
    });
  },

  async update(id: string, input: MenuUpsertInput) {
    const recipes = normalizeRecipes(input.recipes);
    const availableRecipes = await getRecipeLibrary();
    const validRecipeIds = new Set(availableRecipes.map((recipe) => recipe.id));

    for (const recipe of recipes) {
      if (!validRecipeIds.has(recipe.recipeId)) {
        throw new Error("Odabrana receptura nije dostupna za meni.");
      }
    }

    return prisma.$transaction(async (tx) => {
      const menu = await tx.menu.update({
        where: { id },
        data: {
          name: input.name,
          type: input.type,
          status: toRecordStatus(input.status),
          pricePerPerson: input.pricePerPerson,
          metadata: {
            description: input.description,
          },
        },
      });

      await tx.menuRecipe.deleteMany({ where: { menuId: id } });
      await tx.menuRecipe.createMany({
        data: recipes.map((recipe) => ({
          menuId: id,
          recipeId: recipe.recipeId,
          servingsPerGuest: recipe.servingsPerGuest,
          displayOrder: recipe.displayOrder,
        })),
      });

      return menu;
    });
  },

  async delete(id: string) {
    const menu = await prisma.menu.findUnique({ where: { id }, include: { offers: true, menuRecipes: true } });
    if (!menu) {
      throw new Error("Meni nije pronađen.");
    }

    if (menu.offers.length > 0) {
      throw new Error("Meni se koristi u ponudi ili događaju. Umjesto brisanja, deaktivirajte ga.");
    }

    return prisma.menu.delete({ where: { id } });
  },

  async setStatus(id: string, status: MenuRecord["status"]) {
    return prisma.menu.update({
      where: { id },
      data: { status: toRecordStatus(status) },
    });
  },
};

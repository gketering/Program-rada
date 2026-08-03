import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import type {
  ProductionEventOption,
  ProductionPlan,
  ProductionPlanListItem,
  ProductionPlanLine,
  ProductionPlanLineSource,
  ProductionStatus,
} from "@/types/production";

const productionStatuses: ProductionStatus[] = ["Planirano", "U pripremi", "Završeno"];

function toNumber(value: Prisma.Decimal | number | null | undefined) {
  return Number(value ?? 0);
}

function toDateInput(value: Date) {
  return value.toISOString().slice(0, 10);
}

function toStatus(value: string): ProductionStatus {
  if (productionStatuses.includes(value as ProductionStatus)) {
    return value as ProductionStatus;
  }
  return "Planirano";
}

function calculateRecipeCostPerPortion(recipe: {
  yield: Prisma.Decimal | number | null;
  ingredients: Array<{ quantity: Prisma.Decimal | number; purchasePrice: Prisma.Decimal | number | null }>;
}) {
  const totalCost = recipe.ingredients.reduce(
    (sum, ingredient) => sum + toNumber(ingredient.quantity) * toNumber(ingredient.purchasePrice),
    0,
  );
  const recipeYield = toNumber(recipe.yield);
  return recipeYield > 0 ? totalCost / recipeYield : 0;
}

function mapSource(source: {
  id: string;
  menuId: string | null;
  menuCode: string;
  menuName: string;
  menuType: string | null;
  guestCount: number;
  requiredQuantity: Prisma.Decimal | number;
}): ProductionPlanLineSource {
  return {
    id: source.id,
    menuId: source.menuId,
    menuCode: source.menuCode,
    menuName: source.menuName,
    menuType: source.menuType ?? "",
    guestCount: source.guestCount,
    requiredQuantity: toNumber(source.requiredQuantity),
  };
}

function mapLine(line: Prisma.ProductionPlanLineGetPayload<{
  include: { recipe: true; menuSources: true };
}>): ProductionPlanLine {
  return {
    id: line.id,
    recipeId: line.recipeId,
    recipeCode: line.recipe.code,
    recipeName: line.recipe.name,
    requiredQuantity: toNumber(line.requiredQuantity),
    unit: line.unit,
    foodCost: toNumber(line.foodCost),
    sources: line.menuSources.map(mapSource),
  };
}

function mapPlan(plan: Prisma.ProductionPlanGetPayload<{
  include: {
    event: { include: { client: true } };
    lines: {
      include: { recipe: true; menuSources: true };
    };
  };
}>): ProductionPlan {
  const lines = plan.lines.map(mapLine).sort((left, right) => left.recipeName.localeCompare(right.recipeName, "sr-Latn-RS"));
  return {
    id: plan.id,
    number: plan.number,
    eventId: plan.eventId,
    eventName: plan.event.name,
    eventDate: toDateInput(plan.event.date),
    clientName: plan.event.client?.name ?? "Nije uneseno",
    status: toStatus(plan.status),
    createdAt: plan.createdAt.toISOString(),
    updatedAt: plan.updatedAt.toISOString(),
    lines,
    recipeCount: lines.length,
    totalFoodCost: lines.reduce((sum, line) => sum + line.foodCost, 0),
  };
}

function mapListItem(plan: Prisma.ProductionPlanGetPayload<{
  include: {
    event: { include: { client: true } };
    _count: { select: { lines: true } };
  };
}>): ProductionPlanListItem {
  return {
    id: plan.id,
    number: plan.number,
    eventId: plan.eventId,
    eventName: plan.event.name,
    eventDate: toDateInput(plan.event.date),
    clientName: plan.event.client?.name ?? "Nije uneseno",
    status: toStatus(plan.status),
    recipeCount: plan._count.lines,
    createdAt: plan.createdAt.toISOString(),
  };
}

function getNextProductionNumber(sequence: number) {
  return `PRO-${String(sequence).padStart(4, "0")}`;
}

async function getNextProductionNumberFromDatabase(tx: Prisma.TransactionClient) {
  const latest = await tx.productionPlan.findFirst({
    where: { number: { startsWith: "PRO-" } },
    orderBy: { number: "desc" },
    select: { number: true },
  });

  const latestSequence = latest?.number.startsWith("PRO-") ? Number(latest.number.slice(4)) : 0;
  return getNextProductionNumber(Number.isFinite(latestSequence) ? latestSequence + 1 : 1);
}

export type ProductionListInput = {
  search?: string;
  status?: ProductionStatus | "Svi";
  page?: number;
  pageSize?: number;
};

export type ProductionListResult = {
  plans: ProductionPlanListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export const productionRepository = {
  async list(input: ProductionListInput = {}): Promise<ProductionListResult> {
    const search = input.search?.trim() ?? "";
    const pageSize = Math.max(1, Math.min(input.pageSize ?? 10, 100));
    const page = Math.max(1, input.page ?? 1);
    const skip = (page - 1) * pageSize;

    const where: Prisma.ProductionPlanWhereInput = {
      ...(input.status && input.status !== "Svi" ? { status: input.status } : {}),
      ...(search
        ? {
            OR: [
              { number: { contains: search, mode: "insensitive" } },
              { event: { name: { contains: search, mode: "insensitive" } } },
              { event: { client: { name: { contains: search, mode: "insensitive" } } } },
            ],
          }
        : {}),
    };

    const [total, plans] = await prisma.$transaction([
      prisma.productionPlan.count({ where }),
      prisma.productionPlan.findMany({
        where,
        include: {
          event: { include: { client: true } },
          _count: { select: { lines: true } },
        },
        orderBy: [{ event: { date: "desc" } }, { createdAt: "desc" }],
        skip,
        take: pageSize,
      }),
    ]);

    return {
      plans: plans.map(mapListItem),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  async getById(id: string) {
    const plan = await prisma.productionPlan.findUnique({
      where: { id },
      include: {
        event: { include: { client: true } },
        lines: {
          include: {
            recipe: true,
            menuSources: true,
          },
          orderBy: { recipe: { name: "asc" } },
        },
      },
    });

    if (!plan) return null;
    return mapPlan(plan);
  },

  async listEventOptions(): Promise<ProductionEventOption[]> {
    const events = await prisma.event.findMany({
      where: {
        eventMenus: { some: {} },
        productionPlans: { none: {} },
      },
      include: {
        client: true,
        _count: { select: { eventMenus: true } },
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    return events.map((event) => ({
      id: event.id,
      code: event.code,
      name: event.name,
      clientName: event.client?.name ?? "Nije uneseno",
      date: toDateInput(event.date),
      menuCount: event._count.eventMenus,
    }));
  },

  async createFromEvent(eventId: string) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        client: true,
        eventMenus: {
          include: {
            menu: {
              include: {
                menuRecipes: {
                  include: {
                    recipe: {
                      include: {
                        ingredients: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!event) {
      throw new Error("Događaj nije pronađen.");
    }

    if (event.eventMenus.length === 0) {
      throw new Error("Odabrani događaj nema dodijeljene menije.");
    }

    const lineMap = new Map<string, {
      recipeId: string;
      recipeCode: string;
      recipeName: string;
      unit: string;
      requiredQuantity: number;
      foodCost: number;
      menuSources: Array<{
        menuId: string | null;
        menuCode: string;
        menuName: string;
        menuType: string;
        guestCount: number;
        requiredQuantity: number;
      }>;
    }>();

    for (const eventMenu of event.eventMenus) {
      const menu = eventMenu.menu;
      if (!menu) {
        throw new Error(`Meni ${eventMenu.menuName} više nije dostupan za generisanje proizvodnje.`);
      }

      for (const menuRecipe of menu.menuRecipes) {
        const recipe = menuRecipe.recipe;
        const requiredQuantity = toNumber(menuRecipe.servingsPerGuest) * eventMenu.guestCount;
        const costPerPortion = calculateRecipeCostPerPortion(recipe);
        const existing = lineMap.get(recipe.id) ?? {
          recipeId: recipe.id,
          recipeCode: recipe.code,
          recipeName: recipe.name,
          unit: recipe.unit ?? "porcija",
          requiredQuantity: 0,
          foodCost: 0,
          menuSources: [],
        };

        existing.requiredQuantity += requiredQuantity;
        existing.foodCost += costPerPortion * requiredQuantity;
        existing.menuSources.push({
          menuId: menu.id,
          menuCode: eventMenu.menuCode,
          menuName: eventMenu.menuName,
          menuType: eventMenu.menuType ?? "",
          guestCount: eventMenu.guestCount,
          requiredQuantity,
        });
        lineMap.set(recipe.id, existing);
      }
    }

    if (lineMap.size === 0) {
      throw new Error("Nijedna receptura nije pronađena u dodijeljenim menijima događaja.");
    }

    return prisma.$transaction(async (tx) => {
      const existingPlan = await tx.productionPlan.findUnique({ where: { eventId } });
      if (existingPlan) {
        throw new Error("Za odabrani događaj već postoji plan proizvodnje.");
      }

      const number = await getNextProductionNumberFromDatabase(tx);
      const plan = await tx.productionPlan.create({
        data: {
          number,
          status: "Planirano",
          eventId,
          lines: {
            create: [...lineMap.values()].map((line) => ({
              recipeId: line.recipeId,
              requiredQuantity: line.requiredQuantity,
              unit: line.unit,
              foodCost: line.foodCost,
              menuSources: {
                create: line.menuSources.map((source) => ({
                  menuId: source.menuId,
                  menuCode: source.menuCode,
                  menuName: source.menuName,
                  menuType: source.menuType,
                  guestCount: source.guestCount,
                  requiredQuantity: source.requiredQuantity,
                })),
              },
            })),
          },
        },
      });

      return plan;
    });
  },

  async updateStatus(id: string, status: ProductionStatus) {
    return prisma.productionPlan.update({
      where: { id },
      data: { status },
    });
  },

  async remove(id: string) {
    return prisma.productionPlan.delete({ where: { id } });
  },

  async listTimelineEntries() {
    const plans = await prisma.productionPlan.findMany({
      include: {
        event: true,
        _count: { select: { lines: true } },
      },
      orderBy: [{ event: { date: "asc" } }, { createdAt: "asc" }],
    });

    return plans.map((plan) => ({
      id: plan.id,
      time: toDateInput(plan.event.date),
      title: plan.number,
      description: `${plan.event.name} · ${plan._count.lines} receptura`,
      taskId: plan.id,
      status: toStatus(plan.status),
    }));
  },
};

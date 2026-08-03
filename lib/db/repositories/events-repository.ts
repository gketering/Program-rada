import type { EventStatus as PrismaEventStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import type { CateringEvent, EventMenuAssignment, EventServices, EventStatus, EventType } from "@/types/event";

type EventMetadata = {
  city?: string;
  services?: EventServices;
  uiStatus?: EventStatus;
};

type ActiveMenuRecord = {
  id: string;
  code: string;
  name: string;
  type: string;
  pricePerPerson: number;
  foodCostPerGuest: number;
};

const eventTypes: EventType[] = [
  "Svadba",
  "Krštenje",
  "Rođendan",
  "Firma",
  "Privatni događaj",
  "Slava",
  "Ostalo",
];

const eventStatuses: EventStatus[] = [
  "Ponuda",
  "Čeka avans",
  "Avans primljen",
  "Potvrđeno",
  "U toku",
  "Završeno",
  "Otkazano",
];

function toNumber(value: Prisma.Decimal | number | null | undefined) {
  return Number(value ?? 0);
}

function parseMetadata(value: Prisma.JsonValue | null): EventMetadata {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as EventMetadata;
}

function toDbStatus(status: EventStatus): PrismaEventStatus {
  if (status === "Ponuda") return "OFFER";
  if (status === "Čeka avans") return "WAITING_ADVANCE";
  if (status === "Avans primljen") return "ADVANCE";
  if (status === "Potvrđeno") return "CONFIRMED";
  if (status === "U toku") return "CONFIRMED";
  if (status === "Završeno") return "COMPLETED";
  return "CANCELED";
}

function toUiStatus(status: PrismaEventStatus, metadata: EventMetadata): EventStatus {
  if (metadata.uiStatus && eventStatuses.includes(metadata.uiStatus)) {
    return metadata.uiStatus;
  }

  if (status === "OFFER" || status === "DRAFT") return "Ponuda";
  if (status === "WAITING_ADVANCE") return "Čeka avans";
  if (status === "ADVANCE") return "Avans primljen";
  if (status === "CONFIRMED") return "Potvrđeno";
  if (status === "COMPLETED") return "Završeno";
  return "Otkazano";
}

function toUiType(type: string): EventType {
  if (eventTypes.includes(type as EventType)) {
    return type as EventType;
  }

  if (type === "Korporativni događaj") return "Firma";
  if (type === "Privatna večera") return "Privatni događaj";
  return "Ostalo";
}

function toDateInput(value: Date) {
  return value.toISOString().slice(0, 10);
}

function toMenuAssignment(eventMenu: {
  id: string;
  menuId: string | null;
  menuCode: string;
  menuName: string;
  menuType: string | null;
  guestCount: number;
  pricePerGuest: Prisma.Decimal | number;
  foodCostPerGuest: Prisma.Decimal | number;
  totalSellingValue: Prisma.Decimal | number;
  totalFoodCost: Prisma.Decimal | number;
  expectedGrossProfit: Prisma.Decimal | number;
}): EventMenuAssignment {
  return {
    id: eventMenu.id,
    menuId: eventMenu.menuId,
    menuCode: eventMenu.menuCode,
    menuName: eventMenu.menuName,
    menuType: eventMenu.menuType ?? "",
    guestCount: eventMenu.guestCount,
    pricePerGuest: toNumber(eventMenu.pricePerGuest),
    foodCostPerGuest: toNumber(eventMenu.foodCostPerGuest),
    totalSellingValue: toNumber(eventMenu.totalSellingValue),
    totalFoodCost: toNumber(eventMenu.totalFoodCost),
    expectedGrossProfit: toNumber(eventMenu.expectedGrossProfit),
  };
}

function buildLegacyMenuSummary(menuAssignments: EventMenuAssignment[]) {
  return menuAssignments.map((assignment) => `${assignment.menuName} (${assignment.guestCount} gostiju)`).join(", ");
}

function calculateEventFinancials(menuAssignments: EventMenuAssignment[]) {
  const guestCount = menuAssignments.reduce((sum, assignment) => sum + assignment.guestCount, 0);
  const totalValue = menuAssignments.reduce((sum, assignment) => sum + assignment.totalSellingValue, 0);
  const totalFoodCost = menuAssignments.reduce((sum, assignment) => sum + assignment.totalFoodCost, 0);
  const expectedGrossProfit = totalValue - totalFoodCost;

  return {
    guestCount,
    totalValue,
    totalFoodCost,
    expectedGrossProfit,
    foodCostPercent: totalValue > 0 ? (totalFoodCost / totalValue) * 100 : 0,
  };
}

type EventRecord = Prisma.EventGetPayload<{ include: { client: true; eventMenus: true } }>;

function toCateringEvent(event: EventRecord): CateringEvent {
  const metadata = parseMetadata(event.metadata);
  const services = metadata.services ?? {
    food: false,
    drinks: false,
    waiters: false,
    equipment: false,
    delivery: false,
  };

  const menus = event.eventMenus.map(toMenuAssignment);
  const menuFinancials = calculateEventFinancials(menus);
  const guestCount = event.guestCount;
  const totalValue = menus.length > 0 ? menuFinancials.totalValue : toNumber(event.totalValue);
  const foodCost = menus.length > 0 ? menuFinancials.totalFoodCost : toNumber(event.foodCost);
  const expectedGrossProfit = menus.length > 0 ? menuFinancials.expectedGrossProfit : totalValue - foodCost;
  const foodCostPercent = totalValue > 0 ? (foodCost / totalValue) * 100 : 0;
  const remainingAmount = Math.max(0, totalValue - toNumber(event.advancePaid));

  return {
    id: event.id,
    clientId: event.clientId ?? "",
    clientName: event.client?.name ?? "",
    name: event.name,
    type: toUiType(event.type),
    status: toUiStatus(event.status, metadata),
    date: toDateInput(event.date),
    startTime: event.startTime ?? "",
    endTime: event.endTime ?? "",
    location: event.location ?? "",
    venueName: event.location ?? "",
    address: event.address ?? "",
    city: metadata.city ?? "",
    phone: event.client?.phone ?? "",
    email: event.client?.email ?? "",
    guestCount,
    totalValue,
    advancePaid: toNumber(event.advancePaid),
    remainingAmount,
    expectedGrossProfit,
    foodCostPercent,
    menuCount: menus.length,
    services,
    notes: event.notes ?? "",
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
    menus,
    menu: menus.length > 0 ? buildLegacyMenuSummary(menus) : event.menuSummary ?? "",
    drinks: event.drinksSummary ?? "",
    waiters: event.staffCount,
    staffNotes: event.staffNotes ?? "",
    equipment: event.equipmentNotes ?? "",
    foodCost,
  };
}

function buildMetadata(input: {
  city: string;
  status: EventStatus;
  services: EventServices;
}): Prisma.JsonObject {
  return {
    city: input.city,
    uiStatus: input.status,
    services: input.services,
  };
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

function calculateMenuFoodCostPerGuest(menu: Prisma.MenuGetPayload<{
  include: {
    menuRecipes: {
      include: {
        recipe: {
          include: {
            ingredients: true;
          };
        };
      };
    };
  };
}>) {
  return menu.menuRecipes.reduce((sum, menuRecipe) => {
    const costPerPortion = calculateRecipeCostPerPortion(menuRecipe.recipe);
    return sum + costPerPortion * toNumber(menuRecipe.servingsPerGuest);
  }, 0);
}

async function listActiveMenus(): Promise<ActiveMenuRecord[]> {
  const menus = await prisma.menu.findMany({
    where: { status: "ACTIVE" },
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
    orderBy: { name: "asc" },
  });

  return menus.map((menu) => ({
    id: menu.id,
    code: menu.code,
    name: menu.name,
    type: menu.type ?? "",
    pricePerPerson: toNumber(menu.pricePerPerson),
    foodCostPerGuest: calculateMenuFoodCostPerGuest(menu),
  }));
}

function createAssignmentSnapshot(menu: ActiveMenuRecord, guestCount: number): EventMenuAssignment {
  const totalSellingValue = menu.pricePerPerson * guestCount;
  const totalFoodCost = menu.foodCostPerGuest * guestCount;

  return {
    id: `${menu.id}-${guestCount}`,
    menuId: menu.id,
    menuCode: menu.code,
    menuName: menu.name,
    menuType: menu.type,
    guestCount,
    pricePerGuest: menu.pricePerPerson,
    foodCostPerGuest: menu.foodCostPerGuest,
    totalSellingValue,
    totalFoodCost,
    expectedGrossProfit: totalSellingValue - totalFoodCost,
  };
}

export type EventClientOption = {
  id: string;
  name: string;
  company: string;
};

export type EventMenuOption = {
  id: string;
  code: string;
  name: string;
  type: string;
  pricePerPerson: number;
  foodCostPerGuest: number;
};

export type EventMenuInput = {
  menuId: string;
  guestCount: number;
};

export type UpsertEventInput = {
  id?: string;
  clientId: string;
  name: string;
  type: EventType;
  status: EventStatus;
  date: string;
  startTime: string;
  endTime: string;
  venueName: string;
  address: string;
  city: string;
  guestCount: number;
  totalAmount: number;
  advancePayment: number;
  services: EventServices;
  notes: string;
  menuAssignments: EventMenuInput[];
};

export type EventsListInput = {
  search?: string;
  status?: EventStatus | "Svi";
  type?: EventType | "Svi";
  page?: number;
  pageSize?: number;
  sort?: "dateDesc" | "dateAsc" | "totalDesc" | "totalAsc" | "newest";
};

export type EventsListResult = {
  events: CateringEvent[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type DashboardOverview = {
  upcomingEvents: CateringEvent[];
  todayEvents: CateringEvent[];
  recentActivity: CateringEvent[];
  pendingAdvanceCount: number;
};

function buildSort(sort: EventsListInput["sort"]): Prisma.EventOrderByWithRelationInput[] {
  if (sort === "dateAsc") {
    return [{ date: "asc" }, { createdAt: "desc" }];
  }

  if (sort === "totalDesc") {
    return [{ totalValue: "desc" }, { createdAt: "desc" }];
  }

  if (sort === "totalAsc") {
    return [{ totalValue: "asc" }, { createdAt: "desc" }];
  }

  if (sort === "newest") {
    return [{ createdAt: "desc" }];
  }

  return [{ date: "desc" }, { createdAt: "desc" }];
}

export const eventsRepository = {
  async getDashboardOverview(): Promise<DashboardOverview> {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);

    const nextThirtyDays = new Date(todayStart);
    nextThirtyDays.setDate(nextThirtyDays.getDate() + 30);

    const [upcomingEvents, todayEvents, recentActivity, pendingAdvanceCount] = await Promise.all([
      prisma.event.findMany({
        where: {
          date: {
            gte: todayStart,
            lt: nextThirtyDays,
          },
          status: {
            notIn: ["COMPLETED", "CANCELED"],
          },
        },
        include: { client: true, eventMenus: true },
        orderBy: [{ date: "asc" }, { createdAt: "desc" }],
        take: 4,
      }),
      prisma.event.findMany({
        where: {
          date: {
            gte: todayStart,
            lt: tomorrowStart,
          },
          status: {
            not: "CANCELED",
          },
        },
        include: { client: true, eventMenus: true },
        orderBy: [{ startTime: "asc" }, { createdAt: "asc" }],
      }),
      prisma.event.findMany({
        include: { client: true, eventMenus: true },
        orderBy: [{ updatedAt: "desc" }],
        take: 5,
      }),
      prisma.event.count({
        where: {
          status: "WAITING_ADVANCE",
        },
      }),
    ]);

    return {
      upcomingEvents: upcomingEvents.map(toCateringEvent),
      todayEvents: todayEvents.map(toCateringEvent),
      recentActivity: recentActivity.map(toCateringEvent),
      pendingAdvanceCount,
    };
  },

  async listPaginated(input: EventsListInput = {}): Promise<EventsListResult> {
    const search = input.search?.trim() ?? "";
    const pageSize = Math.max(1, Math.min(input.pageSize ?? 10, 100));
    const page = Math.max(1, input.page ?? 1);
    const skip = (page - 1) * pageSize;

    const statusFilter = input.status && input.status !== "Svi" ? toDbStatus(input.status) : undefined;
    const typeFilter = input.type && input.type !== "Svi" ? input.type : undefined;

    const where: Prisma.EventWhereInput = {
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(typeFilter ? { type: typeFilter } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { type: { contains: search, mode: "insensitive" } },
              { location: { contains: search, mode: "insensitive" } },
              { address: { contains: search, mode: "insensitive" } },
              { client: { name: { contains: search, mode: "insensitive" } } },
            ],
          }
        : {}),
    };

    const [total, events] = await prisma.$transaction([
      prisma.event.count({ where }),
      prisma.event.findMany({
        where,
        include: { client: true, eventMenus: true },
        orderBy: buildSort(input.sort),
        skip,
        take: pageSize,
      }),
    ]);

    return {
      events: events.map(toCateringEvent),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  async getById(id: string) {
    const event = await prisma.event.findUnique({
      where: { id },
      include: { client: true, eventMenus: true },
    });

    if (!event) return null;
    return toCateringEvent(event);
  },

  async create(input: UpsertEventInput) {
    const activeMenus = await listActiveMenus();
    const activeMenuMap = new Map(activeMenus.map((menu) => [menu.id, menu]));
    const menuAssignments = input.menuAssignments.map((assignment) => {
      const menu = activeMenuMap.get(assignment.menuId);
      if (!menu) {
        throw new Error("Odabrani meni nije pronađen ili nije aktivan.");
      }
      return createAssignmentSnapshot(menu, assignment.guestCount);
    });

    const totals = calculateEventFinancials(menuAssignments);
    const count = await prisma.event.count();
    const code = `EVT-${String(count + 1).padStart(4, "0")}`;

    const created = await prisma.event.create({
      data: {
        code,
        name: input.name,
        type: input.type,
        status: toDbStatus(input.status),
        date: new Date(`${input.date}T12:00:00.000Z`),
        startTime: input.startTime || null,
        endTime: input.endTime || null,
        location: input.venueName,
        address: input.address,
        guestCount: input.guestCount,
        menuSummary: buildLegacyMenuSummary(menuAssignments),
        totalValue: totals.totalValue,
        advancePaid: input.advancePayment,
        foodCost: totals.totalFoodCost,
        notes: input.notes,
        metadata: buildMetadata({
          city: input.city,
          status: input.status,
          services: input.services,
        }),
        clientId: input.clientId,
        eventMenus: {
          create: menuAssignments.map((assignment) => ({
            menuId: assignment.menuId,
            menuCode: assignment.menuCode,
            menuName: assignment.menuName,
            menuType: assignment.menuType,
            guestCount: assignment.guestCount,
            pricePerGuest: assignment.pricePerGuest,
            foodCostPerGuest: assignment.foodCostPerGuest,
            totalSellingValue: assignment.totalSellingValue,
            totalFoodCost: assignment.totalFoodCost,
            expectedGrossProfit: assignment.expectedGrossProfit,
          })),
        },
      },
      include: { client: true, eventMenus: true },
    });

    return toCateringEvent(created);
  },

  async update(id: string, input: UpsertEventInput) {
    const activeMenus = await listActiveMenus();
    const activeMenuMap = new Map(activeMenus.map((menu) => [menu.id, menu]));
    const menuAssignments = input.menuAssignments.map((assignment) => {
      const menu = activeMenuMap.get(assignment.menuId);
      if (!menu) {
        throw new Error("Odabrani meni nije pronađen ili nije aktivan.");
      }
      return createAssignmentSnapshot(menu, assignment.guestCount);
    });

    const totals = calculateEventFinancials(menuAssignments);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.eventMenu.deleteMany({ where: { eventId: id } });

      return tx.event.update({
        where: { id },
        data: {
          name: input.name,
          type: input.type,
          status: toDbStatus(input.status),
          date: new Date(`${input.date}T12:00:00.000Z`),
          startTime: input.startTime || null,
          endTime: input.endTime || null,
          location: input.venueName,
          address: input.address,
          guestCount: input.guestCount,
          menuSummary: buildLegacyMenuSummary(menuAssignments),
          totalValue: totals.totalValue,
          advancePaid: input.advancePayment,
          foodCost: totals.totalFoodCost,
          notes: input.notes,
          metadata: buildMetadata({
            city: input.city,
            status: input.status,
            services: input.services,
          }),
          clientId: input.clientId,
          eventMenus: {
            create: menuAssignments.map((assignment) => ({
              menuId: assignment.menuId,
              menuCode: assignment.menuCode,
              menuName: assignment.menuName,
              menuType: assignment.menuType,
              guestCount: assignment.guestCount,
              pricePerGuest: assignment.pricePerGuest,
              foodCostPerGuest: assignment.foodCostPerGuest,
              totalSellingValue: assignment.totalSellingValue,
              totalFoodCost: assignment.totalFoodCost,
              expectedGrossProfit: assignment.expectedGrossProfit,
            })),
          },
        },
        include: { client: true, eventMenus: true },
      });
    });

    return toCateringEvent(updated);
  },

  remove(id: string) {
    return prisma.event.delete({ where: { id } });
  },

  async listClientOptions(): Promise<EventClientOption[]> {
    const clients = await prisma.client.findMany({
      select: {
        id: true,
        name: true,
        company: true,
      },
      orderBy: { name: "asc" },
    });

    return clients.map((client) => ({
      id: client.id,
      name: client.name,
      company: client.company ?? "",
    }));
  },

  async listMenuOptions(): Promise<EventMenuOption[]> {
    return listActiveMenus();
  },
};

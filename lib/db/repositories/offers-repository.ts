import type { OfferStatus as PrismaOfferStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export type OfferUiStatus = "Nacrt" | "Poslano" | "Prihvaćeno" | "Odbijeno" | "Isteklo";
export type OfferItemSection = "GENERAL" | "FOOD" | "DRINKS" | "WAITERS" | "EQUIPMENT" | "TRANSPORT";

export type OfferMenuRecipeSnapshot = {
  recipeId: string;
  name: string;
  category: string;
  displayOrder: number;
};

export type OfferSelectedMenuSnapshot = {
  menuId: string;
  menuName: string;
  menuType: string;
  guestCount: number;
  pricePerGuest: number;
  total: number;
  recipes: OfferMenuRecipeSnapshot[];
};

export type OfferMenuOption = {
  id: string;
  name: string;
  type: string;
  pricePerGuest: number;
  recipes: OfferMenuRecipeSnapshot[];
};

export type OfferLineItem = {
  id: string;
  section: OfferItemSection;
  name: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
};

type OfferMetadata = {
  validUntil?: string;
  items?: OfferLineItem[];
  selectedMenus?: OfferSelectedMenuSnapshot[];
  summary?: {
    menuTotal?: number;
    subtotal: number;
    discount: number;
    total: number;
    advanceSuggestion: number;
    remaining: number;
  };
};

export type OfferRecord = {
  id: string;
  number: string;
  date: string;
  validUntil: string;
  clientId: string;
  clientName: string;
  eventId: string;
  eventName: string;
  guestCount: number;
  notes: string;
  status: OfferUiStatus;
  selectedMenus: OfferSelectedMenuSnapshot[];
  items: OfferLineItem[];
  menuTotal: number;
  subtotal: number;
  discount: number;
  total: number;
  advanceSuggestion: number;
  remaining: number;
  createdAt: string;
  updatedAt: string;
};

export type OffersListInput = {
  search?: string;
  status?: "Svi" | OfferUiStatus;
  page?: number;
  pageSize?: number;
};

export type OffersListResult = {
  offers: OfferRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type UpsertOfferInput = {
  clientId: string;
  eventId?: string;
  eventName?: string;
  guestCount: number;
  date: string;
  validUntil: string;
  notes: string;
  selectedMenus: OfferSelectedMenuSnapshot[];
  items: OfferLineItem[];
  discount: number;
  advanceSuggestion: number;
  status?: Exclude<OfferUiStatus, "Isteklo">;
};

export type OfferClientOption = {
  id: string;
  name: string;
  company: string;
};

export type OfferEventOption = {
  id: string;
  name: string;
  date: string;
  clientId: string;
  guestCount: number;
};

function parseMetadata(value: Prisma.JsonValue | null): OfferMetadata {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as OfferMetadata;
}

function normalizeSelectedMenus(input: OfferSelectedMenuSnapshot[] | undefined): OfferSelectedMenuSnapshot[] {
  if (!Array.isArray(input)) return [];

  return input
    .map((menu) => {
      const guestCount = Math.max(1, Number(menu.guestCount) || 1);
      const pricePerGuest = Number((Number(menu.pricePerGuest) || 0).toFixed(2));
      const total = Number((guestCount * pricePerGuest).toFixed(2));
      const recipes = Array.isArray(menu.recipes)
        ? [...menu.recipes]
            .sort((left, right) => left.displayOrder - right.displayOrder)
            .map((recipe) => ({
              recipeId: String(recipe.recipeId || ""),
              name: String(recipe.name || "").trim(),
              category: String(recipe.category || "").trim(),
              displayOrder: Number(recipe.displayOrder) || 0,
            }))
            .filter((recipe) => recipe.name.length > 0)
        : [];

      return {
        menuId: String(menu.menuId || ""),
        menuName: String(menu.menuName || "").trim(),
        menuType: String(menu.menuType || "").trim(),
        guestCount,
        pricePerGuest,
        total,
        recipes,
      };
    })
    .filter((menu) => menu.menuId.length > 0 && menu.menuName.length > 0);
}

function toIsoDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

function toDbStatus(status: Exclude<OfferUiStatus, "Isteklo">): PrismaOfferStatus {
  if (status === "Poslano") return "SENT";
  if (status === "Prihvaćeno") return "ACCEPTED";
  if (status === "Odbijeno") return "REJECTED";
  return "DRAFT";
}

function isExpired(status: PrismaOfferStatus, validUntil: string | undefined) {
  if (!validUntil) return false;
  if (status === "ACCEPTED" || status === "REJECTED") return false;
  const today = new Date();
  const nowDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  return validUntil < nowDate;
}

function toUiStatus(status: PrismaOfferStatus, validUntil?: string): OfferUiStatus {
  if (isExpired(status, validUntil)) return "Isteklo";
  if (status === "SENT" || status === "NEGOTIATION") return "Poslano";
  if (status === "ACCEPTED") return "Prihvaćeno";
  if (status === "REJECTED") return "Odbijeno";
  return "Nacrt";
}

function ensureTotals(items: OfferLineItem[], discount: number, advanceSuggestion: number, selectedMenus: OfferSelectedMenuSnapshot[] = []) {
  const normalizedItems = items.map((item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unitPrice) || 0;
    return {
      ...item,
      quantity,
      unitPrice,
      total: Number((quantity * unitPrice).toFixed(2)),
    };
  });
  const menuTotal = Number(selectedMenus.reduce((sum, menu) => sum + menu.total, 0).toFixed(2));
  const subtotal = Number((normalizedItems.reduce((sum, item) => sum + item.total, 0) + menuTotal).toFixed(2));
  const boundedDiscount = Math.max(0, Number(discount) || 0);
  const total = Number(Math.max(0, subtotal - boundedDiscount).toFixed(2));
  const boundedAdvance = Number(Math.max(0, advanceSuggestion || 0).toFixed(2));
  const remaining = Number(Math.max(0, total - boundedAdvance).toFixed(2));

  return {
    items: normalizedItems,
    menuTotal,
    subtotal,
    discount: boundedDiscount,
    total,
    advanceSuggestion: boundedAdvance,
    remaining,
  };
}

function toOfferRecord(
  offer: Prisma.OfferGetPayload<{ include: { client: true; event: true } }>,
): OfferRecord {
  const metadata = parseMetadata(offer.metadata);
  const selectedMenus = normalizeSelectedMenus(metadata.selectedMenus);
  const items = Array.isArray(metadata.items) ? metadata.items : [];
  const totals = ensureTotals(
    items,
    Number(metadata.summary?.discount ?? offer.discount ?? 0),
    Number(metadata.summary?.advanceSuggestion ?? offer.advance ?? 0),
    selectedMenus,
  );
  const validUntil = metadata.validUntil ?? toIsoDate(offer.date);

  return {
    id: offer.id,
    number: offer.number,
    date: toIsoDate(offer.date),
    validUntil,
    clientId: offer.clientId ?? "",
    clientName: offer.client?.name ?? "Nije uneseno",
    eventId: offer.eventId ?? "",
    eventName: offer.event?.name ?? offer.location ?? "Nije uneseno",
    guestCount: offer.guestCount,
    notes: offer.notes ?? "",
    status: toUiStatus(offer.status, validUntil),
    selectedMenus,
    items: totals.items,
    menuTotal: totals.menuTotal,
    subtotal: totals.subtotal,
    discount: totals.discount,
    total: totals.total,
    advanceSuggestion: totals.advanceSuggestion,
    remaining: totals.remaining,
    createdAt: offer.createdAt.toISOString(),
    updatedAt: offer.updatedAt.toISOString(),
  };
}

async function getNextOfferNumber(date: Date) {
  const year = date.getFullYear();
  const prefix = `PON-${year}-`;

  const last = await prisma.offer.findFirst({
    where: {
      number: {
        startsWith: prefix,
      },
    },
    orderBy: {
      number: "desc",
    },
    select: {
      number: true,
    },
  });

  const sequence = last?.number ? Number(last.number.slice(prefix.length)) : 0;
  const nextSequence = Number.isFinite(sequence) ? sequence + 1 : 1;
  return `${prefix}${String(nextSequence).padStart(4, "0")}`;
}

export const offersRepository = {
  async listPaginated(input: OffersListInput = {}): Promise<OffersListResult> {
    const search = input.search?.trim() ?? "";
    const pageSize = Math.max(1, Math.min(input.pageSize ?? 10, 100));
    const page = Math.max(1, input.page ?? 1);

    if (input.status === "Isteklo") {
      const candidates = await prisma.offer.findMany({
        where: {
          status: {
            in: ["DRAFT", "SENT", "NEGOTIATION"],
          },
          ...(search
            ? {
                OR: [
                  { number: { contains: search, mode: "insensitive" } },
                  { location: { contains: search, mode: "insensitive" } },
                  { client: { name: { contains: search, mode: "insensitive" } } },
                  { event: { name: { contains: search, mode: "insensitive" } } },
                ],
              }
            : {}),
        },
        include: { client: true, event: true },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      });

      const expired = candidates
        .map(toOfferRecord)
        .filter((offer) => offer.status === "Isteklo");

      const total = expired.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const start = (page - 1) * pageSize;

      return {
        offers: expired.slice(start, start + pageSize),
        total,
        page,
        pageSize,
        totalPages,
      };
    }

    const statusFilter = input.status && input.status !== "Svi" ? toDbStatus(input.status) : undefined;
    const where: Prisma.OfferWhereInput = {
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(search
        ? {
            OR: [
              { number: { contains: search, mode: "insensitive" } },
              { location: { contains: search, mode: "insensitive" } },
              { client: { name: { contains: search, mode: "insensitive" } } },
              { event: { name: { contains: search, mode: "insensitive" } } },
            ],
          }
        : {}),
    };

    const skip = (page - 1) * pageSize;

    const [total, offers] = await prisma.$transaction([
      prisma.offer.count({ where }),
      prisma.offer.findMany({
        where,
        include: { client: true, event: true },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        skip,
        take: pageSize,
      }),
    ]);

    return {
      offers: offers.map(toOfferRecord),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  async getById(id: string) {
    const offer = await prisma.offer.findUnique({
      where: { id },
      include: { client: true, event: true },
    });

    if (!offer) return null;
    return toOfferRecord(offer);
  },

  async listClientOptions(): Promise<OfferClientOption[]> {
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

  async listEventOptions(input: { clientId?: string } = {}): Promise<OfferEventOption[]> {
    const events = await prisma.event.findMany({
      where: {
        ...(input.clientId ? { clientId: input.clientId } : {}),
      },
      select: {
        id: true,
        name: true,
        date: true,
        clientId: true,
        guestCount: true,
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: 200,
    });

    return events.map((event) => ({
      id: event.id,
      name: event.name,
      date: toIsoDate(event.date),
      clientId: event.clientId ?? "",
      guestCount: event.guestCount,
    }));
  },

  async listActiveMenuOptions(): Promise<OfferMenuOption[]> {
    const menus = await prisma.menu.findMany({
      where: { status: "ACTIVE" },
      select: {
        id: true,
        name: true,
        type: true,
        pricePerPerson: true,
        menuRecipes: {
          select: {
            displayOrder: true,
            recipe: {
              select: {
                id: true,
                name: true,
                category: true,
              },
            },
          },
          orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
        },
      },
      orderBy: [{ name: "asc" }, { createdAt: "asc" }],
    });

    return menus.map((menu) => ({
      id: menu.id,
      name: menu.name,
      type: menu.type ?? "Bez tipa",
      pricePerGuest: Number(menu.pricePerPerson ?? 0),
      recipes: menu.menuRecipes.map((menuRecipe) => ({
        recipeId: menuRecipe.recipe.id,
        name: menuRecipe.recipe.name,
        category: menuRecipe.recipe.category ?? "",
        displayOrder: menuRecipe.displayOrder,
      })),
    }));
  },

  async previewNextNumber(date: string) {
    const baseDate = new Date(`${date}T12:00:00.000Z`);
    return getNextOfferNumber(baseDate);
  },

  async create(input: UpsertOfferInput) {
    const selectedMenus = normalizeSelectedMenus(input.selectedMenus);
    const totals = ensureTotals(input.items, input.discount, input.advanceSuggestion, selectedMenus);
    const date = new Date(`${input.date}T12:00:00.000Z`);

    const created = await prisma.offer.create({
      data: {
        number: await getNextOfferNumber(date),
        status: toDbStatus(input.status ?? "Nacrt"),
        type: "CATERING",
        date,
        location: input.eventName ?? null,
        guestCount: input.guestCount,
        menuId: selectedMenus[0]?.menuId ?? null,
        discount: totals.discount,
        advance: totals.advanceSuggestion,
        notes: input.notes,
        metadata: {
          validUntil: input.validUntil,
          items: totals.items,
          selectedMenus,
          summary: {
            menuTotal: totals.menuTotal,
            subtotal: totals.subtotal,
            discount: totals.discount,
            total: totals.total,
            advanceSuggestion: totals.advanceSuggestion,
            remaining: totals.remaining,
          },
        },
        clientId: input.clientId,
        eventId: input.eventId || null,
      },
      include: { client: true, event: true },
    });

    return toOfferRecord(created);
  },

  async update(id: string, input: UpsertOfferInput) {
    const selectedMenus = normalizeSelectedMenus(input.selectedMenus);
    const totals = ensureTotals(input.items, input.discount, input.advanceSuggestion, selectedMenus);
    const date = new Date(`${input.date}T12:00:00.000Z`);

    const updated = await prisma.offer.update({
      where: { id },
      data: {
        status: toDbStatus(input.status ?? "Nacrt"),
        date,
        location: input.eventName ?? null,
        guestCount: input.guestCount,
        menuId: selectedMenus[0]?.menuId ?? null,
        discount: totals.discount,
        advance: totals.advanceSuggestion,
        notes: input.notes,
        metadata: {
          validUntil: input.validUntil,
          items: totals.items,
          selectedMenus,
          summary: {
            menuTotal: totals.menuTotal,
            subtotal: totals.subtotal,
            discount: totals.discount,
            total: totals.total,
            advanceSuggestion: totals.advanceSuggestion,
            remaining: totals.remaining,
          },
        },
        clientId: input.clientId,
        eventId: input.eventId || null,
      },
      include: { client: true, event: true },
    });

    return toOfferRecord(updated);
  },

  async updateStatus(id: string, status: Exclude<OfferUiStatus, "Isteklo">) {
    const updated = await prisma.offer.update({
      where: { id },
      data: { status: toDbStatus(status) },
      include: { client: true, event: true },
    });

    return toOfferRecord(updated);
  },
};

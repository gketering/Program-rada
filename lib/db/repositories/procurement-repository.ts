import { Prisma, ProcurementStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import type { ProductionStatus } from "@/types/production";

export type ProcurementUiStatus = "Nacrt" | "Poslano" | "Primljeno";

export type ProcurementPlanOption = {
  id: string;
  number: string;
  eventName: string;
  eventDate: string;
  clientName: string;
};

export type ProcurementListItem = {
  id: string;
  number: string;
  productionPlanId: string | null;
  productionPlanNumber: string;
  eventName: string;
  supplierName: string;
  status: ProcurementUiStatus;
  createdAt: string;
};

export type ProcurementLineItem = {
  id: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  requiredQuantity: number;
  currentStock: number;
  quantityToPurchase: number;
  unit: string;
  estimatedCost: number;
  unitPrice: number;
};

export type ProcurementRecord = ProcurementListItem & {
  date: string;
  note: string;
  totalAmount: number;
  items: ProcurementLineItem[];
};

export type ProcurementListInput = {
  search?: string;
  status?: ProcurementUiStatus | "Svi";
  page?: number;
  pageSize?: number;
};

export type ProcurementListResult = {
  procurements: ProcurementListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

function toNumber(value: Prisma.Decimal | number | null | undefined) {
  return Number(value ?? 0);
}

function toDateInput(value: Date) {
  return value.toISOString().slice(0, 10);
}

function parseMetadata(value: Prisma.JsonValue | null | undefined) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as {
    uiStatus?: ProcurementUiStatus;
    line?: {
      requiredQuantity?: number;
      currentStock?: number;
      itemCode?: string;
      itemName?: string;
    };
  };
}

function toUiStatus(status: ProcurementStatus, metadata: ReturnType<typeof parseMetadata>): ProcurementUiStatus {
  if (metadata.uiStatus === "Nacrt" || metadata.uiStatus === "Poslano" || metadata.uiStatus === "Primljeno") {
    return metadata.uiStatus;
  }

  if (status === ProcurementStatus.COMPLETED) return "Primljeno";
  return "Nacrt";
}

function toDbStatus(status: ProcurementUiStatus): ProcurementStatus {
  if (status === "Primljeno") return ProcurementStatus.COMPLETED;
  return ProcurementStatus.CREATED;
}

function getNextProcurementNumber(sequence: number) {
  return `NAB-${String(sequence).padStart(4, "0")}`;
}

async function getNextProcurementNumberFromDatabase(tx: Prisma.TransactionClient) {
  const latest = await tx.procurement.findFirst({
    where: { number: { startsWith: "NAB-" } },
    orderBy: { number: "desc" },
    select: { number: true },
  });

  const latestSequence = latest?.number.startsWith("NAB-") ? Number(latest.number.slice(4)) : 0;
  return getNextProcurementNumber(Number.isFinite(latestSequence) ? latestSequence + 1 : 1);
}

function mapListItem(procurement: Prisma.ProcurementGetPayload<{
  include: {
    supplier: true;
    productionPlan: { include: { event: true } };
  };
}>): ProcurementListItem {
  const metadata = parseMetadata(procurement.metadata);
  return {
    id: procurement.id,
    number: procurement.number,
    productionPlanId: procurement.productionPlanId,
    productionPlanNumber: procurement.productionPlan?.number ?? "Bez plana",
    eventName: procurement.productionPlan?.event.name ?? "Nije povezano",
    supplierName: procurement.supplier?.name ?? "Bez dobavljača",
    status: toUiStatus(procurement.status, metadata),
    createdAt: procurement.createdAt.toISOString(),
  };
}

function mapRecord(procurement: Prisma.ProcurementGetPayload<{
  include: {
    supplier: true;
    productionPlan: { include: { event: true } };
    items: { include: { item: true } };
  };
}>): ProcurementRecord {
  const metadata = parseMetadata(procurement.metadata);
  return {
    ...mapListItem(procurement),
    date: toDateInput(procurement.date),
    note: procurement.note ?? "",
    totalAmount: toNumber(procurement.totalAmount),
    items: procurement.items.map((item) => {
      const lineMeta = parseMetadata(item.metadata).line ?? {};
      return {
        id: item.id,
        itemId: item.itemId,
        itemCode: lineMeta.itemCode ?? item.item.code,
        itemName: lineMeta.itemName ?? item.item.name,
        requiredQuantity: Number(lineMeta.requiredQuantity ?? item.quantity),
        currentStock: Number(lineMeta.currentStock ?? 0),
        quantityToPurchase: toNumber(item.quantity),
        unit: item.unit,
        estimatedCost: toNumber(item.total),
        unitPrice: toNumber(item.unitPrice),
      };
    }),
  };
}

async function buildDraftsForProductionPlan(productionPlanId: string) {
  const plan = await prisma.productionPlan.findUnique({
    where: { id: productionPlanId },
    include: {
      event: true,
      lines: {
        include: {
          recipe: {
            include: {
              ingredients: {
                include: {
                  item: {
                    include: {
                      preferredSupplier: true,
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

  if (!plan) {
    throw new Error("Plan proizvodnje nije pronađen.");
  }

  const existing = await prisma.procurement.count({ where: { productionPlanId } });
  if (existing > 0) {
    throw new Error("Za odabrani plan proizvodnje već postoji generisana nabavka.");
  }

  const grouped = new Map<string, {
    supplierId: string | null;
    supplierName: string;
    lines: ProcurementLineItem[];
  }>();

  for (const line of plan.lines) {
    for (const ingredient of line.recipe.ingredients) {
      const lineRequiredQuantity = toNumber(line.requiredQuantity);
      const recipeYield = toNumber(line.recipe.yield);
      const ingredientQuantity = toNumber(ingredient.quantity);
      const requiredQuantity = recipeYield > 0 ? (lineRequiredQuantity / recipeYield) * ingredientQuantity : 0;
      const currentStock = toNumber(ingredient.item.currentStock);
      const quantityToPurchase = Math.max(0, requiredQuantity - currentStock);

      if (quantityToPurchase <= 0) {
        continue;
      }

      const supplierId = ingredient.item.preferredSupplierId ?? null;
      const supplierName = ingredient.item.preferredSupplier?.name ?? "Bez dobavljača";
      const key = supplierId ?? "no-supplier";
      const group = grouped.get(key) ?? {
        supplierId,
        supplierName,
        lines: [],
      };

      const existingLine = group.lines.find((entry) => entry.itemId === ingredient.itemId);
      const estimatedCost = quantityToPurchase * toNumber(ingredient.item.purchasePrice);
      if (existingLine) {
        existingLine.requiredQuantity += requiredQuantity;
        existingLine.quantityToPurchase += quantityToPurchase;
        existingLine.estimatedCost += estimatedCost;
        continue;
      }

      group.lines.push({
        id: `${ingredient.itemId}-${line.id}`,
        itemId: ingredient.itemId,
        itemCode: ingredient.item.code,
        itemName: ingredient.item.name,
        requiredQuantity,
        currentStock,
        quantityToPurchase,
        unit: ingredient.item.unit,
        estimatedCost,
        unitPrice: toNumber(ingredient.item.purchasePrice),
      });
      grouped.set(key, group);
    }
  }

  return { plan, drafts: [...grouped.values()].filter((group) => group.lines.length > 0) };
}

export const procurementRepository = {
  async list(input: ProcurementListInput = {}): Promise<ProcurementListResult> {
    const search = input.search?.trim() ?? "";
    const pageSize = Math.max(1, Math.min(input.pageSize ?? 10, 100));
    const page = Math.max(1, input.page ?? 1);
    const skip = (page - 1) * pageSize;

    const where: Prisma.ProcurementWhereInput = {
      ...(input.status && input.status !== "Svi" ? { status: toDbStatus(input.status) } : {}),
      ...(search ? {
        OR: [
          { number: { contains: search, mode: "insensitive" } },
          { supplier: { name: { contains: search, mode: "insensitive" } } },
          { productionPlan: { number: { contains: search, mode: "insensitive" } } },
          { productionPlan: { event: { name: { contains: search, mode: "insensitive" } } } },
        ],
      } : {}),
    };

    const [total, procurements] = await prisma.$transaction([
      prisma.procurement.count({ where }),
      prisma.procurement.findMany({
        where,
        include: {
          supplier: true,
          productionPlan: { include: { event: true } },
        },
        orderBy: [{ createdAt: "desc" }],
        skip,
        take: pageSize,
      }),
    ]);

    return {
      procurements: procurements.map(mapListItem),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  async getById(id: string) {
    const procurement = await prisma.procurement.findUnique({
      where: { id },
      include: {
        supplier: true,
        productionPlan: { include: { event: true } },
        items: { include: { item: true } },
      },
    });

    if (!procurement) return null;
    return mapRecord(procurement);
  },

  async listProductionPlanOptions(): Promise<ProcurementPlanOption[]> {
    const plans = await prisma.productionPlan.findMany({
      where: {
        procurements: { none: {} },
      },
      include: {
        event: { include: { client: true } },
      },
      orderBy: [{ createdAt: "desc" }],
    });

    return plans.map((plan) => ({
      id: plan.id,
      number: plan.number,
      eventName: plan.event.name,
      eventDate: toDateInput(plan.event.date),
      clientName: plan.event.client?.name ?? "Nije uneseno",
    }));
  },

  async previewFromProductionPlan(productionPlanId: string) {
    return buildDraftsForProductionPlan(productionPlanId);
  },

  async createFromProductionPlan(productionPlanId: string) {
    const { plan, drafts } = await buildDraftsForProductionPlan(productionPlanId);
    if (drafts.length === 0) {
      throw new Error("Nema stavki za nabavku. Trenutno stanje zaliha pokriva sve potrebe plana proizvodnje.");
    }

    return prisma.$transaction(async (tx) => {
      const createdIds: string[] = [];
      for (const draft of drafts) {
        const number = await getNextProcurementNumberFromDatabase(tx);
        const totalAmount = draft.lines.reduce((sum, line) => sum + line.estimatedCost, 0);
        const created = await tx.procurement.create({
          data: {
            number,
            date: new Date(),
            note: `Automatski generisano iz plana ${plan.number}`,
            totalAmount,
            status: ProcurementStatus.CREATED,
            metadata: {
              uiStatus: "Nacrt",
            },
            supplierId: draft.supplierId,
            productionPlanId: productionPlanId,
            items: {
              create: draft.lines.map((line) => ({
                itemId: line.itemId,
                quantity: line.quantityToPurchase,
                unit: line.unit,
                unitPrice: line.unitPrice,
                total: line.estimatedCost,
                metadata: {
                  line: {
                    requiredQuantity: line.requiredQuantity,
                    currentStock: line.currentStock,
                    itemCode: line.itemCode,
                    itemName: line.itemName,
                  },
                },
              })),
            },
          },
        });
        createdIds.push(created.id);
      }

      return createdIds;
    });
  },

  async updateStatus(id: string, status: ProcurementUiStatus) {
    return prisma.procurement.update({
      where: { id },
      data: {
        status: toDbStatus(status),
        metadata: {
          uiStatus: status,
        },
      },
    });
  },
};

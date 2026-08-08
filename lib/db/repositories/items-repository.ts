import { prisma } from "@/lib/db/prisma";
import { Prisma, RecordStatus } from "@prisma/client";

export type UpsertItemInput = {
  id?: string;
  code: string;
  name: string;
  unit: string;
  packageQuantity?: number;
  packageUnit?: string;
  packagePrice?: number;
  netQuantity?: number | null;
  netUnit?: string | null;
  groupId?: string | null;
  purchasePrice: number;
  taxRate: number;
  currentStock?: number;
  minimumStock: number;
  preferredSupplierId?: string | null;
  note?: string;
  status: RecordStatus;
  metadata?: Prisma.InputJsonValue | null;
};

export const itemsRepository = {
  list() {
    return prisma.item.findMany({
      include: { group: true, preferredSupplier: true },
      orderBy: { createdAt: "desc" },
    });
  },
  getById(id: string) {
    return prisma.item.findUnique({
      where: { id },
      include: {
        group: true,
        preferredSupplier: true,
        procurementItems: true,
        recipeIngredients: true,
        inventoryItems: true,
      },
    });
  },
  async upsert(input: UpsertItemInput) {
    const packageQuantity = input.packageQuantity ?? 1;
    const packageUnit = input.packageUnit ?? input.unit;
    const packagePrice = input.packagePrice ?? input.purchasePrice;

    if (input.id) {
      return prisma.item.update({
        where: { id: input.id },
        data: {
          code: input.code,
          name: input.name,
          unit: input.unit,
          packageQuantity,
          packageUnit,
          packagePrice,
          netQuantity: input.netQuantity ?? null,
          netUnit: input.netUnit ?? null,
          groupId: input.groupId ?? null,
          purchasePrice: input.purchasePrice,
          taxRate: input.taxRate,
          currentStock: input.currentStock ?? undefined,
          minimumStock: input.minimumStock,
          preferredSupplierId: input.preferredSupplierId ?? null,
          note: input.note,
          status: input.status,
          metadata: input.metadata ?? undefined,
        },
      });
    }

    return prisma.item.create({
      data: {
        code: input.code,
        name: input.name,
        unit: input.unit,
        packageQuantity,
        packageUnit,
        packagePrice,
        netQuantity: input.netQuantity ?? null,
        netUnit: input.netUnit ?? null,
        groupId: input.groupId ?? null,
        purchasePrice: input.purchasePrice,
        taxRate: input.taxRate,
        currentStock: input.currentStock ?? undefined,
        minimumStock: input.minimumStock,
        preferredSupplierId: input.preferredSupplierId ?? null,
        note: input.note,
        status: input.status,
        metadata: input.metadata ?? undefined,
      },
    });
  },
  remove(id: string) {
    return prisma.item.delete({ where: { id } });
  },
};

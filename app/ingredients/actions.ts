"use server";

import { revalidatePath } from "next/cache";
import { Prisma, RecordStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { itemsRepository } from "@/lib/db/repositories/items-repository";
import { BASE_UNITS, calculateItemPricing } from "@/lib/item-packaging";

const unitEnum = z.enum(BASE_UNITS);

const ingredientSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Naziv artikla je obavezan."),
  groupId: z.string().trim().min(1, "Grupa artikla je obavezna."),
  unit: unitEnum,
  packageQuantity: z.coerce.number().positive("Količina pakovanja mora biti veća od 0."),
  packageUnit: unitEnum,
  packagePrice: z.coerce.number().nonnegative("Nabavna cijena pakovanja ne smije biti negativna."),
  netQuantity: z.union([z.coerce.number().positive("Neto količina mora biti veća od 0."), z.null()]).optional(),
  netUnit: unitEnum.nullable().optional(),
  taxRate: z.coerce.number().min(0, "PDV mora biti između 0 i 100.").max(100, "PDV mora biti između 0 i 100."),
  minimumStock: z.coerce.number().nonnegative("Minimalna zaliha ne smije biti negativna."),
  preferredSupplier: z.string().trim().optional().default(""),
  note: z.string().trim().optional().default(""),
  status: z.enum(["Aktivan", "Neaktivan"]),
}).superRefine((value, ctx) => {
  if (value.netQuantity != null && value.netUnit == null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["netUnit"],
      message: "Odaberite jedinicu za neto količinu.",
    });
  }

  const pricing = calculateItemPricing({
    baseUnit: value.unit,
    packageQuantity: value.packageQuantity,
    packageUnit: value.packageUnit,
    packagePrice: value.packagePrice,
    netQuantity: value.netQuantity ?? null,
    netUnit: value.netUnit ?? null,
  });

  if (!pricing) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["packageUnit"],
      message: "Jedinice pakovanja/neto količine nisu kompatibilne sa baznom jedinicom.",
    });
  }
});

const statusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["Aktivan", "Neaktivan"]),
});

const deleteSchema = z.object({ id: z.string().min(1) });

type ActionState<T> =
  | { ok: true; message: string; data: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

function toFieldErrors(error: z.ZodError) {
  const flattened = error.flatten().fieldErrors;
  return Object.fromEntries(
    Object.entries(flattened)
      .filter(([, messages]) => Array.isArray(messages) && messages.length > 0)
      .map(([field, messages]) => [field, Array.isArray(messages) ? messages[0] ?? "Neispravan unos." : "Neispravan unos."]),
  );
}

function revalidateIngredientPaths(id?: string) {
  revalidatePath("/ingredients");
  revalidatePath("/recipes");
  revalidatePath("/recipes/new");
  if (id) {
    revalidatePath(`/recipes/${id}`);
    revalidatePath(`/recipes/${id}/edit`);
  }
}

function toRecordStatus(status: "Aktivan" | "Neaktivan") {
  return status === "Neaktivan" ? RecordStatus.INACTIVE : RecordStatus.ACTIVE;
}

async function getNextItemCode() {
  const latest = await prisma.item.findFirst({
    where: { code: { startsWith: "ART-" } },
    orderBy: { code: "desc" },
    select: { code: true },
  });

  const latestSequence = latest?.code.startsWith("ART-") ? Number(latest.code.slice(4)) : 0;
  return `ART-${String(Number.isFinite(latestSequence) ? latestSequence + 1 : 1).padStart(4, "0")}`;
}

export async function createItemAction(payload: unknown): Promise<ActionState<{ id: string }>> {
  const parsed = ingredientSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: "Provjerite unesene podatke.", fieldErrors: toFieldErrors(parsed.error) };
  }

  const pricing = calculateItemPricing({
    baseUnit: parsed.data.unit,
    packageQuantity: parsed.data.packageQuantity,
    packageUnit: parsed.data.packageUnit,
    packagePrice: parsed.data.packagePrice,
    netQuantity: parsed.data.netQuantity ?? null,
    netUnit: parsed.data.netUnit ?? null,
  });

  if (!pricing) {
    return { ok: false, message: "Nije moguće izračunati cijenu po baznoj jedinici. Provjerite jedinice i količine." };
  }

  try {
    let createdId = "";

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const code = await getNextItemCode();
        const item = await itemsRepository.upsert({
          code,
          name: parsed.data.name,
          unit: pricing.baseUnit,
          packageQuantity: pricing.packageQuantity,
          packageUnit: pricing.packageUnit,
          packagePrice: pricing.packagePrice,
          netQuantity: pricing.netQuantity,
          netUnit: pricing.netUnit,
          groupId: parsed.data.groupId,
          purchasePrice: pricing.purchasePricePerBaseUnit,
          taxRate: parsed.data.taxRate,
          minimumStock: parsed.data.minimumStock,
          preferredSupplierId: null,
          note: parsed.data.note,
          status: toRecordStatus(parsed.data.status),
          metadata: {
            preferredSupplier: parsed.data.preferredSupplier,
          },
        });

        createdId = item.id;
        break;
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002" && attempt < 2) {
          continue;
        }
        throw error;
      }
    }

    if (!createdId) {
      throw new Error("Kreiranje artikla nije uspjelo.");
    }

    revalidateIngredientPaths(createdId);

    return { ok: true, message: "Artikal je uspješno kreiran.", data: { id: createdId } };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Kreiranje artikla nije uspjelo." };
  }
}

export async function updateItemAction(payload: unknown): Promise<ActionState<{ id: string }>> {
  const parsed = ingredientSchema.safeExtend({ id: z.string().min(1) }).safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: "Provjerite unesene podatke.", fieldErrors: toFieldErrors(parsed.error) };
  }

  const pricing = calculateItemPricing({
    baseUnit: parsed.data.unit,
    packageQuantity: parsed.data.packageQuantity,
    packageUnit: parsed.data.packageUnit,
    packagePrice: parsed.data.packagePrice,
    netQuantity: parsed.data.netQuantity ?? null,
    netUnit: parsed.data.netUnit ?? null,
  });

  if (!pricing) {
    return { ok: false, message: "Nije moguće izračunati cijenu po baznoj jedinici. Provjerite jedinice i količine." };
  }

  try {
    const item = await itemsRepository.upsert({
      id: parsed.data.id,
      code: (await prisma.item.findUnique({ where: { id: parsed.data.id }, select: { code: true } }))?.code ?? `ART-${parsed.data.id.slice(0, 4).toUpperCase()}`,
      name: parsed.data.name,
      unit: pricing.baseUnit,
      packageQuantity: pricing.packageQuantity,
      packageUnit: pricing.packageUnit,
      packagePrice: pricing.packagePrice,
      netQuantity: pricing.netQuantity,
      netUnit: pricing.netUnit,
      groupId: parsed.data.groupId,
      purchasePrice: pricing.purchasePricePerBaseUnit,
      taxRate: parsed.data.taxRate,
      minimumStock: parsed.data.minimumStock,
      preferredSupplierId: null,
      note: parsed.data.note,
      status: toRecordStatus(parsed.data.status),
      metadata: {
        preferredSupplier: parsed.data.preferredSupplier,
      },
    });

    revalidateIngredientPaths(item.id);

    return { ok: true, message: "Artikal je uspješno ažuriran.", data: { id: item.id } };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Ažuriranje artikla nije uspjelo." };
  }
}

export async function toggleItemStatusAction(payload: unknown): Promise<ActionState<{ id: string; status: "Aktivan" | "Neaktivan" }>> {
  const parsed = statusSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: "Status nije validan." };
  }

  try {
    const existing = await prisma.item.findUnique({ where: { id: parsed.data.id } });
    if (!existing) throw new Error("Artikal nije pronađen.");

    const updated = await itemsRepository.upsert({
      id: existing.id,
      code: existing.code,
      name: existing.name,
      unit: existing.unit,
      packageQuantity: Number(existing.packageQuantity ?? 1),
      packageUnit: existing.packageUnit ?? existing.unit,
      packagePrice: Number(existing.packagePrice ?? existing.purchasePrice),
      netQuantity: existing.netQuantity == null ? null : Number(existing.netQuantity),
      netUnit: existing.netUnit,
      groupId: existing.groupId,
      purchasePrice: Number(existing.purchasePrice),
      taxRate: Number(existing.taxRate),
      minimumStock: Number(existing.minimumStock),
      preferredSupplierId: existing.preferredSupplierId,
      note: existing.note ?? "",
      status: toRecordStatus(parsed.data.status),
      metadata: existing.metadata,
    });

    revalidateIngredientPaths(updated.id);

    return { ok: true, message: "Status artikla je ažuriran.", data: { id: updated.id, status: parsed.data.status } };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Ažuriranje statusa nije uspjelo." };
  }
}

export async function deleteItemAction(payload: unknown): Promise<ActionState<{ id: string }>> {
  const parsed = deleteSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: "Artikal nije pronađen." };
  }

  try {
    await itemsRepository.remove(parsed.data.id);
    revalidateIngredientPaths();
    return { ok: true, message: "Artikal je obrisan.", data: { id: parsed.data.id } };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return {
        ok: false,
        message: "Artikal se koristi u recepturi ili drugom povezanom zapisu. Umjesto brisanja, deaktivirajte ga.",
      };
    }

    return { ok: false, message: error instanceof Error ? error.message : "Brisanje artikla nije uspjelo." };
  }
}

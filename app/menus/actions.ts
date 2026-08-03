"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { menusRepository } from "@/lib/db/repositories/menus-repository";
import type { MenuStatus } from "@/types/menu-admin";

const menuTypeValues = ["Topli", "Hladni", "Hladno-topli", "Finger food", "Slavski", "Korporativni"] as const;
const menuStatusValues = ["Aktivan", "Neaktivan"] as const;

const recipeSchema = z.object({
  recipeId: z.string().min(1, "Odaberite recepturu."),
  servingsPerGuest: z.coerce.number().positive("Porcije po gostu moraju biti veće od 0."),
  displayOrder: z.coerce.number().int().min(1, "Redoslijed mora biti veći od 0."),
});

const menuSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Naziv menija je obavezan."),
  type: z.enum(menuTypeValues, { message: "Vrsta menija je obavezna." }),
  pricePerPerson: z.coerce.number().nonnegative("Prodajna cijena ne smije biti negativna."),
  description: z.string().trim().optional().default(""),
  status: z.enum(menuStatusValues, { message: "Status je obavezan." }),
  recipes: z.array(recipeSchema).default([]),
});

function toFieldErrors(error: z.ZodError) {
  return Object.fromEntries(error.issues.map((issue) => [issue.path.join("."), issue.message]));
}

function revalidateMenuPaths(id?: string) {
  revalidatePath("/menus");
  revalidatePath("/menus/new");
  if (id) {
    revalidatePath(`/menus/${id}`);
  }
}

export async function createMenuAction(payload: unknown) {
  const parsed = menuSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false as const, message: "Provjerite unesene podatke.", fieldErrors: toFieldErrors(parsed.error) };
  }

  try {
    const menu = await menusRepository.create(parsed.data);
    revalidateMenuPaths(menu.id);
    return { ok: true as const, message: "Meni je uspješno kreiran.", data: { id: menu.id } };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "Kreiranje menija nije uspjelo." };
  }
}

export async function updateMenuAction(payload: unknown) {
  const parsed = menuSchema.extend({ id: z.string().min(1) }).safeParse(payload);
  if (!parsed.success) {
    return { ok: false as const, message: "Provjerite unesene podatke.", fieldErrors: toFieldErrors(parsed.error) };
  }

  try {
    const menu = await menusRepository.update(parsed.data.id, parsed.data);
    revalidateMenuPaths(menu.id);
    return { ok: true as const, message: "Meni je uspješno ažuriran.", data: { id: menu.id } };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "Ažuriranje menija nije uspjelo." };
  }
}

export async function deleteMenuAction(payload: unknown) {
  const parsed = z.object({ id: z.string().min(1) }).safeParse(payload);
  if (!parsed.success) {
    return { ok: false as const, message: "Meni nije pronađen." };
  }

  try {
    await menusRepository.delete(parsed.data.id);
    revalidateMenuPaths();
    return { ok: true as const, message: "Meni je obrisan." };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "Brisanje menija nije uspjelo." };
  }
}

export async function toggleMenuStatusAction(payload: unknown) {
  const parsed = z.object({ id: z.string().min(1), status: z.enum(menuStatusValues) }).safeParse(payload);
  if (!parsed.success) {
    return { ok: false as const, message: "Status nije validan." };
  }

  try {
    const menu = await menusRepository.setStatus(parsed.data.id, parsed.data.status as MenuStatus);
    revalidateMenuPaths(menu.id);
    return { ok: true as const, message: "Status menija je ažuriran.", data: { id: menu.id, status: parsed.data.status } };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "Ažuriranje statusa nije uspjelo." };
  }
}

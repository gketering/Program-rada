"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { recipesRepository } from "@/lib/db/repositories/recipes-repository";

const categories = ["Predjelo", "Glavno jelo", "Prilog", "Zalogaji", "Desert"] as const;
const purposes = ["Catering", "Meals", "Both"] as const;

const ingredientSchema = z.object({
  itemId: z.string().min(1, "Odaberite artikal."),
  quantity: z.coerce.number().positive("Količina mora biti veća od 0."),
});

const recipeSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Naziv recepture je obavezan."),
  category: z.enum(categories, { message: "Kategorija je obavezna." }),
  unit: z.string().trim().optional().default("porcija"),
  yield: z.coerce.number().positive("Broj porcija mora biti veći od 0."),
  purpose: z.enum(purposes, { message: "Namjena je obavezna." }),
  ingredients: z.array(ingredientSchema).default([]),
});

function toFieldErrors(error: z.ZodError) {
  return Object.fromEntries(
    error.issues.map((issue) => [issue.path.join("."), issue.message]),
  );
}

function revalidateRecipePaths(id?: string) {
  revalidatePath("/recipes");
  if (id) {
    revalidatePath(`/recipes/${id}`);
    revalidatePath(`/recipes/${id}/edit`);
  }
}

export async function createRecipeAction(payload: unknown) {
  const parsed = recipeSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false as const, message: "Provjerite unesene podatke.", fieldErrors: toFieldErrors(parsed.error) };
  }

  try {
    const recipe = await recipesRepository.create(parsed.data);
    revalidateRecipePaths(recipe.id);
    return { ok: true as const, message: "Receptura je uspješno kreirana.", data: { id: recipe.id } };
  } catch (error) {
    return {
      ok: false as const,
      message: error instanceof Error ? error.message : "Kreiranje recepture nije uspjelo.",
    };
  }
}

export async function updateRecipeAction(payload: unknown) {
  const parsed = recipeSchema.extend({ id: z.string().min(1) }).safeParse(payload);
  if (!parsed.success) {
    return { ok: false as const, message: "Provjerite unesene podatke.", fieldErrors: toFieldErrors(parsed.error) };
  }

  try {
    const recipe = await recipesRepository.update(parsed.data.id, parsed.data);
    revalidateRecipePaths(recipe.id);
    return { ok: true as const, message: "Receptura je uspješno ažurirana.", data: { id: recipe.id } };
  } catch (error) {
    return {
      ok: false as const,
      message: error instanceof Error ? error.message : "Ažuriranje recepture nije uspjelo.",
    };
  }
}

export async function deleteRecipeAction(payload: unknown) {
  const parsed = z.object({ id: z.string().min(1) }).safeParse(payload);
  if (!parsed.success) {
    return { ok: false as const, message: "Receptura nije pronađena." };
  }

  try {
    await recipesRepository.delete(parsed.data.id);
    revalidateRecipePaths();
    return { ok: true as const, message: "Receptura je obrisana." };
  } catch (error) {
    return {
      ok: false as const,
      message: error instanceof Error ? error.message : "Brisanje recepture nije uspjelo.",
    };
  }
}

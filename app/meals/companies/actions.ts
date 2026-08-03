"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { MealCompanyActionState } from "@/app/meals/companies/action-state";
import { mealCompaniesRepository } from "@/lib/db/repositories";

const deleteSchema = z.object({
  id: z.string().uuid("Neispravna firma."),
});

const createSchema = z.object({
  name: z.string().trim().min(1, "Naziv firme je obavezan."),
  address: z.string().trim().min(1, "Adresa je obavezna."),
  city: z.string().trim().min(1, "Grad je obavezan."),
  postalCode: z.string().trim().min(1, "Poštanski broj je obavezan."),
  jib: z.string().trim().min(1, "JIB je obavezan."),
  contactPerson: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  email: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

function toActionError(message: string, fieldErrors?: Record<string, string[]>) {
  return {
    ok: false,
    message,
    fieldErrors,
  } satisfies MealCompanyActionState;
}

function mapDeleteError(error: unknown) {
  if (error instanceof Error && error.message.startsWith("MEAL_COMPANY_REFERENCED:")) {
    const count = Number(error.message.split(":")[1] ?? "0");
    const safeCount = Number.isFinite(count) ? count : 0;
    return `Firmu nije moguće obrisati jer je povezana sa ${safeCount} faktura.`;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      return "Firma nije pronađena.";
    }
  }

  return "Brisanje firme nije uspjelo. Pokušajte ponovo.";
}

export async function deleteMealCompanyAction(
  _previousState: MealCompanyActionState,
  formData: FormData,
): Promise<MealCompanyActionState> {
  const parsed = deleteSchema.safeParse({
    id: formData.get("id"),
  });

  if (!parsed.success) {
    return toActionError("Potvrda brisanja nije ispravna.", parsed.error.flatten().fieldErrors);
  }

  try {
    await mealCompaniesRepository.remove(parsed.data.id);
  } catch (error) {
    return toActionError(mapDeleteError(error));
  }

  try {
    revalidatePath("/meals/companies");
  } catch {
    // no-op
  }

  return {
    ok: true,
    message: "Firma je uspješno obrisana.",
  };
}

export async function createMealCompanyAction(
  _previousState: MealCompanyActionState,
  formData: FormData,
): Promise<MealCompanyActionState> {
  const parsed = createSchema.safeParse({
    name: formData.get("name"),
    address: formData.get("address"),
    city: formData.get("city"),
    postalCode: formData.get("postalCode"),
    jib: formData.get("jib"),
    contactPerson: String(formData.get("contactPerson") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    notes: String(formData.get("notes") ?? "").trim(),
  });

  if (!parsed.success) {
    return toActionError("Provjerite unesene podatke.", parsed.error.flatten().fieldErrors);
  }

  try {
    await mealCompaniesRepository.create({
      name: parsed.data.name,
      address: parsed.data.address,
      city: parsed.data.city,
      postalCode: parsed.data.postalCode,
      jib: parsed.data.jib,
      contactPerson: parsed.data.contactPerson,
      phone: parsed.data.phone,
      email: parsed.data.email,
      notes: parsed.data.notes,
      status: "Aktivan",
    });
  } catch {
    return toActionError("Kreiranje firme nije uspjelo. Pokušajte ponovo.");
  }

  try {
    revalidatePath("/meals/companies");
  } catch {
    // no-op
  }

  return {
    ok: true,
    message: "Firma je uspješno sačuvana.",
  };
}

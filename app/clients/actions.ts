"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import type { ClientActionState } from "@/app/clients/action-state";
import { clientsRepository } from "@/lib/db/repositories";

const clientPayloadSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Naziv klijenta je obavezan."),
  contactPerson: z.string().trim().max(120, "Kontakt osoba može imati najviše 120 karaktera.").optional(),
  phone: z.string().trim().min(1, "Telefon je obavezan."),
  email: z.string().trim().email("Email nije validan."),
  address: z.string().trim().min(1, "Adresa je obavezna."),
  city: z.string().trim().min(1, "Grad je obavezan."),
  jibPib: z.string().trim().max(64, "JIB/PIB može imati najviše 64 karaktera.").optional(),
  notes: z.string().trim().max(2000, "Napomena može imati najviše 2000 karaktera.").optional(),
});

const deletePayloadSchema = z.object({
  id: z.string().uuid("Neispravan identifikator klijenta."),
  confirmText: z.string().refine((value) => value === "OBRISI", {
    message: "Za potvrdu unesite OBRISI.",
  }),
  redirectToList: z.enum(["0", "1"]).optional(),
});

function toOptional(value: FormDataEntryValue | null) {
  const normalized = String(value ?? "").trim();
  return normalized.length ? normalized : undefined;
}

function parseClientPayload(formData: FormData) {
  return clientPayloadSchema.safeParse({
    id: toOptional(formData.get("id")),
    name: formData.get("name"),
    contactPerson: toOptional(formData.get("contactPerson")),
    phone: formData.get("phone"),
    email: formData.get("email"),
    address: formData.get("address"),
    city: formData.get("city"),
    jibPib: toOptional(formData.get("jibPib")),
    notes: toOptional(formData.get("notes")),
  });
}

function toActionError(message: string, fieldErrors?: Record<string, string[]>): ClientActionState {
  return {
    ok: false,
    message,
    fieldErrors,
  };
}

function normalizePrismaError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return "Klijent sa ovim podacima već postoji.";
    }

    if (error.code === "P2025") {
      return "Klijent nije pronađen.";
    }

    if (error.code === "P2003") {
      return "Klijent ne može biti obrisan jer postoje povezani dokumenti ili događaji.";
    }
  }

  return "Došlo je do greške. Pokušajte ponovo.";
}

export async function createClientAction(
  _previousState: ClientActionState,
  formData: FormData,
): Promise<ClientActionState> {
  const parsed = parseClientPayload(formData);

  if (!parsed.success) {
    return toActionError("Provjerite unesene podatke.", parsed.error.flatten().fieldErrors);
  }

  try {
    await clientsRepository.create({
      name: parsed.data.name,
      company: "",
      contactPerson: parsed.data.contactPerson,
      phone: parsed.data.phone,
      email: parsed.data.email,
      address: parsed.data.address,
      city: parsed.data.city,
      jibPib: parsed.data.jibPib,
      notes: parsed.data.notes,
      status: "Aktivan",
      vip: false,
      tags: [],
      revenue: 0,
      timeline: [],
    });

    revalidatePath("/clients");
    return { ok: true, message: "Klijent je uspješno kreiran." };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

export async function updateClientAction(
  _previousState: ClientActionState,
  formData: FormData,
): Promise<ClientActionState> {
  const parsed = parseClientPayload(formData);

  if (!parsed.success || !parsed.data.id) {
    const fieldErrors = parsed.success ? { id: ["Klijent nije pronađen."] } : parsed.error.flatten().fieldErrors;
    return toActionError("Provjerite unesene podatke.", fieldErrors);
  }

  try {
    const existing = await clientsRepository.getById(parsed.data.id);
    if (!existing) {
      return toActionError("Klijent nije pronađen.");
    }

    await clientsRepository.update({
      id: parsed.data.id,
      name: parsed.data.name,
      company: existing.company,
      contactPerson: parsed.data.contactPerson,
      phone: parsed.data.phone,
      email: parsed.data.email,
      address: parsed.data.address,
      city: parsed.data.city,
      jibPib: parsed.data.jibPib,
      notes: parsed.data.notes,
      status: existing.status,
      vip: existing.vip,
      tags: existing.tags,
      revenue: existing.revenue,
      timeline: existing.timeline,
    });

    revalidatePath("/clients");
    revalidatePath(`/clients/${parsed.data.id}`);
    return { ok: true, message: "Podaci o klijentu su sačuvani." };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

export async function deleteClientAction(
  _previousState: ClientActionState,
  formData: FormData,
): Promise<ClientActionState> {
  const parsed = deletePayloadSchema.safeParse({
    id: formData.get("id"),
    confirmText: String(formData.get("confirmText") ?? "").trim().toUpperCase(),
    redirectToList: String(formData.get("redirectToList") ?? "0"),
  });

  if (!parsed.success) {
    return toActionError("Potvrda brisanja nije ispravna.", parsed.error.flatten().fieldErrors);
  }

  try {
    await clientsRepository.remove(parsed.data.id);

    revalidatePath("/clients");
    revalidatePath(`/clients/${parsed.data.id}`);

    if (parsed.data.redirectToList === "1") {
      redirect("/clients?toast=deleted");
    }

    return { ok: true, message: "Klijent je uspješno obrisan." };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

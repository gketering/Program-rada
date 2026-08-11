"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { OfferActionState } from "@/app/offers/action-state";
import { offersRepository } from "@/lib/db/repositories";
import type {
  OfferItemSection,
  OfferLineItem,
  OfferSelectedMenuSnapshot,
  OfferUiStatus,
} from "@/lib/db/repositories/offers-repository";
import { prisma } from "@/lib/db/prisma";

const itemSchema = z.object({
  id: z.string().trim().min(1),
  section: z.enum(["GENERAL", "FOOD", "DRINKS", "WAITERS", "EQUIPMENT", "TRANSPORT"]),
  name: z.string().trim().min(1, "Naziv stavke je obavezan."),
  description: z.string().trim().max(1000, "Opis može imati najviše 1000 karaktera.").default(""),
  quantity: z.coerce.number().min(0.01, "Količina mora biti veća od 0."),
  unit: z.string().trim().min(1, "Jedinica je obavezna."),
  unitPrice: z.coerce.number().min(0, "Jedinična cijena ne može biti negativna."),
  total: z.coerce.number().min(0).default(0),
});

const selectedMenuSchema = z.object({
  menuId: z.string().uuid("Odaberite meni."),
  menuName: z.string().trim().min(1, "Naziv menija je obavezan."),
  menuType: z.string().trim().default(""),
  guestCount: z.coerce.number().int().min(1, "Broj osoba po meniju mora biti najmanje 1."),
  pricePerGuest: z.coerce.number().min(0, "Cijena po osobi ne može biti negativna."),
  total: z.coerce.number().min(0).default(0),
  recipes: z.array(
    z.object({
      recipeId: z.string().uuid("Recept nije validan."),
      name: z.string().trim().min(1, "Naziv jela je obavezan."),
      category: z.string().trim().default(""),
      displayOrder: z.coerce.number().int().min(0).default(0),
    }),
  ).min(1, "Odabrani meni mora imati najmanje jedno jelo."),
});

const createOfferSchema = z
  .object({
    clientId: z.string().uuid("Odaberite klijenta."),
    eventId: z.string().uuid().optional(),
    eventName: z.string().trim().max(200, "Naziv događaja može imati najviše 200 karaktera.").default(""),
    guestCount: z.coerce.number().int().min(1, "Broj osoba mora biti najmanje 1."),
    date: z.string().trim().min(1, "Datum je obavezan."),
    validUntil: z.string().trim().min(1, "Rok važenja je obavezan."),
    notes: z.string().trim().max(5000, "Napomena može imati najviše 5000 karaktera.").default(""),
    discount: z.coerce.number().min(0, "Popust ne može biti negativan."),
    advanceSuggestion: z.coerce.number().min(0, "Avans ne može biti negativan."),
    selectedMenus: z.array(selectedMenuSchema).min(1, "Odaberite najmanje jedan meni."),
    items: z.array(itemSchema).default([]),
  })
  .superRefine((value, ctx) => {
    const validUntil = new Date(`${value.validUntil}T00:00:00`);
    const date = new Date(`${value.date}T00:00:00`);

    if (Number.isFinite(validUntil.getTime()) && Number.isFinite(date.getTime()) && validUntil < date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["validUntil"],
        message: "Rok važenja ne može biti prije datuma ponude.",
      });
    }

    const uniqueIds = new Set(value.selectedMenus.map((menu) => menu.menuId));
    if (uniqueIds.size !== value.selectedMenus.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["selectedMenus"],
        message: "Isti meni nije moguće dodati više puta.",
      });
    }
  });

const updateOfferSchema = createOfferSchema.safeExtend({
  id: z.string().uuid("Ponuda nije validna."),
  status: z.enum(["Nacrt", "Poslano", "Prihvaćeno", "Odbijeno"]).optional(),
});

const quickEventSchema = z.object({
  clientId: z.string().uuid("Odaberite klijenta prije kreiranja događaja."),
  name: z.string().trim().min(1, "Naziv događaja je obavezan."),
  date: z.string().trim().min(1, "Datum događaja je obavezan."),
  location: z.string().trim().max(200, "Lokacija može imati najviše 200 karaktera.").optional(),
  guestCount: z.coerce.number().int().min(1, "Broj osoba mora biti najmanje 1."),
});

const statusSchema = z.object({
  id: z.string().uuid("Ponuda nije validna."),
  status: z.enum(["Nacrt", "Poslano", "Prihvaćeno", "Odbijeno"]),
});

function toActionError(message: string, fieldErrors?: Record<string, string[]>): OfferActionState {
  return {
    ok: false,
    message,
    fieldErrors,
  };
}

function normalizePrismaError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return "Podaci već postoje u sistemu.";
    if (error.code === "P2025") return "Zapis nije pronađen.";
    if (error.code === "P2003") return "Akcija nije dozvoljena zbog povezanih podataka.";
  }

  return "Došlo je do greške. Pokušajte ponovo.";
}

function normalizeOptional(value: FormDataEntryValue | null) {
  const normalized = String(value ?? "").trim();
  return normalized.length ? normalized : undefined;
}

function parseItems(formData: FormData) {
  const raw = String(formData.get("itemsJson") ?? "[]");

  try {
    const parsed = JSON.parse(raw) as OfferLineItem[];
    return z.array(itemSchema).safeParse(parsed);
  } catch {
    return z.array(itemSchema).safeParse([]);
  }
}

function parseSelectedMenus(formData: FormData) {
  const raw = String(formData.get("selectedMenusJson") ?? "[]");

  try {
    const parsed = JSON.parse(raw) as OfferSelectedMenuSnapshot[];
    return z.array(selectedMenuSchema).safeParse(parsed);
  } catch {
    return z.array(selectedMenuSchema).safeParse([]);
  }
}

export async function createOfferAction(
  _previousState: OfferActionState,
  formData: FormData,
): Promise<OfferActionState> {
  const itemsResult = parseItems(formData);
  const selectedMenusResult = parseSelectedMenus(formData);
  const parsed = createOfferSchema.safeParse({
    clientId: formData.get("clientId"),
    eventId: normalizeOptional(formData.get("eventId")),
    eventName: String(formData.get("eventName") ?? ""),
    guestCount: formData.get("guestCount"),
    date: formData.get("date"),
    validUntil: formData.get("validUntil"),
    notes: String(formData.get("notes") ?? ""),
    discount: formData.get("discount"),
    advanceSuggestion: formData.get("advanceSuggestion"),
    selectedMenus: selectedMenusResult.success ? selectedMenusResult.data : [],
    items: itemsResult.success ? itemsResult.data : [],
  });

  if (!itemsResult.success) {
    return toActionError("Provjerite stavke u ponudi.", {
      itemsJson: ["Stavke ponude nisu validne."],
    });
  }

  if (!selectedMenusResult.success) {
    return toActionError("Provjerite odabrane menije.", {
      selectedMenusJson: ["Odabrani meniji nisu validni."],
    });
  }

  if (!parsed.success) {
    return toActionError("Provjerite unesene podatke.", parsed.error.flatten().fieldErrors);
  }

  try {
    const created = await offersRepository.create({
      clientId: parsed.data.clientId,
      eventId: parsed.data.eventId,
      eventName: parsed.data.eventName,
      guestCount: parsed.data.guestCount,
      date: parsed.data.date,
      validUntil: parsed.data.validUntil,
      notes: parsed.data.notes,
      selectedMenus: parsed.data.selectedMenus,
      items: parsed.data.items,
      discount: parsed.data.discount,
      advanceSuggestion: parsed.data.advanceSuggestion,
      status: "Nacrt",
    });

    revalidatePath("/offers");
    revalidatePath(`/offers/${created.id}`);
    return {
      ok: true,
      message: "Ponuda je uspješno kreirana.",
      offerId: created.id,
    };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

export async function quickCreateOfferEventAction(
  _previousState: OfferActionState,
  formData: FormData,
): Promise<OfferActionState> {
  const parsed = quickEventSchema.safeParse({
    clientId: formData.get("clientId"),
    name: formData.get("name"),
    date: formData.get("date"),
    location: normalizeOptional(formData.get("location")),
    guestCount: formData.get("guestCount"),
  });

  if (!parsed.success) {
    return toActionError("Provjerite podatke za događaj.", parsed.error.flatten().fieldErrors);
  }

  try {
    const count = await prisma.event.count();
    const code = `EVT-${String(count + 1).padStart(4, "0")}`;

    const event = await prisma.event.create({
      data: {
        code,
        name: parsed.data.name,
        type: "Privatni događaj",
        status: "OFFER",
        date: new Date(`${parsed.data.date}T12:00:00.000Z`),
        location: parsed.data.location ?? parsed.data.name,
        address: parsed.data.location ?? "",
        guestCount: parsed.data.guestCount,
        clientId: parsed.data.clientId,
      },
      select: {
        id: true,
      },
    });

    revalidatePath("/offers/new");
    return {
      ok: true,
      message: "Događaj je uspješno kreiran.",
      eventId: event.id,
    };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

export async function updateOfferAction(
  _previousState: OfferActionState,
  formData: FormData,
): Promise<OfferActionState> {
  const itemsResult = parseItems(formData);
  const selectedMenusResult = parseSelectedMenus(formData);
  const parsed = updateOfferSchema.safeParse({
    id: formData.get("id"),
    status: normalizeOptional(formData.get("status")),
    clientId: formData.get("clientId"),
    eventId: normalizeOptional(formData.get("eventId")),
    eventName: String(formData.get("eventName") ?? ""),
    guestCount: formData.get("guestCount"),
    date: formData.get("date"),
    validUntil: formData.get("validUntil"),
    notes: String(formData.get("notes") ?? ""),
    discount: formData.get("discount"),
    advanceSuggestion: formData.get("advanceSuggestion"),
    selectedMenus: selectedMenusResult.success ? selectedMenusResult.data : [],
    items: itemsResult.success ? itemsResult.data : [],
  });

  if (!itemsResult.success) {
    return toActionError("Provjerite stavke u ponudi.", {
      itemsJson: ["Stavke ponude nisu validne."],
    });
  }

  if (!selectedMenusResult.success) {
    return toActionError("Provjerite odabrane menije.", {
      selectedMenusJson: ["Odabrani meniji nisu validni."],
    });
  }

  if (!parsed.success) {
    return toActionError("Provjerite unesene podatke.", parsed.error.flatten().fieldErrors);
  }

  try {
    const updated = await offersRepository.update(parsed.data.id, {
      clientId: parsed.data.clientId,
      eventId: parsed.data.eventId,
      eventName: parsed.data.eventName,
      guestCount: parsed.data.guestCount,
      date: parsed.data.date,
      validUntil: parsed.data.validUntil,
      notes: parsed.data.notes,
      selectedMenus: parsed.data.selectedMenus,
      items: parsed.data.items,
      discount: parsed.data.discount,
      advanceSuggestion: parsed.data.advanceSuggestion,
      status: parsed.data.status,
    });

    revalidatePath("/offers");
    revalidatePath(`/offers/${updated.id}`);
    revalidatePath(`/offers/${updated.id}/edit`);

    return {
      ok: true,
      message: "Ponuda je uspješno ažurirana.",
      offerId: updated.id,
    };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

export async function updateOfferStatusAction(
  _previousState: OfferActionState,
  formData: FormData,
): Promise<OfferActionState> {
  const parsed = statusSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return toActionError("Status nije validan.", parsed.error.flatten().fieldErrors);
  }

  try {
    await offersRepository.updateStatus(parsed.data.id, parsed.data.status as Exclude<OfferUiStatus, "Isteklo">);
    revalidatePath("/offers");
    revalidatePath(`/offers/${parsed.data.id}`);
    return {
      ok: true,
      message: "Status ponude je ažuriran.",
      offerId: parsed.data.id,
    };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

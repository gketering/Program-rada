"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { EventActionState } from "@/app/events/action-state";
import { clientsRepository, eventsRepository } from "@/lib/db/repositories";
import type { EventServices, EventStatus, EventType } from "@/types/event";

const eventTypeEnum = z.enum([
  "Svadba",
  "Krštenje",
  "Rođendan",
  "Firma",
  "Privatni događaj",
  "Slava",
  "Ostalo",
]);

const eventStatusEnum = z.enum([
  "Ponuda",
  "Čeka avans",
  "Avans primljen",
  "Potvrđeno",
  "U toku",
  "Završeno",
  "Otkazano",
]);

const menuAssignmentSchema = z.object({
  menuId: z.string().uuid("Odaberite meni."),
  guestCount: z.coerce.number().int().min(1, "Broj gostiju po meniju mora biti najmanje 1."),
});

function emptyToUndefined(value: unknown) {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
}

const eventSchema = z
  .object({
    id: z.string().uuid().optional(),
    clientId: z.string().uuid("Odaberite klijenta."),
    name: z.string().trim().optional().default(""),
    type: z.preprocess(emptyToUndefined, eventTypeEnum.optional()),
    status: z.preprocess(emptyToUndefined, eventStatusEnum.optional()),
    date: z.string().trim().min(1, "Datum događaja je obavezan."),
    startTime: z.string().trim().optional().default(""),
    endTime: z.string().trim().optional().default(""),
    venueName: z.string().trim().optional().default(""),
    address: z.string().trim().optional().default(""),
    city: z.string().trim().optional().default(""),
    guestCount: z.preprocess(
      emptyToUndefined,
      z.coerce.number().int().min(0, "Broj gostiju ne može biti negativan.").optional(),
    ),
    totalAmount: z.preprocess(
      emptyToUndefined,
      z.coerce.number().min(0, "Ukupan iznos ne može biti negativan.").optional(),
    ),
    advancePayment: z.preprocess(
      emptyToUndefined,
      z.coerce.number().min(0, "Avans ne može biti negativan.").optional(),
    ),
    menuAssignments: z.array(menuAssignmentSchema),
    notes: z.string().trim().max(5000, "Napomena može imati najviše 5000 karaktera.").optional().default(""),
    serviceFood: z.string().optional(),
    serviceDrinks: z.string().optional(),
    serviceWaiters: z.string().optional(),
    serviceEquipment: z.string().optional(),
    serviceDelivery: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    const totalAmount = value.totalAmount ?? 0;
    const advancePayment = value.advancePayment ?? 0;

    if (advancePayment > totalAmount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["advancePayment"],
        message: "Avans ne može biti veći od ukupnog iznosa.",
      });
    }

    const seenMenus = new Set<string>();
    value.menuAssignments.forEach((assignment, index) => {
      if (seenMenus.has(assignment.menuId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["menuAssignments", index, "menuId"],
          message: "Isti meni ne može biti dodat više puta.",
        });
        return;
      }

      seenMenus.add(assignment.menuId);
    });
  });

const quickClientSchema = z.object({
  name: z.string().trim().min(1, "Naziv klijenta je obavezan."),
  contactPerson: z.string().trim().max(120, "Kontakt osoba može imati najviše 120 karaktera.").optional(),
  phone: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Email nije validan."),
  address: z.string().trim().optional(),
  city: z.string().trim().optional(),
  jibPib: z.string().trim().max(64, "JIB/PIB može imati najviše 64 karaktera.").optional(),
  notes: z.string().trim().max(2000, "Napomena može imati najviše 2000 karaktera.").optional(),
});

const deleteSchema = z.object({
  id: z.string().uuid("Neispravan događaj."),
  confirmText: z.string().refine((value) => value === "OBRISI", {
    message: "Za potvrdu unesite OBRISI.",
  }),
});

function toActionError(message: string, fieldErrors?: Record<string, string[]>): EventActionState {
  return {
    ok: false,
    message,
    fieldErrors,
  };
}

function normalizePrismaError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return "Podaci već postoje u sistemu.";
    }

    if (error.code === "P2025") {
      return "Događaj nije pronađen.";
    }

    if (error.code === "P2003") {
      return "Akcija nije dozvoljena zbog povezanih podataka.";
    }
  }

  return "Došlo je do greške. Pokušajte ponovo.";
}

function toServices(input: {
  serviceFood?: string;
  serviceDrinks?: string;
  serviceWaiters?: string;
  serviceEquipment?: string;
  serviceDelivery?: string;
}): EventServices {
  return {
    food: Boolean(input.serviceFood),
    drinks: Boolean(input.serviceDrinks),
    waiters: Boolean(input.serviceWaiters),
    equipment: Boolean(input.serviceEquipment),
    delivery: Boolean(input.serviceDelivery),
  };
}

function normalizeOptional(value: FormDataEntryValue | null) {
  const normalized = String(value ?? "").trim();
  return normalized.length ? normalized : undefined;
}

function parseEvent(formData: FormData) {
  let parsedAssignments: unknown = [];

  try {
    parsedAssignments = JSON.parse(String(formData.get("menuAssignments") ?? "[]"));
  } catch {
    parsedAssignments = [];
  }

  return eventSchema.safeParse({
    id: normalizeOptional(formData.get("id")),
    clientId: formData.get("clientId"),
    name: normalizeOptional(formData.get("name")) ?? "",
    type: normalizeOptional(formData.get("type")),
    status: normalizeOptional(formData.get("status")),
    date: formData.get("date"),
    startTime: normalizeOptional(formData.get("startTime")) ?? "",
    endTime: normalizeOptional(formData.get("endTime")) ?? "",
    venueName: normalizeOptional(formData.get("venueName")) ?? "",
    address: normalizeOptional(formData.get("address")) ?? "",
    city: normalizeOptional(formData.get("city")) ?? "",
    guestCount: formData.get("guestCount"),
    totalAmount: formData.get("totalAmount"),
    advancePayment: formData.get("advancePayment"),
    menuAssignments: parsedAssignments,
    notes: normalizeOptional(formData.get("notes")) ?? "",
    serviceFood: normalizeOptional(formData.get("serviceFood")),
    serviceDrinks: normalizeOptional(formData.get("serviceDrinks")),
    serviceWaiters: normalizeOptional(formData.get("serviceWaiters")),
    serviceEquipment: normalizeOptional(formData.get("serviceEquipment")),
    serviceDelivery: normalizeOptional(formData.get("serviceDelivery")),
  });
}

function toEventName(input: { name: string; date: string }) {
  const cleaned = input.name.trim();
  if (cleaned.length > 0) return cleaned;
  return `Događaj ${input.date}`;
}

export async function createEventAction(
  _previousState: EventActionState,
  formData: FormData,
): Promise<EventActionState> {
  const parsed = parseEvent(formData);

  if (!parsed.success) {
    return toActionError("Provjerite unesene podatke.", parsed.error.flatten().fieldErrors);
  }

  try {
    const created = await eventsRepository.create({
      clientId: parsed.data.clientId,
      name: toEventName({ name: parsed.data.name, date: parsed.data.date }),
      type: (parsed.data.type ?? "Ostalo") as EventType,
      status: (parsed.data.status ?? "Ponuda") as EventStatus,
      date: parsed.data.date,
      startTime: parsed.data.startTime,
      endTime: parsed.data.endTime,
      venueName: parsed.data.venueName,
      address: parsed.data.address,
      city: parsed.data.city,
      guestCount: parsed.data.guestCount ?? 0,
      totalAmount: parsed.data.totalAmount ?? 0,
      advancePayment: parsed.data.advancePayment ?? 0,
      menuAssignments: parsed.data.menuAssignments,
      services: toServices(parsed.data),
      notes: parsed.data.notes,
    });

    revalidatePath("/events");
    revalidatePath(`/events/${created.id}`);
    return {
      ok: true,
      message: "Događaj je uspješno kreiran.",
      eventId: created.id,
    };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

export async function updateEventAction(
  _previousState: EventActionState,
  formData: FormData,
): Promise<EventActionState> {
  const parsed = parseEvent(formData);

  if (!parsed.success || !parsed.data.id) {
    const fieldErrors = parsed.success
      ? { id: ["Događaj nije pronađen."] }
      : parsed.error.flatten().fieldErrors;
    return toActionError("Provjerite unesene podatke.", fieldErrors);
  }

  try {
    const updated = await eventsRepository.update(parsed.data.id, {
      id: parsed.data.id,
      clientId: parsed.data.clientId,
      name: toEventName({ name: parsed.data.name, date: parsed.data.date }),
      type: (parsed.data.type ?? "Ostalo") as EventType,
      status: (parsed.data.status ?? "Ponuda") as EventStatus,
      date: parsed.data.date,
      startTime: parsed.data.startTime,
      endTime: parsed.data.endTime,
      venueName: parsed.data.venueName,
      address: parsed.data.address,
      city: parsed.data.city,
      guestCount: parsed.data.guestCount ?? 0,
      totalAmount: parsed.data.totalAmount ?? 0,
      advancePayment: parsed.data.advancePayment ?? 0,
      menuAssignments: parsed.data.menuAssignments,
      services: toServices(parsed.data),
      notes: parsed.data.notes,
    });

    revalidatePath("/events");
    revalidatePath(`/events/${updated.id}`);
    revalidatePath(`/events/${updated.id}/edit`);
    return {
      ok: true,
      message: "Događaj je uspješno ažuriran.",
      eventId: updated.id,
    };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

export async function deleteEventAction(
  _previousState: EventActionState,
  formData: FormData,
): Promise<EventActionState> {
  const parsed = deleteSchema.safeParse({
    id: formData.get("id"),
    confirmText: String(formData.get("confirmText") ?? "").trim().toUpperCase(),
  });

  if (!parsed.success) {
    return toActionError("Potvrda brisanja nije ispravna.", parsed.error.flatten().fieldErrors);
  }

  try {
    await eventsRepository.remove(parsed.data.id);
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }

  try {
    revalidatePath("/events");
  } catch {
    // List page uses noStore and will fetch fresh data on navigation.
  }

  return {
    ok: true,
    message: "Događaj je uspješno obrisan.",
  };
}

export async function quickCreateClientAction(
  _previousState: EventActionState,
  formData: FormData,
): Promise<EventActionState> {
  const parsed = quickClientSchema.safeParse({
    name: formData.get("name"),
    contactPerson: normalizeOptional(formData.get("contactPerson")),
    phone: normalizeOptional(formData.get("phone")),
    email: normalizeOptional(formData.get("email")),
    address: normalizeOptional(formData.get("address")),
    city: normalizeOptional(formData.get("city")),
    jibPib: normalizeOptional(formData.get("jibPib")),
    notes: normalizeOptional(formData.get("notes")),
  });

  if (!parsed.success) {
    return toActionError("Provjerite podatke o klijentu.", parsed.error.flatten().fieldErrors);
  }

  try {
    const created = await clientsRepository.create({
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

    revalidatePath("/events/new");
    return {
      ok: true,
      message: "Klijent je uspješno kreiran.",
      clientId: created.id,
    };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

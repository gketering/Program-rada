"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  type FinalInvoiceStatus,
  finalInvoicesRepository,
} from "@/lib/db/repositories/final-invoices-repository";

const sourceTypeSchema = z.enum(["event", "offer", "advance", "client"]);

const upsertFinalInvoiceSchema = z.object({
  id: z.string().optional(),
  sourceType: sourceTypeSchema,
  issueDate: z.string().min(1, "Datum izdavanja je obavezan."),
  dueDate: z.string().min(1, "Datum dospijeća je obavezan."),
  clientId: z.string().min(1, "Klijent je obavezan."),
  eventId: z.string().optional().default(""),
  offerId: z.string().optional().default(""),
  advanceInvoiceId: z.string().optional().default(""),
  serviceDescription: z.string().min(1, "Opis usluge je obavezan."),
  totalAmount: z.coerce.number().nonnegative("Iznos mora biti 0 ili više."),
  advancePaid: z.coerce.number().nonnegative("Avans mora biti 0 ili više."),
  notes: z.string().max(3000, "Napomena je predugačka.").optional().default(""),
  status: z.enum(["Nacrt", "Poslata", "Plaćena", "Djelimično plaćena", "Otkazana"]).optional(),
});

const updateStatusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["Nacrt", "Poslata", "Plaćena", "Djelimično plaćena", "Otkazana"]),
});

const registerPaymentSchema = z.object({
  id: z.string().min(1),
  date: z.string().min(1, "Datum uplate je obavezan."),
  amount: z.coerce.number().positive("Iznos mora biti veći od 0."),
  method: z.string().min(1, "Način plaćanja je obavezan."),
});

type ActionState<T> =
  | { ok: true; message: string; data: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

function toFieldErrors(error: z.ZodError) {
  const flattened = error.flatten().fieldErrors;
  return Object.fromEntries(
    Object.entries(flattened)
      .filter(([, messages]) => Array.isArray(messages) && messages.length > 0)
      .map(([field, messages]) => {
        const firstMessage = Array.isArray(messages) ? messages[0] : undefined;
        return [field, firstMessage ?? "Neispravan unos."];
      }),
  );
}

function revalidateFinalInvoicePaths(id?: string) {
  revalidatePath("/finance/reports");
  if (id) {
    revalidatePath(`/finance/reports/${id}`);
    revalidatePath(`/finance/reports/${id}/edit`);
  }
}

export async function createFinalInvoiceAction(
  payload: unknown,
): Promise<ActionState<{ id: string }>> {
  const parsed = upsertFinalInvoiceSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Provjerite unesene podatke.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  if (parsed.data.dueDate < parsed.data.issueDate) {
    return {
      ok: false,
      message: "Provjerite unesene podatke.",
      fieldErrors: { dueDate: "Rok dospijeća ne može biti prije datuma izdavanja." },
    };
  }

  try {
    const created = await finalInvoicesRepository.create({
      ...parsed.data,
      eventId: parsed.data.eventId || undefined,
      offerId: parsed.data.offerId || undefined,
      advanceInvoiceId: parsed.data.advanceInvoiceId || undefined,
    });

    revalidateFinalInvoicePaths(created.id);

    return {
      ok: true,
      message: "Faktura je uspješno kreirana.",
      data: { id: created.id },
    };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Kreiranje fakture nije uspjelo.",
    };
  }
}

export async function updateFinalInvoiceAction(
  payload: unknown,
): Promise<ActionState<{ id: string }>> {
  const parsed = upsertFinalInvoiceSchema.extend({ id: z.string().min(1) }).safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Provjerite unesene podatke.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  if (parsed.data.dueDate < parsed.data.issueDate) {
    return {
      ok: false,
      message: "Provjerite unesene podatke.",
      fieldErrors: { dueDate: "Rok dospijeća ne može biti prije datuma izdavanja." },
    };
  }

  try {
    const updated = await finalInvoicesRepository.update(parsed.data.id, {
      ...parsed.data,
      eventId: parsed.data.eventId || undefined,
      offerId: parsed.data.offerId || undefined,
      advanceInvoiceId: parsed.data.advanceInvoiceId || undefined,
    });

    revalidateFinalInvoicePaths(updated.id);

    return {
      ok: true,
      message: "Faktura je uspješno ažurirana.",
      data: { id: updated.id },
    };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Ažuriranje fakture nije uspjelo.",
    };
  }
}

export async function updateFinalInvoiceStatusAction(
  payload: unknown,
): Promise<ActionState<{ id: string; status: FinalInvoiceStatus }>> {
  const parsed = updateStatusSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Status nije validan.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  try {
    const updated = await finalInvoicesRepository.updateStatus(parsed.data.id, parsed.data.status);
    revalidateFinalInvoicePaths(updated.id);

    return {
      ok: true,
      message: "Status fakture je ažuriran.",
      data: { id: updated.id, status: updated.status },
    };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Ažuriranje statusa nije uspjelo.",
    };
  }
}

export async function registerFinalInvoicePaymentAction(
  payload: unknown,
): Promise<ActionState<{ id: string }>> {
  const parsed = registerPaymentSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Provjerite podatke o uplati.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  try {
    const updated = await finalInvoicesRepository.recordPayment(parsed.data.id, {
      date: parsed.data.date,
      amount: parsed.data.amount,
      method: parsed.data.method,
    });

    revalidateFinalInvoicePaths(updated.id);

    return {
      ok: true,
      message: "Uplata je uspješno evidentirana.",
      data: { id: updated.id },
    };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Evidentiranje uplate nije uspjelo.",
    };
  }
}

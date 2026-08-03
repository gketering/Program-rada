"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AdvanceInvoiceActionState } from "@/app/finance/payments/action-state";
import { advanceInvoicesRepository } from "@/lib/db/repositories";
import type { AdvanceInvoiceStatus } from "@/lib/db/repositories/advance-invoices-repository";

const createSchema = z.object({
  offerId: z.string().uuid("Odaberite ponudu."),
  issueDate: z.string().trim().min(1, "Datum je obavezan."),
  dueDate: z.string().trim().min(1, "Rok dospijeća je obavezan."),
  advanceAmount: z.coerce.number().positive("Iznos avansa mora biti veći od 0."),
  notes: z.string().trim().max(5000, "Napomena može imati najviše 5000 karaktera.").default(""),
});

const updateSchema = z.object({
  id: z.string().uuid("Predračun nije validan."),
  dueDate: z.string().trim().min(1, "Rok dospijeća je obavezan."),
  advanceAmount: z.coerce.number().positive("Iznos avansa mora biti veći od 0."),
  notes: z.string().trim().max(5000, "Napomena može imati najviše 5000 karaktera.").default(""),
});

const statusSchema = z.object({
  id: z.string().uuid("Predračun nije validan."),
  status: z.enum(["Nacrt", "Poslano", "Plaćeno", "Otkazano"]),
});

function toActionError(message: string, fieldErrors?: Record<string, string[]>): AdvanceInvoiceActionState {
  return {
    ok: false,
    message,
    fieldErrors,
  };
}

function normalizePrismaError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return "Dokument sa istim brojem već postoji.";
    if (error.code === "P2025") return "Predračun nije pronađen.";
    if (error.code === "P2003") return "Akcija nije dozvoljena zbog povezanih podataka.";
  }

  if (error instanceof Error) return error.message;
  return "Došlo je do greške. Pokušajte ponovo.";
}

export async function createAdvanceInvoiceAction(
  _previousState: AdvanceInvoiceActionState,
  formData: FormData,
): Promise<AdvanceInvoiceActionState> {
  const parsed = createSchema.safeParse({
    offerId: formData.get("offerId"),
    issueDate: formData.get("issueDate"),
    dueDate: formData.get("dueDate"),
    advanceAmount: formData.get("advanceAmount"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return toActionError("Provjerite unesene podatke.", parsed.error.flatten().fieldErrors);
  }

  if (parsed.data.dueDate < parsed.data.issueDate) {
    return toActionError("Provjerite unesene podatke.", {
      dueDate: ["Rok dospijeća ne može biti prije datuma dokumenta."],
    });
  }

  try {
    const created = await advanceInvoicesRepository.createFromOffer({
      offerId: parsed.data.offerId,
      issueDate: parsed.data.issueDate,
      dueDate: parsed.data.dueDate,
      advanceAmount: parsed.data.advanceAmount,
      notes: parsed.data.notes,
    });

    revalidatePath("/finance/payments");
    revalidatePath(`/finance/payments/${created.id}`);

    return {
      ok: true,
      message: "Predračun je uspješno kreiran.",
      invoiceId: created.id,
    };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

export async function updateAdvanceInvoiceAction(
  _previousState: AdvanceInvoiceActionState,
  formData: FormData,
): Promise<AdvanceInvoiceActionState> {
  const parsed = updateSchema.safeParse({
    id: formData.get("id"),
    dueDate: formData.get("dueDate"),
    advanceAmount: formData.get("advanceAmount"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return toActionError("Provjerite unesene podatke.", parsed.error.flatten().fieldErrors);
  }

  try {
    const updated = await advanceInvoicesRepository.update(parsed.data.id, {
      dueDate: parsed.data.dueDate,
      advanceAmount: parsed.data.advanceAmount,
      notes: parsed.data.notes,
    });

    revalidatePath("/finance/payments");
    revalidatePath(`/finance/payments/${updated.id}`);

    return {
      ok: true,
      message: "Predračun je uspješno ažuriran.",
      invoiceId: updated.id,
    };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

export async function updateAdvanceInvoiceStatusAction(
  _previousState: AdvanceInvoiceActionState,
  formData: FormData,
): Promise<AdvanceInvoiceActionState> {
  const parsed = statusSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return toActionError("Status nije validan.", parsed.error.flatten().fieldErrors);
  }

  try {
    const updated = await advanceInvoicesRepository.updateStatus(
      parsed.data.id,
      parsed.data.status as AdvanceInvoiceStatus,
    );

    revalidatePath("/finance/payments");
    revalidatePath(`/finance/payments/${updated.id}`);

    return {
      ok: true,
      message: "Status je ažuriran.",
      invoiceId: updated.id,
    };
  } catch (error) {
    return toActionError(normalizePrismaError(error));
  }
}

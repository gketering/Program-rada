"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { productionRepository } from "@/lib/db/repositories/production-repository";
import type { ProductionStatus } from "@/types/production";

const productionStatusSchema = z.enum(["Planirano", "U pripremi", "Završeno"]);

export type ProductionActionState = {
  ok: boolean;
  message: string;
  planId?: string;
  fieldErrors?: Record<string, string[]>;
};

export const initialProductionActionState: ProductionActionState = {
  ok: false,
  message: "",
};

function revalidateProductionPaths(id?: string) {
  revalidatePath("/production");
  revalidatePath("/production/timeline");
  if (id) {
    revalidatePath(`/production/${id}`);
  }
}

export async function createProductionAction(
  _previousState: ProductionActionState,
  formData: FormData,
): Promise<ProductionActionState> {
  const parsed = z.object({ eventId: z.string().uuid("Odaberite događaj.") }).safeParse({
    eventId: String(formData.get("eventId") ?? ""),
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "Provjerite odabrani događaj.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const plan = await productionRepository.createFromEvent(parsed.data.eventId);
    revalidateProductionPaths(plan.id);
    return {
      ok: true,
      message: "Plan proizvodnje je uspješno generisan.",
      planId: plan.id,
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Generisanje plana nije uspjelo.",
    };
  }
}

export async function updateProductionStatusAction(payload: unknown) {
  const parsed = z.object({
    id: z.string().uuid("Neispravan plan proizvodnje."),
    status: productionStatusSchema,
  }).safeParse(payload);

  if (!parsed.success) {
    return { ok: false as const, message: "Status nije validan." };
  }

  try {
    const updated = await productionRepository.updateStatus(parsed.data.id, parsed.data.status as ProductionStatus);
    revalidateProductionPaths(updated.id);
    return { ok: true as const, message: "Status plana je ažuriran." };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "Ažuriranje statusa nije uspjelo." };
  }
}

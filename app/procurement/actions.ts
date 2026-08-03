"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { procurementRepository, type ProcurementUiStatus } from "@/lib/db/repositories/procurement-repository";

export type ProcurementActionState = {
  ok: boolean;
  message: string;
  procurementIds?: string[];
  fieldErrors?: Record<string, string[]>;
};

export const initialProcurementActionState: ProcurementActionState = {
  ok: false,
  message: "",
};

function revalidateProcurementPaths(id?: string) {
  revalidatePath("/procurement");
  revalidatePath("/procurement/list");
  if (id) {
    revalidatePath(`/procurement/${id}`);
  }
}

export async function createProcurementAction(
  _previousState: ProcurementActionState,
  formData: FormData,
): Promise<ProcurementActionState> {
  const parsed = z.object({ productionPlanId: z.string().uuid("Odaberite plan proizvodnje.") }).safeParse({
    productionPlanId: String(formData.get("productionPlanId") ?? ""),
  });

  if (!parsed.success) {
    return { ok: false, message: "Provjerite odabrani plan proizvodnje.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    const procurementIds = await procurementRepository.createFromProductionPlan(parsed.data.productionPlanId);
    revalidateProcurementPaths(procurementIds[0]);
    return { ok: true, message: "Nabavka je uspješno generisana.", procurementIds };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Generisanje nabavke nije uspjelo." };
  }
}

export async function updateProcurementStatusAction(payload: unknown) {
  const parsed = z.object({
    id: z.string().uuid("Neispravna nabavka."),
    status: z.enum(["Nacrt", "Poslano", "Primljeno"]),
  }).safeParse(payload);

  if (!parsed.success) {
    return { ok: false as const, message: "Status nije validan." };
  }

  try {
    const updated = await procurementRepository.updateStatus(parsed.data.id, parsed.data.status as ProcurementUiStatus);
    revalidateProcurementPaths(updated.id);
    return { ok: true as const, message: "Status nabavke je ažuriran." };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "Ažuriranje statusa nije uspjelo." };
  }
}

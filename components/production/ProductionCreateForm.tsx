"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Factory, Plus } from "lucide-react";
import { createProductionAction, initialProductionActionState } from "@/app/production/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { ProductionEventOption } from "@/types/production";

export function ProductionCreateForm({ eventOptions }: { eventOptions: ProductionEventOption[] }) {
  const router = useRouter();
  const [selectedEventId, setSelectedEventId] = useState(eventOptions[0]?.id ?? "");
  const [state, action] = useActionState(createProductionAction, initialProductionActionState);

  useEffect(() => {
    if (state.ok && state.planId) {
      router.push(`/production/${state.planId}`);
      router.refresh();
    }
  }, [router, state.ok, state.planId]);

  return (
    <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
      <CardContent className="p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Factory className="size-5" /></span>
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Generiši plan proizvodnje</h2>
            <p className="mt-1 text-xs text-slate-500">Plan se automatski formira iz postojećeg događaja, menija i receptura.</p>
          </div>
        </div>
        <form action={action} className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div className="space-y-2">
            <Label htmlFor="eventId">Događaj</Label>
            <select
              id="eventId"
              name="eventId"
              value={selectedEventId}
              onChange={(event) => setSelectedEventId(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              required
            >
              {eventOptions.length === 0 ? <option value="">Nema dostupnih događaja</option> : null}
              {eventOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.code} · {option.name} · {option.clientName} · {option.menuCount} menija
                </option>
              ))}
            </select>
            {state.fieldErrors?.eventId?.[0] ? <p className="text-xs text-rose-700">{state.fieldErrors.eventId[0]}</p> : null}
          </div>
          <Button type="submit" className="h-10 w-full rounded-xl bg-slate-950 px-5 text-white md:w-auto" disabled={eventOptions.length === 0}>
            <Plus className="size-4" /> Generiši plan
          </Button>
        </form>
        {state.message && !state.ok ? <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.message}</p> : null}
      </CardContent>
    </Card>
  );
}

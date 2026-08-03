"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowLeft, CalendarDays, ChefHat, Factory, Layers3, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { updateProductionStatusAction } from "@/app/production/actions";
import { StatusBadge, productionStatusLabels } from "./ProductionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format-currency";
import type { ProductionPlan, ProductionStatus } from "@/types/production";

const statuses: ProductionStatus[] = ["Planirano", "U pripremi", "Završeno"];

export function ProductionTaskWorkspace({ plan }: { plan: ProductionPlan }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateStatus(status: ProductionStatus) {
    startTransition(async () => {
      const result = await updateProductionStatusAction({ id: plan.id, status });
      if (!result.ok) {
        setError(result.message);
        return;
      }

      setError(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-7">
      <header>
        <Button nativeButton={false} render={<Link href="/production" />} variant="ghost" className="-ml-2 mb-4 text-slate-500"><ArrowLeft className="size-4" /> Proizvodnja</Button>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{plan.number}</h1>
              <StatusBadge status={plan.status} />
            </div>
            <p className="mt-3 text-sm text-slate-500">{plan.eventName} · {formatDate(plan.eventDate)} · {plan.clientName}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {statuses.map((status) => (
              <Button key={status} type="button" variant={plan.status === status ? "default" : "outline"} className={`h-10 rounded-xl ${plan.status === status ? "bg-slate-950 text-white" : "border-slate-200 bg-white"}`} disabled={isPending} onClick={() => updateStatus(status)}>
                {productionStatusLabels[status]}
              </Button>
            ))}
          </div>
        </div>
      </header>

      {error ? <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-100">{error}</div> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric icon={ChefHat} label="Broj receptura" value={String(plan.recipeCount)} />
        <Metric icon={Factory} label="Ukupan food cost" value={formatCurrency(plan.totalFoodCost)} />
        <Metric icon={CalendarDays} label="Datum događaja" value={formatDate(plan.eventDate)} />
        <Metric icon={Users} label="Klijent" value={plan.clientName} />
      </div>

      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-6">
          <div className="mb-6 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Layers3 className="size-5" /></span><div><h2 className="text-lg font-semibold text-slate-950">Grupisane recepture</h2><p className="mt-1 text-xs text-slate-500">Ako se ista receptura pojavljuje u više menija, prikazana je kao jedna proizvodna stavka sa ukupnom količinom.</p></div></div>
          <div className="space-y-4">
            {plan.lines.map((line) => (
              <div key={line.id} className="rounded-[20px] border border-slate-200 bg-white p-5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">{line.recipeCode}</p>
                    <h3 className="mt-1 text-lg font-semibold text-slate-950">{line.recipeName}</h3>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:min-w-[320px]">
                    <Info label="Potrebna količina" value={`${formatQuantity(line.requiredQuantity)} ${line.unit}`} />
                    <Info label="Food cost" value={formatCurrency(line.foodCost)} />
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {line.sources.map((source) => (
                    <div key={source.id} className="flex flex-col gap-1 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <span className="font-medium text-slate-900">{source.menuCode} · {source.menuName}</span>
                        <span className="ml-2 text-slate-500">{source.menuType || "Meni"}</span>
                      </div>
                      <Badge variant="secondary">{source.guestCount} gostiju · {formatQuantity(source.requiredQuantity)} {line.unit}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-5"><span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700"><Icon className="size-5" /></span><p className="mt-5 text-xs text-slate-500">{label}</p><p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">{value}</p></CardContent></Card>;
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 font-semibold text-slate-950">{value}</p></div>;
}

function formatQuantity(value: number) {
  return new Intl.NumberFormat("sr-Latn-RS", { minimumFractionDigits: 0, maximumFractionDigits: 3 }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("sr-Latn-RS", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(`${value}T12:00:00`));
}

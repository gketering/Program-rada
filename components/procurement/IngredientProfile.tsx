"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowLeft, CircleDollarSign, Factory, Package, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import { updateProcurementStatusAction } from "@/app/procurement/actions";
import { procurementStatusLabels } from "./labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format-currency";
import type { ProcurementRecord, ProcurementStatus } from "@/types/procurement";

const statuses: ProcurementStatus[] = ["Nacrt", "Poslano", "Primljeno"];

export function IngredientProfile({ item }: { item: ProcurementRecord }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateStatus(status: ProcurementStatus) {
    startTransition(async () => {
      const result = await updateProcurementStatusAction({ id: item.id, status });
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
        <Button nativeButton={false} render={<Link href="/procurement" />} variant="ghost" className="-ml-2 mb-4 text-slate-500"><ArrowLeft className="size-4" /> Nabavka</Button>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3"><h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{item.number}</h1><StatusBadge status={item.status} /></div>
            <p className="mt-3 text-sm text-slate-500">{item.productionPlanNumber} · {item.eventName} · {item.supplierName}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {statuses.map((status) => <Button key={status} type="button" variant={item.status === status ? "default" : "outline"} className={`h-10 rounded-xl ${item.status === status ? "bg-slate-950 text-white" : "border-slate-200 bg-white"}`} disabled={isPending} onClick={() => updateStatus(status)}>{procurementStatusLabels[status]}</Button>)}
          </div>
        </div>
      </header>

      {error ? <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-100">{error}</div> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric icon={Factory} label="Plan proizvodnje" value={item.productionPlanNumber} />
        <Metric icon={Store} label="Dobavljač" value={item.supplierName} />
        <Metric icon={Package} label="Broj stavki" value={String(item.items.length)} />
        <Metric icon={CircleDollarSign} label="Procijenjeni trošak" value={formatCurrency(item.totalAmount)} />
      </div>

      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-6">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Stavke nabavke</h2>
              <p className="mt-1 text-xs text-slate-500">Prikazani su samo artikli koje je potrebno kupiti na osnovu stanja zalihe.</p>
            </div>
            <Badge variant="secondary">{item.date}</Badge>
          </div>
          <div className="overflow-x-auto rounded-[20px] border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Artikal</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Potrebno</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Trenutno stanje</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Za kupovinu</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Jedinica</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Procijenjeni trošak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {item.items.map((line) => (
                  <tr key={line.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3"><p className="font-semibold text-slate-900">{line.itemCode}</p><p className="text-xs text-slate-500">{line.itemName}</p></td>
                    <td className="px-4 py-3 text-slate-700">{formatQuantity(line.requiredQuantity)}</td>
                    <td className="px-4 py-3 text-slate-700">{formatQuantity(line.currentStock)}</td>
                    <td className="px-4 py-3 text-slate-700">{formatQuantity(line.quantityToPurchase)}</td>
                    <td className="px-4 py-3 text-slate-700">{line.unit}</td>
                    <td className="px-4 py-3 font-semibold text-slate-950">{formatCurrency(line.estimatedCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatusBadge({ status }: { status: ProcurementStatus }) {
  const style = status === "Primljeno" ? "bg-green-100 text-green-700" : status === "Poslano" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600";
  return <Badge className={style}>{procurementStatusLabels[status]}</Badge>;
}

function Metric({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-5"><span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700"><Icon className="size-5" /></span><p className="mt-5 text-xs text-slate-500">{label}</p><p className="mt-2 text-xl font-semibold tracking-[-0.03em] text-slate-950">{value}</p></CardContent></Card>;
}

function formatQuantity(value: number) {
  return new Intl.NumberFormat("sr-Latn-RS", { minimumFractionDigits: 0, maximumFractionDigits: 3 }).format(value);
}

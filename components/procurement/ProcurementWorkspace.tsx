"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Factory, Plus, Search } from "lucide-react";
import { createProcurementAction, initialProcurementActionState } from "@/app/procurement/actions";
import { procurementStatusLabels } from "./labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ProcurementListItem, ProcurementPlanOption, ProcurementStatus } from "@/types/procurement";

const statuses: Array<"Svi" | ProcurementStatus> = ["Svi", "Nacrt", "Poslano", "Primljeno"];

export function ProcurementWorkspace({ procurements, productionPlans, filters, total, page, totalPages }: {
  procurements: ProcurementListItem[];
  productionPlans: ProcurementPlanOption[];
  filters: { q: string; status: "Svi" | ProcurementStatus };
  total: number;
  page: number;
  totalPages: number;
}) {
  const router = useRouter();
  const [selectedPlanId, setSelectedPlanId] = useState(productionPlans[0]?.id ?? "");
  const [state, action] = useActionState(createProcurementAction, initialProcurementActionState);

  useEffect(() => {
    if (state.ok && state.procurementIds?.length) {
      router.push(`/procurement/${state.procurementIds[0]}`);
      router.refresh();
    }
  }, [router, state.ok, state.procurementIds]);

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Nabavka</h1>
          <p className="mt-2 text-sm text-slate-500">Liste nabavke se automatski generišu iz postojećih planova proizvodnje.</p>
        </div>
      </header>

      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-5">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Factory className="size-5" /></span>
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Generiši nabavku</h2>
              <p className="mt-1 text-xs text-slate-500">Sistem računa potrebne količine, trenutno stanje i količinu za kupovinu bez ručnog unosa.</p>
            </div>
          </div>
          <form action={action} className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <div className="space-y-2">
              <label htmlFor="productionPlanId" className="text-sm font-medium text-slate-700">Plan proizvodnje</label>
              <select id="productionPlanId" name="productionPlanId" value={selectedPlanId} onChange={(event) => setSelectedPlanId(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm" required>
                {productionPlans.length === 0 ? <option value="">Nema dostupnih planova</option> : null}
                {productionPlans.map((plan) => <option key={plan.id} value={plan.id}>{plan.number} · {plan.eventName} · {plan.clientName}</option>)}
              </select>
              {state.fieldErrors?.productionPlanId?.[0] ? <p className="text-xs text-rose-700">{state.fieldErrors.productionPlanId[0]}</p> : null}
            </div>
            <Button type="submit" className="h-10 w-full rounded-xl bg-slate-950 px-5 text-white md:w-auto" disabled={productionPlans.length === 0}>
              <Plus className="size-4" /> Generiši
            </Button>
          </form>
          {state.message && !state.ok ? <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.message}</p> : null}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Ukupno nabavki" value={String(total)} />
        <Stat label="Nacrti" value={String(procurements.filter((entry) => entry.status === "Nacrt").length)} />
        <Stat label="Primljeno" value={String(procurements.filter((entry) => entry.status === "Primljeno").length)} />
      </div>

      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-4">
          <form action="/procurement" className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_auto]">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input name="q" defaultValue={filters.q} className="h-10 rounded-xl border-slate-200 pl-10" placeholder="Pretraga po broju, planu, događaju ili dobavljaču..." />
            </label>
            <select name="status" defaultValue={filters.status} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm">
              {statuses.map((status) => <option key={status} value={status}>{status === "Svi" ? "Svi statusi" : procurementStatusLabels[status]}</option>)}
            </select>
            <input type="hidden" name="page" value="1" />
            <Button type="submit" variant="outline" className="h-10 w-full rounded-xl md:w-auto">Primijeni</Button>
          </form>
        </CardContent>
      </Card>

      {procurements.length === 0 ? (
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200"><CardContent className="p-10 text-center text-sm text-slate-500">Nema nabavki za prikaz.</CardContent></Card>
      ) : (
        <>
          <Card className="rounded-[22px] py-0 shadow-none ring-slate-200 md:hidden">
            <CardContent className="space-y-3 p-3">
              {procurements.map((entry) => (
                <div key={entry.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/procurement/${entry.id}`} className="font-semibold text-slate-900 hover:underline">{entry.number}</Link>
                    <StatusBadge status={entry.status} />
                  </div>
                  <div className="mt-3 space-y-1 text-sm text-slate-700">
                    <p>Plan: {entry.productionPlanNumber}</p>
                    <p>Događaj: {entry.eventName}</p>
                    <p>Dobavljač: {entry.supplierName}</p>
                    <p>Kreirano: {formatDate(entry.createdAt)}</p>
                  </div>
                  <div className="mt-4">
                    <Button nativeButton={false} render={<Link href={`/procurement/${entry.id}`} />} variant="outline" className="h-10 w-full">Otvori</Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="hidden rounded-[22px] py-0 shadow-none ring-slate-200 md:block">
            <CardContent className="p-0">
              <div className="overflow-x-auto rounded-[22px]">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Broj nabavke</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Plan proizvodnje</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Događaj</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Dobavljač</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Kreirano</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {procurements.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-900"><Link href={`/procurement/${entry.id}`} className="hover:underline">{entry.number}</Link></td>
                        <td className="px-4 py-3 text-slate-700">{entry.productionPlanNumber}</td>
                        <td className="px-4 py-3 text-slate-700">{entry.eventName}</td>
                        <td className="px-4 py-3 text-slate-700">{entry.supplierName}</td>
                        <td className="px-4 py-3"><StatusBadge status={entry.status} /></td>
                        <td className="px-4 py-3 text-slate-700">{formatDate(entry.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {total > 0 ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-sm text-slate-500">Stranica {page} od {totalPages}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button nativeButton={false} render={<Link href={buildPageHref(filters, Math.max(1, page - 1))} />} variant="outline" className="w-full sm:w-auto" disabled={page <= 1}>Prethodna</Button>
            <Button nativeButton={false} render={<Link href={buildPageHref(filters, Math.min(totalPages, page + 1))} />} variant="outline" className="w-full sm:w-auto" disabled={page >= totalPages}>Sljedeća</Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StatusBadge({ status }: { status: ProcurementStatus }) {
  const style = status === "Primljeno" ? "bg-green-100 text-green-700" : status === "Poslano" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600";
  return <Badge className={style}>{procurementStatusLabels[status]}</Badge>;
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-[20px] border bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-semibold text-slate-950">{value}</p></div>;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("sr-Latn-RS", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));
}

function buildPageHref(filters: { q: string; status: "Svi" | ProcurementStatus }, page: number) {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.status) query.set("status", filters.status);
  query.set("page", String(page));
  return `/procurement?${query.toString()}`;
}

import Link from "next/link";
import { Factory, Search } from "lucide-react";
import { ProductionCreateForm } from "./ProductionCreateForm";
import { StatusBadge } from "./ProductionCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ProductionEventOption, ProductionPlanListItem, ProductionStatus } from "@/types/production";

const statusOptions: Array<"Svi" | ProductionStatus> = ["Svi", "Planirano", "U pripremi", "Završeno"];

export function ProductionDashboard({
  plans,
  eventOptions,
  filters,
  total,
  page,
  totalPages,
}: {
  plans: ProductionPlanListItem[];
  eventOptions: ProductionEventOption[];
  filters: { q: string; status: "Svi" | ProductionStatus };
  total: number;
  page: number;
  totalPages: number;
}) {
  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Proizvodnja</h1>
          <p className="mt-2 text-sm text-slate-500">Plan proizvodnje se automatski generiše iz događaja, dodijeljenih menija i receptura.</p>
        </div>
        <Button nativeButton={false} render={<Link href="/production/timeline" />} className="h-11 rounded-xl bg-slate-950 px-5 text-white">
          Dnevni raspored
        </Button>
      </header>

      <ProductionCreateForm eventOptions={eventOptions} />

      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Ukupno planova" value={String(total)} />
        <Stat label="Planirano" value={String(plans.filter((plan) => plan.status === "Planirano").length)} />
        <Stat label="U pripremi" value={String(plans.filter((plan) => plan.status === "U pripremi").length)} />
      </div>

      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-4">
          <form action="/production" className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_auto]">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input name="q" defaultValue={filters.q} placeholder="Pretraga po broju plana, događaju ili klijentu..." className="h-10 rounded-xl border-slate-200 pl-10" />
            </label>
            <select name="status" defaultValue={filters.status} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm">
              {statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            <input type="hidden" name="page" value="1" />
            <Button type="submit" variant="outline" className="h-10 w-full rounded-xl md:w-auto">Primijeni</Button>
          </form>
        </CardContent>
      </Card>

      {plans.length === 0 ? (
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-10 text-center text-sm text-slate-500">
            Nema planova proizvodnje za prikaz.
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="rounded-[22px] py-0 shadow-none ring-slate-200 md:hidden">
            <CardContent className="space-y-3 p-3">
              {plans.map((plan) => (
                <div key={plan.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/production/${plan.id}`} className="font-semibold text-slate-900 hover:underline">{plan.number}</Link>
                    <StatusBadge status={plan.status} />
                  </div>
                  <div className="mt-3 space-y-1 text-sm text-slate-700">
                    <p>Događaj: {plan.eventName}</p>
                    <p>Datum: {formatDate(plan.eventDate)}</p>
                    <p>Klijent: {plan.clientName}</p>
                    <p>Recepture: {plan.recipeCount}</p>
                  </div>
                  <div className="mt-4">
                    <Button nativeButton={false} render={<Link href={`/production/${plan.id}`} />} variant="outline" className="h-10 w-full">Otvori</Button>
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
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Broj plana</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Događaj</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Datum događaja</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Klijent</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Broj receptura</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Kreirano</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {plans.map((plan) => (
                      <tr key={plan.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-900"><Link href={`/production/${plan.id}`} className="hover:underline">{plan.number}</Link></td>
                        <td className="px-4 py-3 text-slate-700">{plan.eventName}</td>
                        <td className="px-4 py-3 text-slate-700">{formatDate(plan.eventDate)}</td>
                        <td className="px-4 py-3 text-slate-700">{plan.clientName}</td>
                        <td className="px-4 py-3"><StatusBadge status={plan.status} /></td>
                        <td className="px-4 py-3 text-slate-700">{plan.recipeCount}</td>
                        <td className="px-4 py-3 text-slate-700">{formatDateTime(plan.createdAt)}</td>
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

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-[20px] border bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-semibold text-slate-950">{value}</p></div>;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("sr-Latn-RS", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(`${value}T12:00:00`));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("sr-Latn-RS", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));
}

function buildPageHref(filters: { q: string; status: "Svi" | ProductionStatus }, page: number) {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.status) query.set("status", filters.status);
  query.set("page", String(page));
  return `/production?${query.toString()}`;
}

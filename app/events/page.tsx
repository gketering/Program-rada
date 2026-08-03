import Link from "next/link";
import { CalendarDays, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { EventListToast } from "@/components/events/EventListToast";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { eventsRepository } from "@/lib/db/repositories";
import { formatCurrency } from "@/lib/format-currency";
import type { EventStatus, EventType } from "@/types/event";
import { unstable_noStore as noStore } from "next/cache";

const statusOptions: Array<"Svi" | EventStatus> = ["Svi", "Ponuda", "Čeka avans", "Avans primljen", "Potvrđeno", "U toku", "Završeno", "Otkazano"];
const typeOptions: Array<"Svi" | EventType> = ["Svi", "Svadba", "Krštenje", "Rođendan", "Firma", "Privatni događaj", "Slava", "Ostalo"];

type EventsSearchParams = {
  q?: string;
  status?: "Svi" | EventStatus;
  type?: "Svi" | EventType;
  sort?: "dateDesc" | "dateAsc" | "totalDesc" | "totalAsc" | "newest";
  page?: string;
  toast?: "deleted";
};

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<EventsSearchParams>;
}) {
  noStore();
  const params = await searchParams;
  const page = Number(params.page ?? "1");
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const result = await eventsRepository.listPaginated({
    search: params.q?.trim() ?? "",
    status: statusOptions.includes((params.status ?? "Svi") as "Svi" | EventStatus)
      ? (params.status as "Svi" | EventStatus)
      : "Svi",
    type: typeOptions.includes((params.type ?? "Svi") as "Svi" | EventType)
      ? (params.type as "Svi" | EventType)
      : "Svi",
    sort: params.sort ?? "dateDesc",
    page: safePage,
    pageSize: 10,
  });

  const totalValue = result.events.reduce((sum, event) => sum + event.totalValue, 0);

  return (
    <AppShell>
      <div className="space-y-6">
        <EventListToast toast={params.toast} />
        <PageHeader
          title="Događaji"
          description="Pregled, pretraga i upravljanje svim događajima."
          actionLabel="Novi događaj"
          actionIcon={<Plus className="size-4" />}
          actionHref="/events/new"
        />

        <div className="grid gap-4 md:grid-cols-3">
          <Stat label="Ukupno događaja" value={String(result.total)} />
          <Stat label="Ukupna vrijednost" value={formatCurrency(totalValue)} />
          <Stat
            label="Čekaju avans"
            value={String(result.events.filter((event) => event.status === "Čeka avans").length)}
          />
        </div>

        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="space-y-4 p-4">
            <form action="/events" className="grid gap-3 md:grid-cols-5">
              <Input
                name="q"
                placeholder="Pretraga po nazivu, klijentu ili lokaciji"
                defaultValue={params.q ?? ""}
                className="md:col-span-2"
              />
              <select name="status" defaultValue={params.status ?? "Svi"} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm">
                {statusOptions.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <select name="type" defaultValue={params.type ?? "Svi"} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm">
                {typeOptions.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
              <select name="sort" defaultValue={params.sort ?? "dateDesc"} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm">
                <option value="dateDesc">Datum (najnoviji)</option>
                <option value="dateAsc">Datum (najstariji)</option>
                <option value="totalDesc">Iznos (veći prvo)</option>
                <option value="totalAsc">Iznos (manji prvo)</option>
                <option value="newest">Unos (najnoviji)</option>
              </select>
              <input type="hidden" name="page" value="1" />
              <div className="md:col-span-5 flex flex-col gap-2 sm:flex-row">
                <Button type="submit" variant="outline" className="w-full sm:w-auto">Primijeni</Button>
                <Button nativeButton={false} render={<Link href="/events" />} variant="ghost" className="w-full sm:w-auto">Očisti</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {result.events.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-white p-12 text-center">
            <CalendarDays className="mx-auto mb-3 size-8 text-muted-foreground" />
            <h2 className="font-semibold">Nema pronađenih događaja</h2>
            <p className="mt-1 text-sm text-muted-foreground">Promijenite pretragu ili dodajte novi događaj.</p>
            <Button nativeButton={false} render={<Link href="/events/new" />} className="mt-4">Dodaj događaj</Button>
          </div>
        ) : (
          <>
            <Card className="rounded-xl border bg-white py-0 shadow-sm md:hidden">
              <CardContent className="space-y-3 p-3">
                {result.events.map((event) => {
                  const remaining = event.remainingAmount ?? Math.max(0, event.totalValue - event.advancePaid);
                  return (
                    <div key={event.id} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link href={`/events/${event.id}`} className="font-semibold text-slate-900 hover:underline">
                            {event.clientName || "Nije uneseno"}
                          </Link>
                          <p className="mt-1 text-xs text-slate-500">{formatDate(event.date)} · {event.type}</p>
                        </div>
                        <StatusBadge status={event.status} />
                      </div>
                      <div className="mt-3 grid gap-2 text-sm text-slate-700">
                        <p>Gosti: {event.guestCount}{event.menuCount ? ` · ${event.menuCount} menija` : ""}</p>
                        <p>Ukupno: {formatCurrency(event.totalValue)}</p>
                        <p>Preostalo: {formatCurrency(remaining)}</p>
                      </div>
                      <div className="mt-4">
                        <Button nativeButton={false} render={<Link href={`/events/${event.id}`} />} variant="outline" className="h-10 w-full">
                          Otvori
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card className="hidden rounded-xl border bg-white py-0 shadow-sm md:block">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Datum</TableHead>
                      <TableHead>Klijent</TableHead>
                      <TableHead>Tip</TableHead>
                      <TableHead>Gosti</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Ukupno</TableHead>
                      <TableHead>Preostalo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.events.map((event) => (
                      <TableRow key={event.id} className="cursor-pointer">
                        <TableCell>
                          <Link href={`/events/${event.id}`} className="font-medium hover:underline">
                            {formatDate(event.date)}
                          </Link>
                        </TableCell>
                        <TableCell>{event.clientName || "Nije uneseno"}</TableCell>
                        <TableCell>{event.type}</TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <span>{event.guestCount}</span>
                            {event.menuCount ? <span className="text-xs text-slate-500">{event.menuCount} menija</span> : null}
                          </div>
                        </TableCell>
                        <TableCell><StatusBadge status={event.status} /></TableCell>
                        <TableCell>{formatCurrency(event.totalValue)}</TableCell>
                        <TableCell>{formatCurrency(event.remainingAmount ?? Math.max(0, event.totalValue - event.advancePaid))}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button nativeButton={false} render={<Link href={buildPageHref(params, Math.max(1, result.page - 1))} />} variant="outline" className="w-full sm:w-auto" disabled={result.page <= 1}>Prethodna</Button>
          <p className="text-center text-sm text-slate-500">Stranica {result.page} od {result.totalPages}</p>
          <Button nativeButton={false} render={<Link href={buildPageHref(params, Math.min(result.totalPages, result.page + 1))} />} variant="outline" className="w-full sm:w-auto" disabled={result.page >= result.totalPages}>Sljedeća</Button>
        </div>
      </div>
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) { return <div className="rounded-xl border bg-white p-5 shadow-sm"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>; }
function formatDate(date: string) { return new Intl.DateTimeFormat("sr-Latn-RS", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(`${date}T12:00:00`)); }

function buildPageHref(params: EventsSearchParams, page: number) {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.status) query.set("status", params.status);
  if (params.type) query.set("type", params.type);
  if (params.sort) query.set("sort", params.sort);
  query.set("page", String(page));
  return `/events?${query.toString()}`;
}

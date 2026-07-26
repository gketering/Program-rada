"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, MapPin, Plus, Users } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/common/PageHeader";
import { SearchInput } from "@/components/common/SearchInput";
import { StatusBadge } from "@/components/common/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { getEvents } from "@/lib/events-store";
import type { CateringEvent, EventStatus } from "@/types/event";

const statusOptions: Array<"Svi" | EventStatus> = ["Svi", "Ponuda", "Čeka avans", "Avans", "Potvrđeno", "Završeno", "Otkazano"];

export default function EventsPage() {
  const [events, setEvents] = useState<CateringEvent[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<(typeof statusOptions)[number]>("Svi");

  useEffect(() => setEvents(getEvents()), []);

  const filtered = useMemo(() => events.filter((event) => {
    const haystack = `${event.name} ${event.clientName} ${event.location}`.toLowerCase();
    return haystack.includes(search.toLowerCase()) && (status === "Svi" || event.status === status);
  }).sort((a, b) => a.date.localeCompare(b.date)), [events, search, status]);

  const totalValue = filtered.reduce((sum, event) => sum + event.totalValue, 0);

  return <AppShell><div className="space-y-6">
    <PageHeader title="Događaji" description="Pregled, pretraga i upravljanje svim događajima." actionLabel="Novi događaj" actionIcon={<Plus className="size-4" />} actionHref="/events/new" />

    <div className="grid gap-4 md:grid-cols-3">
      <Stat label="Ukupno događaja" value={String(filtered.length)} />
      <Stat label="Ukupna vrijednost" value={`${totalValue.toLocaleString("bs-BA")} KM`} />
      <Stat label="Čekaju avans" value={String(events.filter((event) => event.status === "Čeka avans").length)} />
    </div>

    <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 sm:flex-row sm:items-center">
      <div className="flex-1"><SearchInput value={search} onChange={setSearch} placeholder="Pretraži događaj, klijenta ili lokaciju..." /></div>
      <select className="h-9 rounded-md border bg-white px-3 text-sm" value={status} onChange={(e) => setStatus(e.target.value as (typeof statusOptions)[number])}>{statusOptions.map((item) => <option key={item}>{item}</option>)}</select>
    </div>

    {filtered.length === 0 ? <div className="rounded-xl border border-dashed bg-white p-12 text-center"><CalendarDays className="mx-auto mb-3 size-8 text-muted-foreground" /><h2 className="font-semibold">Nema pronađenih događaja</h2><p className="mt-1 text-sm text-muted-foreground">Promijeni pretragu ili dodaj novi događaj.</p><Link href="/events/new" className={`${buttonVariants()} mt-4`}>Dodaj događaj</Link></div> :
    <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">{filtered.map((event) => <Link href={`/events/${event.id}`} key={event.id} className="group rounded-xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><div className="flex items-start justify-between gap-3"><div><p className="text-sm text-muted-foreground">{formatDate(event.date)}</p><h2 className="mt-1 text-lg font-semibold group-hover:underline">{event.name}</h2></div><StatusBadge status={event.status} /></div><div className="mt-5 space-y-2 text-sm text-muted-foreground"><p className="flex items-center gap-2"><MapPin className="size-4" />{event.location || "Lokacija nije unesena"}</p><p className="flex items-center gap-2"><Users className="size-4" />{event.guestCount} gostiju</p></div><div className="mt-5 flex items-end justify-between border-t pt-4"><span className="text-sm text-muted-foreground">{event.clientName || event.type}</span><strong>{event.totalValue ? `${event.totalValue.toLocaleString("bs-BA")} KM` : "Cijena nije unesena"}</strong></div></Link>)}</div>}
  </div></AppShell>;
}

function Stat({ label, value }: { label: string; value: string }) { return <div className="rounded-xl border bg-white p-5 shadow-sm"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>; }
function formatDate(date: string) { return new Intl.DateTimeFormat("bs-BA", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(`${date}T12:00:00`)); }

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  HandCoins,
  MapPin,
  PackageCheck,
  Plus,
  Sparkles,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { getEvents } from "@/lib/events-store";
import type { CateringEvent } from "@/types/event";

const focusItems = [
  { title: "Potvrdi konačan broj gostiju", meta: "Svadba · 14.08.", tone: "warning" },
  { title: "Pošalji cijenu za Sara Petak", meta: "20 osoba · Finger food", tone: "danger" },
  { title: "Provjeri pokretnu hladnjaču", meta: "Dragočaj · 15.08.", tone: "neutral" },
];

export default function Home() {
  const [events, setEvents] = useState<CateringEvent[]>([]);

  useEffect(() => setEvents(getEvents()), []);

  const sortedEvents = useMemo(() => [...events].sort((a, b) => a.date.localeCompare(b.date)), [events]);
  const upcomingEvents = sortedEvents.slice(0, 4);
  const openBalance = events.reduce((sum, event) => sum + Math.max(0, event.totalValue - event.advancePaid), 0);
  const activeEvents = events.filter((event) => !["Završeno", "Otkazano"].includes(event.status));
  const confirmedGuests = events
    .filter((event) => ["Avans", "Potvrđeno"].includes(event.status))
    .reduce((sum, event) => sum + event.guestCount, 0);

  return (
    <AppShell>
      <div className="space-y-6 lg:space-y-8">
        <section className="overflow-hidden rounded-[28px] border bg-[linear-gradient(135deg,var(--card)_0%,color-mix(in_oklab,var(--primary)_8%,var(--card))_100%)] p-5 shadow-sm sm:p-7 lg:p-9">
          <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-semibold text-primary shadow-xs backdrop-blur">
                <Sparkles className="size-3.5" /> Petak, 24. juli
              </div>
              <p className="text-sm font-medium text-muted-foreground">Dobro veče, Jovane.</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl lg:text-5xl">Sve važno za posao, bez traženja.</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">Događaji, naplate i obaveze koje trenutno traže tvoju pažnju.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="lg"><CalendarDays className="size-4" /> Pregled sedmice</Button>
              <Button
  nativeButton={false}
  render={<Link href="/events/new" />}
  size="lg"
>
  <Plus className="size-4" />
  Novi događaj
</Button>
            </div>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard icon={CalendarDays} label="Aktivni događaji" value={String(activeEvents.length)} note="4 u narednih 90 dana" trend="+2 ovaj mjesec" />
          <MetricCard icon={Users} label="Potvrđeni gosti" value={String(confirmedGuests)} note="u potvrđenim događajima" trend="prosjek 58 po eventu" />
          <MetricCard icon={UtensilsCrossed} label="Današnji obroci" value="164" note="2 firme za dostavu" trend="spremno 72%" />
          <MetricCard icon={HandCoins} label="Za naplatu" value={`${openBalance.toLocaleString("bs-BA")} KM`} note="otvorena potraživanja" trend="2 avansa kasne" alert />
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(340px,0.75fr)]">
          <div className="overflow-hidden rounded-3xl border bg-card shadow-sm">
            <div className="flex items-center justify-between gap-4 border-b px-5 py-5 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">Naredni događaji</h2>
                <p className="mt-1 text-sm text-muted-foreground">Operativni pregled i otvorene naplate.</p>
              </div>
              <Link href="/events" className="hidden items-center gap-1 text-sm font-semibold text-primary sm:flex">Svi događaji <ArrowRight className="size-4" /></Link>
            </div>
            <div className="divide-y">
              {upcomingEvents.map((event, index) => <EventRow key={event.id} event={event} featured={index === 0} />)}
            </div>
          </div>

          <div className="space-y-6">
            <section className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Današnji fokus</p>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight">3 stvari prije kraja dana</h2>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700"><AlertCircle className="size-5" /></span>
              </div>
              <div className="mt-5 space-y-2">
                {focusItems.map((item) => <FocusItem key={item.title} {...item} />)}
              </div>
              <Button variant="ghost" className="mt-3 w-full justify-between">Otvori sve zadatke <ChevronRight className="size-4" /></Button>
            </section>

            <section className="relative overflow-hidden rounded-3xl bg-[#17251d] p-6 text-white shadow-sm">
              <div className="absolute -right-12 -top-12 size-40 rounded-full bg-white/5" />
              <div className="absolute -bottom-16 right-10 size-32 rounded-full bg-emerald-300/10" />
              <div className="relative">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-white/10"><CircleDollarSign className="size-5" /></span>
                <p className="mt-5 text-sm font-medium text-white/60">Novac koji treba zatvoriti</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight">{openBalance.toLocaleString("bs-BA")} KM</p>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-sm">
                  <span className="text-white/65">Najveće potraživanje</span>
                  <span className="font-semibold">2.272 KM</span>
                </div>
                <Link href="/events" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold">Pregled finansija <ArrowRight className="size-4" /></Link>
              </div>
            </section>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <QuickAction icon={PackageCheck} title="Checklista za event" text="Oprema, inventar i potrošni materijal." />
          <QuickAction icon={Clock3} title="Plan pripreme" text="Rasporedi posao po danima i ljudima." />
          <QuickAction icon={CircleDollarSign} title="Evidentiraj avans" text="Upiši uplatu i zatvori otvorenu obavezu." />
        </section>
      </div>
    </AppShell>
  );
}

function MetricCard({ icon: Icon, label, value, note, trend, alert = false }: { icon: React.ElementType; label: string; value: string; note: string; trend: string; alert?: boolean }) {
  return <article className="group rounded-2xl border bg-card p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md"><div className="flex items-start justify-between gap-4"><div><p className="text-sm font-medium text-muted-foreground">{label}</p><p className="mt-3 text-3xl font-semibold tracking-[-0.04em]">{value}</p></div><span className={`flex size-10 items-center justify-center rounded-xl ${alert ? "bg-amber-100 text-amber-700" : "bg-primary/8 text-primary"}`}><Icon className="size-5" /></span></div><p className="mt-3 text-xs text-muted-foreground">{note}</p><p className={`mt-3 border-t pt-3 text-xs font-medium ${alert ? "text-amber-700" : "text-primary"}`}>{trend}</p></article>;
}

function EventRow({ event, featured }: { event: CateringEvent; featured?: boolean }) {
  const remaining = Math.max(0, event.totalValue - event.advancePaid);
  const date = new Date(`${event.date}T12:00:00`);
  return (
    <Link href={`/events/${event.id}`} className={`group grid gap-4 px-5 py-5 transition hover:bg-muted/35 sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:items-center sm:px-6 ${featured ? "bg-primary/[0.025]" : ""}`}>
      <div className="flex items-center gap-3 sm:block">
        <div className="flex size-14 flex-col items-center justify-center rounded-2xl border bg-background shadow-xs">
          <span className="text-lg font-semibold leading-none">{date.getDate().toString().padStart(2, "0")}</span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{new Intl.DateTimeFormat("bs-BA", { month: "short" }).format(date)}</span>
        </div>
        <div className="sm:hidden"><h3 className="font-semibold">{event.name}</h3><StatusBadge status={event.status} /></div>
      </div>
      <div className="min-w-0">
        <div className="hidden items-center gap-2 sm:flex"><h3 className="truncate font-semibold">{event.name}</h3><StatusBadge status={event.status} /></div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{event.location || "Lokacija nije unesena"}</span>
          <span className="inline-flex items-center gap-1.5"><Users className="size-3.5" />{event.guestCount} gostiju</span>
          {event.startTime && <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" />{event.startTime}</span>}
        </div>
      </div>
      <div className="flex items-end justify-between gap-4 sm:block sm:text-right">
        <div><p className="font-semibold">{event.totalValue ? `${event.totalValue.toLocaleString("bs-BA")} KM` : "Cijena nije unesena"}</p><p className={`mt-1 text-xs ${remaining > 0 ? "text-amber-700" : "text-emerald-700"}`}>{remaining > 0 ? `${remaining.toLocaleString("bs-BA")} KM za naplatu` : "Naplaćeno"}</p></div>
        <ChevronRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground sm:ml-auto sm:mt-3" />
      </div>
    </Link>
  );
}

function FocusItem({ title, meta, tone }: { title: string; meta: string; tone: string }) {
  const toneClass = tone === "danger" ? "bg-red-100 text-red-700" : tone === "warning" ? "bg-amber-100 text-amber-700" : "bg-muted text-muted-foreground";
  return <button className="group flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition hover:bg-muted/35"><span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${toneClass}`}><Check className="size-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{title}</span><span className="block truncate text-xs text-muted-foreground">{meta}</span></span><ChevronRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5" /></button>;
}

function QuickAction({ icon: Icon, title, text }: { icon: React.ElementType; title: string; text: string }) {
  return <button className="group flex items-center gap-4 rounded-2xl border bg-card p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary"><Icon className="size-5" /></span><span className="min-w-0 flex-1"><span className="block font-semibold">{title}</span><span className="mt-1 block text-sm text-muted-foreground">{text}</span></span><ChevronRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5" /></button>;
}

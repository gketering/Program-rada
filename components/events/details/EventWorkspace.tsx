"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, CalendarDays, Check, ChefHat, CircleDollarSign, Clock3,
  Coffee, Container, FileText, GlassWater, IceCreamBowl, Mail, MapPin,
  Package, Pencil, Phone, Trash2, UserRound, Users, Utensils, Wine,
} from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { deleteEvent, getEvents, seedEvents } from "@/lib/events-store";
import type { CateringEvent } from "@/types/event";

const SERVER_EVENTS = JSON.stringify(seedEvents);
const tabs = ["Overview", "Food", "Drinks", "Staff", "Inventory", "Checklist", "Finance", "Notes"] as const;
type Tab = (typeof tabs)[number];

const labels: Record<Tab, string> = {
  Overview: "Pregled", Food: "Hrana", Drinks: "Piće", Staff: "Osoblje",
  Inventory: "Inventar", Checklist: "Kontrolna lista", Finance: "Finansije", Notes: "Napomene",
};

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function snapshot() {
  return JSON.stringify(getEvents());
}

export function EventWorkspace({ eventId }: { eventId: string }) {
  const router = useRouter();
  const eventsJson = useSyncExternalStore(subscribe, snapshot, () => SERVER_EVENTS);
  const event = useMemo(
    () => (JSON.parse(eventsJson) as CateringEvent[]).find((item) => item.id === eventId) ?? null,
    [eventId, eventsJson],
  );
  const [activeTab, setActiveTab] = useState<Tab>("Overview");

  if (!event) {
    return (
      <Card className="mx-auto max-w-xl rounded-[20px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-10 text-center">
          <h1 className="text-xl font-semibold text-slate-950">Događaj nije pronađen</h1>
          <Button nativeButton={false} render={<Link href="/events" />} className="mt-5">Nazad na događaje</Button>
        </CardContent>
      </Card>
    );
  }

  function handleDelete() {
    if (confirm("Obrisati ovaj događaj?")) {
      deleteEvent(eventId);
      router.push("/events");
    }
  }

  return (
    <div className="space-y-6">
      <EventHeader event={event} onDelete={handleDelete} />
      <nav className="overflow-x-auto rounded-2xl bg-white p-1.5 ring-1 ring-slate-200">
        <div className="flex min-w-max gap-1">
          {tabs.map((tab) => (
            <button key={tab} type="button" onClick={() => setActiveTab(tab)} className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${activeTab === tab ? "bg-slate-950 text-white" : "text-slate-500 hover:bg-slate-50 hover:text-slate-950"}`}>
              {labels[tab]}
            </button>
          ))}
        </div>
      </nav>
      <TabContent tab={activeTab} event={event} />
    </div>
  );
}

function EventHeader({ event, onDelete }: { event: CateringEvent; onDelete: () => void }) {
  return (
    <header>
      <Button nativeButton={false} render={<Link href="/events" />} variant="ghost" className="-ml-2 mb-4 text-slate-500">
        <ArrowLeft className="size-4" /> Događaji
      </Button>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{event.name}</h1>
            <StatusBadge status={event.status} />
          </div>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
            <Meta icon={CalendarDays}>{formatDate(event.date)}</Meta>
            <Meta icon={Users}>{event.guestCount} gostiju</Meta>
            <Meta icon={MapPin}>{event.location || "Lokacija nije unesena"}</Meta>
            <Meta icon={Clock3}>{event.startTime || "Vrijeme nije uneseno"}</Meta>
          </div>
        </div>
        <div className="flex gap-2">
          <Button nativeButton={false} render={<Link href={`/events/${event.id}/edit`} />} variant="outline" className="h-10 rounded-xl border-slate-200 px-4 shadow-none">
            <Pencil className="size-4" /> Izmijeni
          </Button>
          <Button variant="destructive" size="icon-lg" onClick={onDelete} aria-label="Obriši događaj" className="rounded-xl">
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}

function Meta({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1.5"><Icon className="size-4" />{children}</span>;
}

function TabContent({ tab, event }: { tab: Tab; event: CateringEvent }) {
  if (tab === "Overview") return <Overview event={event} />;
  if (tab === "Food") return <Food event={event} />;
  if (tab === "Drinks") return <Drinks event={event} />;
  if (tab === "Staff") return <Staff event={event} />;
  if (tab === "Inventory") return <Inventory event={event} />;
  if (tab === "Checklist") return <Checklist />;
  if (tab === "Finance") return <Finance event={event} />;
  return <Notes event={event} />;
}

function Overview({ event }: { event: CateringEvent }) {
  const remaining = Math.max(0, event.totalValue - event.advancePaid);
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <InfoCard title="Klijent" icon={UserRound} tone="violet">
        <Primary>{event.clientName || "Ime nije uneseno"}</Primary>
        <Muted>{event.type}</Muted>
      </InfoCard>
      <InfoCard title="Lokacija" icon={MapPin} tone="blue">
        <Primary>{event.location || "Lokacija nije unesena"}</Primary>
        <Muted>{event.address || "Adresa nije unesena"}</Muted>
      </InfoCard>
      <InfoCard title="Gosti" icon={Users} tone="green">
        <Primary>{event.guestCount} gostiju</Primary>
        <Muted>Potvrđeni broj za pripremu</Muted>
      </InfoCard>
      <InfoCard title="Event timeline" icon={Clock3} tone="orange" className="lg:col-span-2">
        <div className="grid gap-4 sm:grid-cols-3">
          <Timeline label="Dolazak ekipe" value="16:30" />
          <Timeline label="Početak" value={event.startTime || "18:00"} />
          <Timeline label="Završetak" value={event.endTime || "00:00"} />
        </div>
      </InfoCard>
      <InfoCard title="Trenutni status" icon={Check} tone="green">
        <StatusBadge status={event.status} />
        <Muted>Operativni plan je aktivan</Muted>
      </InfoCard>
      <InfoCard title="Avans" icon={CircleDollarSign} tone="orange">
        <Primary>{money(event.advancePaid)}</Primary>
        <Muted>Preostalo {money(remaining)}</Muted>
      </InfoCard>
      <InfoCard title="Kontakt" icon={Phone} tone="blue" className="lg:col-span-2">
        <div className="grid gap-3 sm:grid-cols-2">
          <Meta icon={Phone}>{event.phone || "Telefon nije unesen"}</Meta>
          <Meta icon={Mail}>{event.email || "Email nije unesen"}</Meta>
        </div>
      </InfoCard>
    </div>
  );
}

function Food({ event }: { event: CateringEvent }) {
  return (
    <PanelGrid>
      <ListCard title="Meni" icon={ChefHat} items={(event.menu || "Topli buffet meni\nHladno predjelo\nGlavno jelo i prilozi").split("\n")} wide />
      <ListCard title="Posebni zahtjevi" icon={FileText} items={["Bez glutena · 3 gosta", "Vegetarijanski meni · 4 gosta", "Alergija na orašaste plodove"]} />
      <ListCard title="Deserti" icon={IceCreamBowl} items={["90 porcija sitnih kolača", "Sezonsko voće", "Svadbena torta · klijent donosi"]} />
      <ListCard title="Kasni obrok" icon={Utensils} items={["Mini burgeri · 60 kom", "Pita mix · 4 tepsije", "Serviranje u 23:30"]} />
      <ListCard title="Kuhinjske napomene" icon={Container} items={["Finalna priprema do 15:30", "Toplo držanje od 17:00", "Posebno označiti alergene"]} wide />
    </PanelGrid>
  );
}

function Drinks({ event }: { event: CateringEvent }) {
  return (
    <PanelGrid>
      <ListCard title="Alkohol" icon={Wine} items={["Crno i bijelo vino", "Pivo · 6 gajbi", "Gin, rakija i viski"]} />
      <ListCard title="Bezalkoholna pića" icon={GlassWater} items={(event.drinks || "Sokovi\nMineralna voda\nGazirana pića").split("\n")} />
      <ListCard title="Led" icon={IceCreamBowl} items={["80 kg leda", "Dostava do 16:00", "2 termo kutije"]} />
      <ListCard title="Voda" icon={GlassWater} items={["Negazirana · 60 l", "Gazirana · 40 l", "Voda za osoblje · 20 l"]} />
      <ListCard title="Kafa" icon={Coffee} items={["Espresso aparat", "120 šoljica", "Mlijeko i biljne alternative"]} wide />
    </PanelGrid>
  );
}

function Staff({ event }: { event: CateringEvent }) {
  const staff = [
    ["Milan Jović", "Voditelj događaja", "16:00–00:30"],
    ["Ana Marić", "Voditelj servisa", "16:30–00:30"],
    ["Marko Ilić", "Konobar", "17:00–00:30"],
    ["Sara Đurić", "Kuhinja", "14:00–22:00"],
  ];
  return (
    <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
      <SectionCard title="Dodijeljeno osoblje" icon={Users}>
        <div className="grid gap-3 sm:grid-cols-2">
          {staff.map(([name, role, shift]) => (
            <div key={name} className="rounded-2xl bg-slate-50 p-4">
              <p className="font-semibold text-slate-950">{name}</p>
              <p className="mt-1 text-sm text-slate-500">{role}</p>
              <Badge variant="outline" className="mt-4">{shift}</Badge>
            </div>
          ))}
        </div>
      </SectionCard>
      <div className="space-y-5">
        <InfoCard title="Dolazak" icon={Clock3} tone="blue"><Primary>16:00</Primary><Muted>Briefing u 16:15</Muted></InfoCard>
        <InfoCard title="Odlazak" icon={Clock3} tone="orange"><Primary>00:30</Primary><Muted>Nakon završnog utovara</Muted></InfoCard>
        <InfoCard title="Broj konobara" icon={Users} tone="green"><Primary>{event.waiters || 4}</Primary><Muted>{event.staffNotes || "Raspored potvrđen"}</Muted></InfoCard>
      </div>
    </div>
  );
}

function Inventory({ event }: { event: CateringEvent }) {
  const groups = [
    ["Oprema", Package, [event.equipment || "Pokretna hladnjača", "Barski stolovi · 4", "Produžni kablovi · 3"]],
    ["Stolovi", Container, ["Buffet stolovi · 6", "Barski stolovi · 4", "Radni stolovi · 2"]],
    ["GN posude", Container, ["GN 1/1 · 14", "GN 1/2 · 12", "Poklopci · 26"]],
    ["Posuđe za serviranje", Utensils, ["Ovalni pladnjevi · 18", "Zdjele · 12", "Hvataljke · 20"]],
    ["Termoboxes", Package, ["Veliki · 6", "Mali · 4", "Hladni box · 2"]],
  ] as const;
  return <PanelGrid>{groups.map(([title, icon, items]) => <ListCard key={title} title={title} icon={icon} items={[...items]} />)}</PanelGrid>;
}

const checklistGroups = [
  ["Kuhinja", ["Potvrdi finalni meni", "Pripremi alergene", "Spakuj hladna predjela"]],
  ["Utovar", ["Provjeri inventar", "Utovari termoboxe", "Prebroj GN posude"]],
  ["Transport", ["Potvrdi vozača", "Provjeri rutu", "Temperaturna kontrola"]],
  ["Postavka", ["Postavi buffet", "Pripremi barsku zonu", "Označi alergene"]],
  ["Servis", ["Briefing osoblja", "Kontrola dopune", "Kasni obrok u 23:30"]],
  ["Čišćenje", ["Popis povrata", "Utovar prljavog posuđa", "Završna kontrola lokacije"]],
] as const;

function Checklist() {
  const [completed, setCompleted] = useState(() => new Set(["Kuhinja-0", "Utovar-0"]));
  function toggle(key: string) {
    setCompleted((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }
  return (
    <div className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
      {checklistGroups.map(([group, items]) => (
        <SectionCard key={group} title={group} icon={Check}>
          <div className="space-y-1">
            {items.map((item, index) => {
              const key = `${group}-${index}`;
              const checked = completed.has(key);
              return (
                <button key={item} type="button" onClick={() => toggle(key)} className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left hover:bg-slate-50">
                  <span className={`flex size-5 items-center justify-center rounded border ${checked ? "border-slate-950 bg-slate-950 text-white" : "border-slate-300"}`}>{checked && <Check className="size-3.5" />}</span>
                  <span className={`text-sm ${checked ? "text-slate-400 line-through" : "text-slate-700"}`}>{item}</span>
                </button>
              );
            })}
          </div>
        </SectionCard>
      ))}
    </div>
  );
}

function Finance({ event }: { event: CateringEvent }) {
  const extraCosts = 320;
  const remaining = Math.max(0, event.totalValue - event.advancePaid);
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      <FinanceCard label="Ukupna cijena" value={money(event.totalValue)} color="violet" />
      <FinanceCard label="Uplaćen avans" value={money(event.advancePaid)} color="green" />
      <FinanceCard label="Preostalo" value={money(remaining)} color="orange" />
      <FinanceCard label="Dodatni troškovi" value={money(extraCosts)} color="blue" />
      <SectionCard title="Pregled troškova" icon={CircleDollarSign} className="md:col-span-2 xl:col-span-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Timeline label="Hrana" value={money(event.foodCost)} />
          <Timeline label="Osoblje" value="480 KM" />
          <Timeline label="Transport i oprema" value="320 KM" />
        </div>
      </SectionCard>
    </div>
  );
}

function Notes({ event }: { event: CateringEvent }) {
  return (
    <SectionCard title="Operativne napomene" icon={FileText}>
      <Textarea defaultValue={event.notes || "Klijent je potvrdio raspored. Finalni broj gostiju provjeriti 72 sata prije događaja."} rows={14} className="resize-none rounded-2xl border-0 bg-slate-50 p-5 text-sm leading-7 shadow-none focus-visible:ring-1" />
      <div className="flex justify-end">
        <Badge variant="outline" className="text-slate-500">
          UI nacrt · promjene se još ne čuvaju
        </Badge>
      </div>
    </SectionCard>
  );
}

function PanelGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">{children}</div>;
}

function ListCard({ title, icon, items, wide }: { title: string; icon: React.ElementType; items: string[]; wide?: boolean }) {
  return (
    <SectionCard title={title} icon={icon} className={wide ? "xl:col-span-2" : ""}>
      <ul className="space-y-3">{items.map((item) => <li key={item} className="flex gap-3 text-sm text-slate-600"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-slate-300" />{item}</li>)}</ul>
    </SectionCard>
  );
}

function SectionCard({ title, icon: Icon, children, className = "" }: { title: string; icon: React.ElementType; children: React.ReactNode; className?: string }) {
  return (
    <Card className={`rounded-[20px] py-0 shadow-none ring-slate-200 ${className}`}>
      <CardContent className="p-6">
        <div className="mb-6 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><Icon className="size-5" /></span><h2 className="font-semibold text-slate-950">{title}</h2></div>
        {children}
      </CardContent>
    </Card>
  );
}

function InfoCard({ title, icon: Icon, tone, children, className = "" }: { title: string; icon: React.ElementType; tone: "violet" | "blue" | "green" | "orange"; children: React.ReactNode; className?: string }) {
  const colors = { violet: "bg-violet-100 text-violet-700", blue: "bg-blue-100 text-blue-700", green: "bg-green-100 text-green-700", orange: "bg-orange-100 text-orange-700" };
  return (
    <Card className={`rounded-[20px] py-0 shadow-none ring-slate-200 ${className}`}>
      <CardContent className="p-6">
        <div className="mb-6 flex items-center gap-3"><span className={`flex size-10 items-center justify-center rounded-xl ${colors[tone]}`}><Icon className="size-5" /></span><h2 className="text-sm font-medium text-slate-500">{title}</h2></div>
        <div className="space-y-2">{children}</div>
      </CardContent>
    </Card>
  );
}

function FinanceCard({ label, value, color }: { label: string; value: string; color: "violet" | "green" | "orange" | "blue" }) {
  return <InfoCard title={label} icon={CircleDollarSign} tone={color}><p className="text-3xl font-semibold tracking-[-0.04em] text-slate-950">{value}</p></InfoCard>;
}

function Timeline({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-2 font-semibold text-slate-950">{value}</p></div>;
}

function Primary({ children }: { children: React.ReactNode }) {
  return <p className="text-xl font-semibold tracking-[-0.02em] text-slate-950">{children}</p>;
}

function Muted({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-slate-500">{children}</p>;
}

function money(value: number) {
  return `${value.toLocaleString("bs-BA")} KM`;
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

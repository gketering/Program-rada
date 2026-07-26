"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft, Building2, CalendarDays, CircleDollarSign, Crown,
  FileText, Phone, StickyNote, Tag, UserRound,
} from "lucide-react";
import { ClientEvents } from "./ClientEvents";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { CateringClient } from "@/types/client";

const tabs = ["Overview", "Timeline", "Events", "Notes", "Invoices"] as const;
type Tab = (typeof tabs)[number];
const tabLabels: Record<Tab, string> = {
  Overview: "Pregled",
  Timeline: "Vremenska linija",
  Events: "Događaji",
  Notes: "Napomene",
  Invoices: "Fakture",
};

function clientStatusLabel(status: CateringClient["status"]) {
  return status === "Lead" ? "Potencijalni" : status;
}

export function ClientProfile({ client }: { client: CateringClient }) {
  const [tab, setTab] = useState<Tab>("Overview");
  return (
    <div className="space-y-6">
      <header>
        <Button nativeButton={false} render={<Link href="/clients" />} variant="ghost" className="-ml-2 mb-4 text-slate-500"><ArrowLeft className="size-4" /> Klijenti</Button>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{client.name}</h1>
              {client.vip && <Badge className="bg-amber-100 text-amber-700"><Crown className="size-3" /> VIP klijent</Badge>}
              <Badge className={client.status === "Aktivan" ? "bg-green-100 text-green-700" : client.status === "Lead" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"}>{clientStatusLabel(client.status)}</Badge>
            </div>
            <p className="mt-3 text-sm text-slate-500">{client.company || "Privatni klijent"} · {client.email}</p>
          </div>
          <Button disabled title="Funkcionalnost dolazi uskoro" variant="outline" className="h-10 rounded-xl border-slate-200 shadow-none">Izmijeni klijenta</Button>
        </div>
      </header>

      <nav className="overflow-x-auto rounded-2xl bg-white p-1.5 ring-1 ring-slate-200">
        <div className="flex min-w-max gap-1">{tabs.map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={`rounded-xl px-5 py-2.5 text-sm font-medium ${tab === item ? "bg-slate-950 text-white" : "text-slate-500 hover:bg-slate-50 hover:text-slate-950"}`}>{tabLabels[item]}</button>)}</div>
      </nav>

      {tab === "Overview" && <Overview client={client} />}
      {tab === "Timeline" && <Timeline client={client} />}
      {tab === "Events" && <ClientEvents events={client.events} />}
      {tab === "Notes" && <Notes client={client} />}
      {tab === "Invoices" && <Invoices />}
    </div>
  );
}

function Overview({ client }: { client: CateringClient }) {
  const average = client.events.length ? client.revenue / client.events.length : 0;
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Info title="Klijent" icon={UserRound} tone="violet"><Strong>{client.name}</Strong><Muted>{client.company || "Privatni klijent"}</Muted></Info>
      <Info title="Kompanija" icon={Building2} tone="blue"><Strong>{client.company || "Nije unesena"}</Strong><Muted>Kontakt za ketering</Muted></Info>
      <Info title="Kontakt" icon={Phone} tone="green"><p className="text-sm text-slate-700">{client.phone}</p><p className="text-sm text-slate-500">{client.email}</p></Info>
      <Info title="Ukupan prihod" icon={CircleDollarSign} tone="green"><Metric>{money(client.revenue)}</Metric><Muted>Vrijednost realizovanih događaja</Muted></Info>
      <Info title="Broj događaja" icon={CalendarDays} tone="violet"><Metric>{client.events.length}</Metric><Muted>Ukupna istorija saradnje</Muted></Info>
      <Info title="Prosječna vrijednost" icon={CircleDollarSign} tone="orange"><Metric>{money(average)}</Metric><Muted>Po događaju</Muted></Info>
      <Info title="Tagovi" icon={Tag} tone="blue" className="lg:col-span-3"><div className="flex flex-wrap gap-2">{client.tags.map((tag) => <Badge key={tag} variant="secondary" className="bg-slate-100 text-slate-600">{tag}</Badge>)}</div></Info>
    </div>
  );
}

function Timeline({ client }: { client: CateringClient }) {
  const tones = { violet: "bg-violet-500", blue: "bg-blue-500", green: "bg-green-500", orange: "bg-orange-500" };
  return (
    <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
      <CardContent className="p-7">
        <h2 className="text-lg font-semibold text-slate-950">Aktivnosti klijenta</h2>
        <div className="mt-7">
          {client.timeline.map((item, index) => (
            <div key={item.id} className="relative flex gap-4 pb-8 last:pb-0">
              {index < client.timeline.length - 1 && <span className="absolute left-[7px] top-5 h-[calc(100%-12px)] w-px bg-slate-200" />}
              <span className={`relative mt-1.5 size-4 shrink-0 rounded-full border-4 border-white ring-1 ring-slate-200 ${tones[item.tone]}`} />
              <div><div className="flex flex-wrap items-center gap-3"><h3 className="font-semibold text-slate-900">{item.title}</h3><span className="text-xs text-slate-400">{item.date}</span></div><p className="mt-1.5 text-sm text-slate-500">{item.description}</p></div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function Notes({ client }: { client: CateringClient }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-7"><div className="flex items-center gap-3"><StickyNote className="size-5 text-violet-600" /><h2 className="text-lg font-semibold text-slate-950">Napomene o klijentu</h2></div><Textarea defaultValue={client.notes} rows={14} className="mt-6 resize-none rounded-2xl border-0 bg-slate-50 p-5 leading-7 shadow-none" /><div className="mt-4 flex justify-end"><Badge variant="outline" className="text-slate-500">UI nacrt · promjene se ne čuvaju</Badge></div></CardContent></Card>;
}

function Invoices() {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="py-20 text-center"><FileText className="mx-auto size-10 text-slate-300" /><h2 className="mt-5 text-lg font-semibold text-slate-900">Fakture dolaze uskoro</h2><p className="mx-auto mt-2 max-w-md text-sm text-slate-500">Ovdje će biti ponude, fakture, statusi naplate i dokumenti povezani sa klijentom.</p></CardContent></Card>;
}

function Info({ title, icon: Icon, tone, children, className = "" }: { title: string; icon: React.ElementType; tone: "violet" | "blue" | "green" | "orange"; children: React.ReactNode; className?: string }) {
  const colors = { violet: "bg-violet-100 text-violet-700", blue: "bg-blue-100 text-blue-700", green: "bg-green-100 text-green-700", orange: "bg-orange-100 text-orange-700" };
  return <Card className={`rounded-[20px] py-0 shadow-none ring-slate-200 ${className}`}><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><span className={`flex size-10 items-center justify-center rounded-xl ${colors[tone]}`}><Icon className="size-5" /></span><p className="text-sm font-medium text-slate-500">{title}</p></div><div className="space-y-2">{children}</div></CardContent></Card>;
}

function Strong({ children }: { children: React.ReactNode }) { return <p className="text-xl font-semibold text-slate-950">{children}</p>; }
function Metric({ children }: { children: React.ReactNode }) { return <p className="text-3xl font-semibold tracking-[-0.04em] text-slate-950">{children}</p>; }
function Muted({ children }: { children: React.ReactNode }) { return <p className="text-sm text-slate-500">{children}</p>; }
function money(value: number) { return `${Math.round(value).toLocaleString("bs-BA")} KM`; }

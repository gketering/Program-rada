"use client";

import { useMemo, useState } from "react";
import { Search, UserPlus, Users } from "lucide-react";
import { ClientCard } from "./ClientCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { CateringClient, ClientStatus } from "@/types/client";

const filters: Array<"Svi" | ClientStatus | "VIP"> = ["Svi", "Aktivan", "Lead", "VIP", "Neaktivan"];

export function ClientsDirectory({ clients }: { clients: CateringClient[] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("Svi");

  const visible = useMemo(() => clients.filter((client) => {
    const matchesSearch = `${client.name} ${client.company} ${client.email} ${client.tags.join(" ")}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "Svi" || (filter === "VIP" ? client.vip : client.status === filter);
    return matchesSearch && matchesFilter;
  }), [clients, filter, search]);

  const revenue = clients.reduce((sum, client) => sum + client.revenue, 0);
  const events = clients.reduce((sum, client) => sum + client.events.length, 0);

  return (
    <div className="space-y-7">
      <header className="flex items-end justify-between gap-5">
        <div><h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Klijenti</h1><p className="mt-2 text-sm text-slate-500">Odnosi, događaji i vrijednost svakog catering klijenta.</p></div>
        <Button disabled title="Funkcionalnost dolazi uskoro" className="h-11 rounded-xl bg-slate-950 px-5 text-white"><UserPlus className="size-4" /> Novi klijent</Button>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Summary label="Ukupno klijenata" value={String(clients.length)} />
        <Summary label="Ukupan prihod" value={`${revenue.toLocaleString("bs-BA")} KM`} />
        <Summary label="Ukupno događaja" value={String(events)} />
      </div>

      <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
        <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} className="h-11 rounded-xl border-slate-200 bg-white pl-10 shadow-none" placeholder="Pretraži klijente, kompanije ili tagove..." /></div>
          <div className="flex flex-wrap gap-2">{filters.map((item) => <button key={item} type="button" onClick={() => setFilter(item)} className={`rounded-xl px-3.5 py-2 text-sm font-medium ${filter === item ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-500 hover:text-slate-950"}`}>{item === "Lead" ? "Potencijalni" : item}</button>)}</div>
        </CardContent>
      </Card>

      {visible.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{visible.map((client) => <ClientCard key={client.id} client={client} />)}</div> : <div className="rounded-[20px] bg-white py-20 text-center ring-1 ring-slate-200"><Users className="mx-auto size-8 text-slate-300" /><p className="mt-4 font-medium text-slate-700">Nema pronađenih klijenata</p></div>}
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return <Card className="rounded-[18px] py-0 shadow-none ring-slate-200"><CardContent className="p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">{value}</p></CardContent></Card>;
}

"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { ArrowRight, FilePlus2, Search } from "lucide-react";
import { OfferStatusBadge } from "./OfferStatusBadge";
import { calculateStoredOffer } from "./offer-calculations";
import { offerTypeLabels } from "./offer-labels";
import { formatCurrency } from "@/lib/format-currency";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getOffers, subscribeOffers } from "@/lib/offers-store";
import type { Dish, CateringMenu } from "@/types/menu";
import type { Offer, OfferStatus, OfferType } from "@/types/offer";

type Filter = "All" | OfferType | OfferStatus;
const filters: Array<{ value: Filter; label: string }> = [
  { value: "All", label: "Sve" },
  { value: "Catering", label: "Catering" },
  { value: "Meals", label: "Obroci" },
  { value: "Draft", label: "U izradi" },
  { value: "Sent", label: "Poslane" },
  { value: "Accepted", label: "Prihvaćene" },
];

export function OffersDirectory({ offers, menus, recipes }: { offers: Offer[]; menus: CateringMenu[]; recipes: Dish[] }) {
  const storedOffers = useSyncExternalStore(subscribeOffers, getOffers, () => offers);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const visible = useMemo(() => storedOffers.filter((offer) => {
    const matchesSearch = `${offer.number} ${offer.client} ${offer.contactPerson} ${offer.location}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || offer.type === filter || offer.status === filter;
    return matchesSearch && matchesFilter;
  }), [filter, storedOffers, search]);

  const accepted = storedOffers.filter((offer) => offer.status === "Accepted").length;
  const open = storedOffers.filter((offer) => ["Draft", "Sent", "Negotiation"].includes(offer.status)).length;
  const value = storedOffers.reduce((sum, offer) => sum + calculateStoredOffer(offer, menus, recipes).finalAmount, 0);

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Ponude</h1><p className="mt-2 text-sm text-slate-500">Izrada, revizije i praćenje catering ponuda i ponuda za obroke.</p></div>
        <Button nativeButton={false} render={<Link href="/offers/new" />} className="h-11 rounded-xl bg-slate-950 px-5 text-white"><FilePlus2 className="size-4" /> Nova ponuda</Button>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Summary label="Aktivne ponude" value={String(open)} detail="U izradi, poslane ili u pregovorima" />
        <Summary label="Prihvaćene" value={String(accepted)} detail="Spremne za operativni zapis" />
        <Summary label="Ukupna vrijednost" value={formatCurrency(value)} detail="Vrijednost svih probnih ponuda" />
      </div>

      <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="flex flex-col gap-4 p-4 xl:flex-row xl:items-center">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pretraži broj, klijenta, kontakt ili lokaciju..." className="h-11 rounded-xl border-slate-200 pl-10 shadow-none" /></div>
        <div className="flex flex-wrap gap-2">{filters.map((item) => <button key={item.value} type="button" onClick={() => setFilter(item.value)} className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${filter === item.value ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-500 hover:text-slate-950"}`}>{item.label}</button>)}</div>
      </CardContent></Card>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((offer) => {
          const calculation = calculateStoredOffer(offer, menus, recipes);
          return <Link key={offer.id} href={`/ponude/${offer.id}`} className="group">
            <Card className="h-full rounded-[22px] py-0 shadow-none ring-slate-200 transition group-hover:-translate-y-0.5 group-hover:ring-slate-300"><CardContent className="p-6">
              <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold tracking-wide text-violet-600">{offer.number}</p><p className="mt-2 text-lg font-semibold text-slate-950">{offer.client}</p></div><OfferStatusBadge status={offer.status} /></div>
              <div className="mt-6 space-y-3 text-sm"><Row label="Tip" value={offerTypeLabels[offer.type]} /><Row label="Datum" value={formatDate(offer.date)} /><Row label="Lokacija" value={offer.location} /><Row label="Broj osoba" value={String(offer.guestCount)} /></div>
              <div className="mt-6 flex items-end justify-between border-t border-slate-100 pt-5"><div><p className="text-xs text-slate-400">Ukupna vrijednost</p><p className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-slate-950">{formatCurrency(calculation.finalAmount)}</p></div><ArrowRight className="size-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-violet-600" /></div>
            </CardContent></Card>
          </Link>;
        })}
      </div>
      {!visible.length && <div className="rounded-[22px] bg-white py-20 text-center ring-1 ring-slate-200"><p className="font-medium text-slate-700">Nema ponuda koje odgovaraju pretrazi.</p></div>}
    </div>
  );
}

function Summary({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">{value}</p><p className="mt-2 text-xs text-slate-400">{detail}</p></CardContent></Card>;
}
function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4"><span className="text-slate-400">{label}</span><span className="truncate text-right font-medium text-slate-700">{value}</span></div>;
}
function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

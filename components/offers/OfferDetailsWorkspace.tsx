"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft, ArrowRight, CalendarDays, ChefHat, CircleDollarSign,
  FileClock, FileText, GlassWater, MapPin, Users,
} from "lucide-react";
import { OfferStatusBadge } from "./OfferStatusBadge";
import { OfferPdfMenu } from "./pdf/OfferPdfMenu";
import { ProformaPdfButton } from "./pdf/ProformaPdfButton";
import { calculateStoredOffer, getOfferRecipeIds } from "./offer-calculations";
import { offerServiceLabels, offerStatusLabels, offerTypeLabels } from "./offer-labels";
import { formatCurrency } from "@/lib/format-currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CateringMenu, Dish } from "@/types/menu";
import type { Offer, OfferRevision, OfferStatus } from "@/types/offer";

const statuses = Object.keys(offerStatusLabels) as OfferStatus[];

export function OfferDetailsWorkspace({ offer, menus, recipes }: { offer: Offer; menus: CateringMenu[]; recipes: Dish[] }) {
  const [status, setStatus] = useState<OfferStatus>(offer.status);
  const [leftRevisionId, setLeftRevisionId] = useState(offer.revisions[1]?.id ?? offer.revisions[0]?.id ?? "");
  const [rightRevisionId, setRightRevisionId] = useState(offer.revisions[0]?.id ?? "");
  const menu = menus.find((item) => item.id === offer.menuId);
  const calculation = calculateStoredOffer(offer, menus, recipes);
  const recipeIds = menu ? getOfferRecipeIds(menu, offer.recipeOverrides) : [];
  const leftRevision = offer.revisions.find((revision) => revision.id === leftRevisionId);
  const rightRevision = offer.revisions.find((revision) => revision.id === rightRevisionId);

  return (
    <div className="space-y-7">
      <header>
        <Button nativeButton={false} render={<Link href="/offers" />} variant="ghost" className="-ml-2 mb-4 text-slate-500"><ArrowLeft className="size-4" /> Ponude</Button>
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div><div className="flex flex-wrap items-center gap-3"><p className="text-sm font-semibold text-violet-600">{offer.number}</p><OfferStatusBadge status={status} /><Badge variant="secondary">{offerTypeLabels[offer.type]}</Badge></div><h1 className="mt-3 text-4xl font-semibold tracking-[-0.045em] text-slate-950">{offer.client}</h1><p className="mt-2 text-sm text-slate-500">{offer.contactPerson} · {formatDate(offer.date)} · {offer.location}</p></div>
          <div className="flex items-end gap-2">
            <OfferPdfMenu offer={offer} menus={menus} recipes={recipes} />
            {status === "Accepted" && (
              <ProformaPdfButton
                offer={offer}
                finalAmount={calculation.finalAmount}
                serviceTotal={calculation.serviceTotal}
              />
            )}
            <label className="space-y-2 text-sm font-medium text-slate-700"><span>Status ponude</span><select value={status} onChange={(event) => setStatus(event.target.value as OfferStatus)} className="h-11 min-w-52 rounded-xl border border-slate-200 bg-white px-3 text-sm shadow-none">{statuses.map((item) => <option key={item} value={item}>{offerStatusLabels[item]}</option>)}</select></label>
          </div>
        </div>
      </header>

      {status === "Accepted" && <Card className="rounded-[20px] border-0 bg-emerald-50 py-0 shadow-none"><CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-emerald-900">{offer.type === "Catering" ? "Spremno za kreiranje događaja" : "Spremno za kreiranje ugovora za obroke"}</p><p className="mt-1 text-sm text-emerald-700">{offer.linkedRecord ? `Ponuda je povezana sa zapisom „${offer.linkedRecord.name}“. ` : "Operativni zapis biće kreiran nakon povezivanja baze podataka."}</p></div>{offer.linkedRecord?.kind === "Event" && <Button nativeButton={false} render={<Link href={`/events/${offer.linkedRecord.id}`} />} variant="outline" className="rounded-xl border-emerald-200 bg-white text-emerald-800 shadow-none">Otvori događaj <ArrowRight className="size-4" /></Button>}</CardContent></Card>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Metric label="Hrana" value={formatCurrency(calculation.foodTotal)} />
        <Metric label="Piće" value={formatCurrency(calculation.beverageTotal)} />
        <Metric label="Usluge" value={formatCurrency(calculation.serviceTotal)} />
        <Metric label="Popust" value={`− ${formatCurrency(calculation.discount)}`} />
        <Metric label="Konačan iznos" value={formatCurrency(calculation.finalAmount)} emphasized />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.7fr)]">
        <div className="space-y-5">
          <Section title="Hrana" icon={ChefHat}>
            <div className="mb-5 rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-400">Izabrani meni</p><div className="mt-2 flex items-center justify-between gap-3"><p className="font-semibold text-slate-950">{menu?.name ?? "Meni nije pronađen"}</p><Badge variant="secondary">{offer.guestCount} osoba</Badge></div></div>
            <div className="space-y-3">{recipeIds.map((recipeId, index) => {
              const recipe = recipes.find((item) => item.id === recipeId);
              const originalId = menu?.recipes[index]?.recipeId;
              const isReplacement = originalId !== recipeId;
              return <div key={`${recipeId}-${index}`} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4"><span className={`flex size-11 items-center justify-center rounded-xl text-xl ${recipe?.imageTone ?? "bg-slate-100"}`}>{recipe?.emoji ?? "🍽️"}</span><div className="min-w-0 flex-1"><p className="font-semibold text-slate-900">{recipe?.name ?? "Nepoznata receptura"}</p><p className="mt-1 text-xs text-slate-500">{offer.guestCount} porcija</p></div>{isReplacement && <Badge className="bg-amber-100 text-amber-700">Zamjena u ponudi</Badge>}<p className="text-sm font-semibold text-slate-800">{formatCurrency((recipe?.foodCost ?? 0) * offer.guestCount)}</p></div>;
            })}</div>
          </Section>
          <Section title="Dodatne usluge" icon={Users}>
            <div className="space-y-3">{offer.services.map((service) => <div key={service.id} className="grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-[130px_1fr_100px_120px]"><p className="font-semibold text-slate-800">{offerServiceLabels[service.type]}</p><p className="text-sm text-slate-500">{service.description}</p><p className="text-sm text-slate-500">{service.quantity} × {formatCurrency(service.unitPrice)}</p><p className="text-right font-semibold text-slate-800">{formatCurrency(service.quantity * service.unitPrice)}</p></div>)}</div>
          </Section>
          <Section title="Napomene" icon={FileText}><p className="text-sm leading-7 text-slate-600">{offer.notes}</p></Section>
        </div>

        <div className="space-y-5">
          <Section title="Podaci ponude" icon={MapPin}><div className="space-y-4"><Info label="Klijent" value={offer.client} /><Info label="Kontakt osoba" value={offer.contactPerson} /><Info label="Datum" value={formatDate(offer.date)} /><Info label="Lokacija" value={offer.location} /><Info label={offer.type === "Catering" ? "Broj gostiju" : "Broj obroka"} value={String(offer.guestCount)} /></div></Section>
          <Section title="Piće i naplata" icon={GlassWater}><div className="space-y-4"><Info label="Piće" value={formatCurrency(offer.beverageTotal)} /><Info label="Avans" value={formatCurrency(offer.advance)} /><Info label="Preostalo nakon avansa" value={formatCurrency(Math.max(0, calculation.finalAmount - offer.advance))} /></div></Section>
        </div>
      </div>

      <Section title="Poređenje revizija" icon={FileClock}>
        <div className="grid gap-5 lg:grid-cols-[1fr_48px_1fr]">
          <RevisionSelector revisions={offer.revisions} value={leftRevisionId} onChange={setLeftRevisionId} />
          <div className="hidden items-center justify-center lg:flex"><ArrowRight className="size-5 text-slate-300" /></div>
          <RevisionSelector revisions={offer.revisions} value={rightRevisionId} onChange={setRightRevisionId} />
        </div>
        {leftRevision && rightRevision && <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{revisionMetrics.map((metric) => <Comparison key={metric.key} label={metric.label} before={leftRevision[metric.key]} after={rightRevision[metric.key]} money={metric.money} />)}</div>}
      </Section>

      <Section title="Istorija revizija" icon={CalendarDays}>
        <div className="space-y-5">{offer.revisions.map((revision, index) => <div key={revision.id} className="relative pl-7">{index < offer.revisions.length - 1 && <span className="absolute left-[7px] top-5 h-[calc(100%+12px)] w-px bg-slate-200" />}<span className="absolute left-0 top-1 size-3.5 rounded-full bg-violet-500 ring-4 ring-white" /><div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-slate-900">Revizija {revision.version}</p><span className="text-xs text-slate-400">{revision.date} · {revision.author}</span><Badge variant="secondary">{formatCurrency(revision.finalAmount)}</Badge></div><p className="mt-1 text-sm text-slate-500">{revision.note}</p></div>)}</div>
      </Section>
      <div className="flex justify-end"><Badge variant="outline" className="text-slate-500">Promjene statusa su probne i ne čuvaju se</Badge></div>
    </div>
  );
}

const revisionMetrics: Array<{ key: "guestCount" | "foodTotal" | "beverageTotal" | "serviceTotal" | "finalAmount"; label: string; money: boolean }> = [
  { key: "guestCount", label: "Broj osoba", money: false },
  { key: "foodTotal", label: "Hrana", money: true },
  { key: "beverageTotal", label: "Piće", money: true },
  { key: "serviceTotal", label: "Usluge", money: true },
  { key: "finalAmount", label: "Konačan iznos", money: true },
];
function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return <Card className="rounded-[22px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Icon className="size-5" /></span><h2 className="text-lg font-semibold text-slate-950">{title}</h2></div>{children}</CardContent></Card>;
}
function Metric({ label, value, emphasized = false }: { label: string; value: string; emphasized?: boolean }) {
  return <Card className={`rounded-[20px] border-0 py-0 shadow-none ${emphasized ? "bg-slate-950 text-white" : "bg-white ring-1 ring-slate-200"}`}><CardContent className="p-5"><CircleDollarSign className={`size-5 ${emphasized ? "text-violet-300" : "text-violet-600"}`} /><p className={`mt-4 text-xs ${emphasized ? "text-slate-400" : "text-slate-500"}`}>{label}</p><p className="mt-2 text-xl font-semibold tracking-[-0.03em]">{value}</p></CardContent></Card>;
}
function Info({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4 border-b border-slate-100 pb-3 last:border-0 last:pb-0"><span className="text-sm text-slate-400">{label}</span><span className="text-right text-sm font-semibold text-slate-800">{value}</span></div>;
}
function RevisionSelector({ revisions, value, onChange }: { revisions: OfferRevision[]; value: string; onChange: (value: string) => void }) {
  const revision = revisions.find((item) => item.id === value);
  return <div className="rounded-2xl bg-slate-50 p-4"><select value={value} onChange={(event) => onChange(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">{revisions.map((item) => <option key={item.id} value={item.id}>Revizija {item.version} · {item.date}</option>)}</select><p className="mt-3 text-sm text-slate-500">{revision?.note}</p></div>;
}
function Comparison({ label, before, after, money }: { label: string; before: number; after: number; money: boolean }) {
  const difference = after - before;
  const format = (value: number) => money ? formatCurrency(value) : String(value);
  return <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-400">{label}</p><p className="mt-2 font-semibold text-slate-800">{format(before)} → {format(after)}</p><p className={`mt-2 text-xs font-medium ${difference > 0 ? "text-amber-700" : difference < 0 ? "text-emerald-700" : "text-slate-400"}`}>{difference === 0 ? "Bez promjene" : `${difference > 0 ? "+" : ""}${format(difference)}`}</p></div>;
}
function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

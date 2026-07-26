import Link from "next/link";
import {
  ArrowLeft, CalendarDays, CircleDollarSign, Clock3, Package,
  Snowflake, Store, Truck, Utensils,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ShoppingItem } from "@/types/procurement";
import { procurementCategoryLabels, purchaseStatusLabels } from "./labels";

export function IngredientProfile({ item }: { item: ShoppingItem }) {
  return (
    <div className="space-y-6">
      <header>
        <Button nativeButton={false} render={<Link href="/procurement/list" />} variant="ghost" className="-ml-2 mb-4 text-slate-500"><ArrowLeft className="size-4" /> Lista za nabavku</Button>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div><div className="flex flex-wrap items-center gap-3"><h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{item.ingredient}</h1><Badge className="bg-violet-100 text-violet-700">{procurementCategoryLabels[item.category]}</Badge><PurchaseBadge status={item.status} /></div><p className="mt-3 text-sm text-slate-500">{item.requiredQuantity} {item.unit} potrebno · {item.relatedEvents.length} povezana događaja</p></div>
          <Button disabled title="Funkcionalnost dolazi uskoro" variant="outline" className="h-10 rounded-xl border-slate-200 shadow-none">Izmijeni sastojak</Button>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-3">
        <Info title="Potrebna količina" icon={Package} tone="violet"><Metric>{item.requiredQuantity} {item.unit}</Metric><Muted>Trenutni plan nabavke</Muted></Info>
        <Info title="Prosječna cijena" icon={CircleDollarSign} tone="green"><Metric>{item.averagePrice}</Metric><Muted>Privremeni prosek</Muted></Info>
        <Info title="Primarni dobavljač" icon={Store} tone="blue"><Metric>{item.supplier}</Metric><Muted>Podrazumijevani izbor</Muted></Info>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.75fr)]">
        <div className="space-y-5">
          <Section title="Istorija nabavke" icon={Clock3}>
            <div className="space-y-3">{item.purchaseHistory.map((entry) => <div key={entry.date} className="grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-4 text-sm"><div><p className="text-xs text-slate-400">Datum</p><p className="mt-1 font-medium text-slate-800">{entry.date}</p></div><div><p className="text-xs text-slate-400">Količina</p><p className="mt-1 font-medium text-slate-800">{entry.quantity}</p></div><div><p className="text-xs text-slate-400">Cijena</p><p className="mt-1 font-medium text-slate-800">{entry.price}</p></div></div>)}</div>
          </Section>
          <Section title="Događaji koji koriste sastojak" icon={CalendarDays}>
            <div className="grid gap-3 sm:grid-cols-2">{item.relatedEvents.map((event) => <div key={event} className="rounded-2xl bg-slate-50 p-4"><p className="font-semibold text-slate-900">{event}</p><p className="mt-1 text-xs text-slate-500">Količina uključena u listu za nabavku</p></div>)}</div>
          </Section>
          <Section title="Meniji koji koriste sastojak" icon={Utensils}>
            <div className="flex flex-wrap gap-2">{item.menus.map((menu) => <Badge key={menu} variant="secondary" className="bg-slate-100 text-slate-600">{menu}</Badge>)}</div>
          </Section>
        </div>

        <div className="space-y-5">
          <Section title="Glavni dobavljač" icon={Truck}><Supplier name={item.supplier} contact="Kontakt u imeniku dobavljača" leadTime="Standardna isporuka" primary /></Section>
          <Section title="Alternativni dobavljači" icon={Store}><div className="space-y-3">{item.alternativeSuppliers.map((supplier) => <Supplier key={supplier.name} {...supplier} />)}</div></Section>
          <Section title="Skladištenje" icon={Snowflake}><p className="text-sm leading-7 text-slate-600">{item.storageNotes}</p></Section>
        </div>
      </div>
    </div>
  );
}

function Supplier({ name, contact, leadTime, primary }: { name: string; contact: string; leadTime: string; primary?: boolean }) {
  return <div className="rounded-2xl bg-slate-50 p-4"><div className="flex items-center justify-between gap-2"><p className="font-semibold text-slate-900">{name}</p>{primary && <Badge className="bg-violet-100 text-violet-700">Podrazumevani</Badge>}</div><p className="mt-2 text-xs text-slate-500">{contact}</p><p className="mt-1 text-xs text-slate-500">Rok: {leadTime}</p></div>;
}

function PurchaseBadge({ status }: { status: ShoppingItem["status"] }) {
  const style = status === "Purchased" ? "bg-green-100 text-green-700" : status === "Ordered" ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700";
  return <Badge className={style}>{purchaseStatusLabels[status]}</Badge>;
}

function Info({ title, icon: Icon, tone, children }: { title: string; icon: React.ElementType; tone: "violet" | "green" | "blue"; children: React.ReactNode }) {
  const colors = { violet: "bg-violet-100 text-violet-700", green: "bg-green-100 text-green-700", blue: "bg-blue-100 text-blue-700" };
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><span className={`flex size-10 items-center justify-center rounded-xl ${colors[tone]}`}><Icon className="size-5" /></span><p className="text-sm font-medium text-slate-500">{title}</p></div><div className="space-y-2">{children}</div></CardContent></Card>;
}
function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><Icon className="size-5" /></span><h2 className="font-semibold text-slate-950">{title}</h2></div>{children}</CardContent></Card>;
}
function Metric({ children }: { children: React.ReactNode }) { return <p className="text-2xl font-semibold tracking-[-0.03em] text-slate-950">{children}</p>; }
function Muted({ children }: { children: React.ReactNode }) { return <p className="text-sm text-slate-500">{children}</p>; }

"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft, Boxes, CircleDollarSign, FileText, PackageSearch,
  Scale, ShoppingBasket, TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/format-currency";
import type { Dish } from "@/types/menu";

const tabs = ["General", "Ingredients", "Scaling", "Relations", "History"] as const;
type Tab = (typeof tabs)[number];
const tabLabels: Record<Tab, string> = {
  General: "Opšti podaci",
  Ingredients: "Sastojci",
  Scaling: "Skaliranje",
  Relations: "Povezanost",
  History: "Istorija",
};

export function DishProfile({ dish }: { dish: Dish }) {
  const [tab, setTab] = useState<Tab>("General");
  const [portions, setPortions] = useState(dish.yield);
  const scaleFactor = dish.yield > 0 ? portions / dish.yield : 0;
  const scaledIngredients = dish.ingredients.map((ingredient) => ({
    ...ingredient,
    quantity: ingredient.quantity * scaleFactor,
    cost: ingredient.cost * scaleFactor,
  }));
  const scaledTotalCost = dish.foodCost * scaleFactor;
  const scaledCostPerPortion = portions > 0 ? scaledTotalCost / portions : 0;

  return (
    <div className="space-y-6">
      <Button nativeButton={false} render={<Link href="/recipes" />} variant="ghost" className="-ml-2 text-slate-500"><ArrowLeft className="size-4" /> Recepture</Button>
      <section className="grid overflow-hidden rounded-[24px] bg-white ring-1 ring-slate-200 lg:grid-cols-[380px_1fr]">
        <div className={`flex min-h-72 items-center justify-center ${dish.imageTone}`}><span className="text-8xl" aria-hidden>{dish.emoji}</span></div>
        <div className="flex flex-col justify-center p-8 lg:p-10">
          <div className="flex items-center gap-2"><Badge className="bg-violet-100 text-violet-700">{dish.category}</Badge></div>
          <h1 className="mt-5 text-4xl font-semibold tracking-[-0.045em] text-slate-950">{dish.name}</h1>
          <div className="mt-7 flex flex-wrap gap-5 text-sm text-slate-500">
            <span className="flex items-center gap-2"><Boxes className="size-4" />{dish.yield} {dish.unit}</span>
            <span className="flex items-center gap-2"><CircleDollarSign className="size-4" />{formatCurrency(dish.foodCost)} ukupno</span>
            <span className="flex items-center gap-2"><TrendingUp className="size-4" />{formatCurrency(dish.costPerPortion)} po porciji</span>
          </div>
        </div>
      </section>
      <nav className="overflow-x-auto rounded-2xl bg-white p-1.5 ring-1 ring-slate-200"><div className="flex min-w-max gap-1">{tabs.map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={`rounded-xl px-5 py-2.5 text-sm font-medium ${tab === item ? "bg-slate-950 text-white" : "text-slate-500 hover:bg-slate-50 hover:text-slate-950"}`}>{tabLabels[item]}</button>)}</div></nav>
      {tab === "General" && <General dish={dish} />}
      {tab === "Ingredients" && <Ingredients dish={dish} />}
      {tab === "Scaling" && <Scaling dish={dish} portions={portions} setPortions={setPortions} scaledIngredients={scaledIngredients} scaledTotalCost={scaledTotalCost} scaledCostPerPortion={scaledCostPerPortion} />}
      {tab === "Relations" && <Relations dish={dish} />}
      {tab === "History" && <History dish={dish} />}
    </div>
  );
}

function General({ dish }: { dish: Dish }) {
  return <div className="grid gap-5 lg:grid-cols-3">
    <Info title="Opšti podaci" icon={FileText} className="lg:col-span-2">
      <div className="space-y-4 text-sm text-slate-600">
        <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span className="text-slate-500">Kategorija</span><span className="font-semibold text-slate-900">{dish.category}</span></div>
        <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span className="text-slate-500">Jedinica</span><span className="font-semibold text-slate-900">{dish.unit}</span></div>
        <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span className="text-slate-500">Prinos</span><span className="font-semibold text-slate-900">{dish.yield} {dish.unit}</span></div>
      </div>
    </Info>
    <Info title="Troškovi" icon={CircleDollarSign}>
      <div className="space-y-4 text-sm text-slate-600">
        <div className="rounded-2xl bg-orange-50 p-4"><p className="text-xs uppercase tracking-[0.2em] text-orange-700">Ukupni trošak recepture</p><p className="mt-2 text-2xl font-semibold text-slate-950">{formatCurrency(dish.foodCost)}</p></div>
        <div className="rounded-2xl bg-violet-50 p-4"><p className="text-xs uppercase tracking-[0.2em] text-violet-700">Trošak po porciji</p><p className="mt-2 text-2xl font-semibold text-slate-950">{formatCurrency(dish.costPerPortion)}</p></div>
      </div>
    </Info>
    <Info title="Upravljanje" icon={PackageSearch}>
      <p className="text-sm leading-7 text-slate-600">Receptura je usmerena na obračun troškova i proizvodnju. Prikazani podaci su direktno povezani sa sastojcima i prinosom.</p>
    </Info>
  </div>;
}

function Ingredients({ dish }: { dish: Dish }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><h2 className="text-lg font-semibold text-slate-950">Sastojci recepture</h2><Table className="mt-5"><TableHeader><TableRow><TableHead>Sastojak</TableHead><TableHead>Količina</TableHead><TableHead>Jedinica</TableHead><TableHead>Nabavna cijena</TableHead><TableHead className="text-right">Trošak</TableHead></TableRow></TableHeader><TableBody>{dish.ingredients.map((ingredient) => <TableRow key={ingredient.name}><TableCell className="font-medium">{ingredient.name}</TableCell><TableCell>{ingredient.quantity}</TableCell><TableCell>{ingredient.unit}</TableCell><TableCell>{formatCurrency(ingredient.purchasePrice)}</TableCell><TableCell className="text-right">{formatCurrency(ingredient.cost)}</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>;
}

function Scaling({ dish, portions, setPortions, scaledIngredients, scaledTotalCost, scaledCostPerPortion }: { dish: Dish; portions: number; setPortions: (value: number) => void; scaledIngredients: Array<{ name: string; quantity: number; unit: string; cost: number }>; scaledTotalCost: number; scaledCostPerPortion: number }) {
  return <div className="grid gap-5 xl:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
    <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Scale className="size-5" /></span><h2 className="font-semibold text-slate-950">Skaliranje na broj porcija</h2></div><label className="mt-6 block text-sm font-medium text-slate-700"><span>Broj porcija</span><Input type="number" min={1} value={portions} onChange={(event) => setPortions(Math.max(1, Number(event.target.value)))} className="mt-2 h-11 rounded-xl border-slate-200 shadow-none" /></label><div className="mt-6 space-y-3">
      <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs uppercase tracking-[0.2em] text-slate-500">Skalirani ukupni trošak</p><p className="mt-2 text-2xl font-semibold text-slate-950">{formatCurrency(scaledTotalCost)}</p></div>
      <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs uppercase tracking-[0.2em] text-slate-500">Trošak po porciji</p><p className="mt-2 text-2xl font-semibold text-slate-950">{formatCurrency(scaledCostPerPortion)}</p></div>
    </div></CardContent></Card>
    <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><h2 className="text-lg font-semibold text-slate-950">Skalirani sastojci</h2><Table className="mt-5"><TableHeader><TableRow><TableHead>Sastojak</TableHead><TableHead>Količina</TableHead><TableHead>Jedinica</TableHead><TableHead className="text-right">Trošak</TableHead></TableRow></TableHeader><TableBody>{scaledIngredients.map((ingredient) => <TableRow key={ingredient.name}><TableCell className="font-medium">{ingredient.name}</TableCell><TableCell>{ingredient.quantity.toFixed(1)}</TableCell><TableCell>{dish.unit}</TableCell><TableCell className="text-right">{formatCurrency(ingredient.cost)}</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
  </div>;
}

function Relations({ dish }: { dish: Dish }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><h2 className="text-lg font-semibold text-slate-950">Gde se receptura koristi</h2><div className="mt-5 space-y-3">{dish.usage.map((item) => <div key={item.id} className="rounded-2xl bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><p className="font-semibold text-slate-900">{item.name}</p><Badge variant="secondary">Receptura</Badge></div><p className="mt-2 text-sm text-slate-500">{item.context}</p></div>)}</div></CardContent></Card>;
}

function History({ dish }: { dish: Dish }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><h2 className="text-lg font-semibold text-slate-950">Istorija promena</h2><div className="mt-5 space-y-4">{dish.versions.map((version, index) => <div key={version.id} className="relative pl-6"><span className="absolute left-0 top-2 size-3 rounded-full bg-violet-500" />{index < dish.versions.length - 1 && <span className="absolute left-[5px] top-5 h-[calc(100%+12px)] w-px bg-slate-200" />}<div className="flex items-center gap-2"><p className="font-semibold text-slate-900">Verzija {version.version}</p><span className="text-xs text-slate-400">{version.date}</span></div><p className="mt-1 text-sm text-slate-500">{version.note}</p><p className="mt-1 text-xs text-slate-400">{version.author}</p></div>)}</div></CardContent></Card>;
}

function Info({ title, icon: Icon, children, className = "" }: { title: string; icon: React.ElementType; children: React.ReactNode; className?: string }) {
  return <Card className={`rounded-[20px] py-0 shadow-none ring-slate-200 ${className}`}><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Icon className="size-5" /></span><h2 className="font-semibold text-slate-950">{title}</h2></div>{children}</CardContent></Card>;
}

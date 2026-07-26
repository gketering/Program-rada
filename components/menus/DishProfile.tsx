"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft, Check, ChefHat, CircleDollarSign, Clock3, FileText,
  Flame, Heart, RefreshCw, Tag, Utensils,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import type { Dish } from "@/types/menu";

const tabs = ["Overview", "Ingredients", "Preparation", "Pricing", "Notes"] as const;
type Tab = (typeof tabs)[number];
const tabLabels: Record<Tab, string> = {
  Overview: "Pregled",
  Ingredients: "Sastojci",
  Preparation: "Priprema",
  Pricing: "Cene",
  Notes: "Napomene",
};

export function DishProfile({ dish }: { dish: Dish }) {
  const [tab, setTab] = useState<Tab>("Overview");
  return (
    <div className="space-y-6">
      <Button nativeButton={false} render={<Link href="/recipes" />} variant="ghost" className="-ml-2 text-slate-500"><ArrowLeft className="size-4" /> Recepture</Button>
      <section className="grid overflow-hidden rounded-[24px] bg-white ring-1 ring-slate-200 lg:grid-cols-[380px_1fr]">
        <div className={`flex min-h-72 items-center justify-center ${dish.imageTone}`}><span className="text-8xl" aria-hidden>{dish.emoji}</span></div>
        <div className="flex flex-col justify-center p-8 lg:p-10">
          <div className="flex items-center gap-2"><Badge className="bg-violet-100 text-violet-700">{dish.category}</Badge>{dish.favorite && <Badge className="bg-rose-100 text-rose-700"><Heart className="size-3 fill-current" /> Favorit</Badge>}</div>
          <h1 className="mt-5 text-4xl font-semibold tracking-[-0.045em] text-slate-950">{dish.name}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">{dish.description}</p>
          <div className="mt-7 flex flex-wrap gap-5 text-sm text-slate-500"><span className="flex items-center gap-2"><Clock3 className="size-4" />{dish.preparationTime} min</span><span className="flex items-center gap-2"><CircleDollarSign className="size-4" />{dish.foodCost.toFixed(2)} KM trošak namirnica</span></div>
        </div>
      </section>
      <nav className="overflow-x-auto rounded-2xl bg-white p-1.5 ring-1 ring-slate-200"><div className="flex min-w-max gap-1">{tabs.map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={`rounded-xl px-5 py-2.5 text-sm font-medium ${tab === item ? "bg-slate-950 text-white" : "text-slate-500 hover:bg-slate-50 hover:text-slate-950"}`}>{tabLabels[item]}</button>)}</div></nav>
      {tab === "Overview" && <Overview dish={dish} />}
      {tab === "Ingredients" && <Ingredients dish={dish} />}
      {tab === "Preparation" && <Preparation dish={dish} />}
      {tab === "Pricing" && <Pricing dish={dish} />}
      {tab === "Notes" && <Notes dish={dish} />}
    </div>
  );
}

function Overview({ dish }: { dish: Dish }) {
  return <div className="grid gap-5 lg:grid-cols-3">
    <Info title="Opis" icon={FileText} className="lg:col-span-2"><p className="text-sm leading-7 text-slate-600">{dish.description}</p></Info>
    <Info title="Kategorija" icon={Tag}><p className="text-xl font-semibold text-slate-950">{dish.category}</p><div className="mt-3 flex flex-wrap gap-2">{dish.tags.map((tag) => <Badge key={tag} variant="secondary">{tag}</Badge>)}</div></Info>
    <Info title="Pogodno za" icon={Utensils}><div className="space-y-3">{dish.suitableFor.map((item) => <p key={item} className="flex items-center gap-2 text-sm text-slate-700"><Check className="size-4 text-green-600" />{item}</p>)}</div></Info>
    <Info title="Priprema unaprijed" icon={Clock3}><p className="text-xl font-semibold text-slate-950">{dish.canPrepareAhead ? "Da" : "Ne"}</p><p className="mt-2 text-sm text-slate-500">Provjeriti plan proizvodnje</p></Info>
    <Info title="Regeneracija" icon={RefreshCw}><p className="font-semibold text-slate-950">{dish.regeneration}</p><p className="mt-2 text-sm text-slate-500">Standardna metoda</p></Info>
  </div>;
}

function Ingredients({ dish }: { dish: Dish }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><h2 className="text-lg font-semibold text-slate-950">Normativ sastojaka</h2><Table className="mt-5"><TableHeader><TableRow><TableHead>Sastojak</TableHead><TableHead>Količina</TableHead><TableHead>Jedinica</TableHead><TableHead className="text-right">Trošak</TableHead></TableRow></TableHeader><TableBody>{dish.ingredients.map((ingredient) => <TableRow key={ingredient.name}><TableCell className="font-medium">{ingredient.name}</TableCell><TableCell>{ingredient.quantity}</TableCell><TableCell>{ingredient.unit}</TableCell><TableCell className="text-right">{ingredient.cost.toFixed(2)} KM</TableCell></TableRow>)}</TableBody></Table></CardContent></Card>;
}

function Preparation({ dish }: { dish: Dish }) {
  return <div className="grid gap-5 lg:grid-cols-3"><Info title="Pripremne napomene" icon={Clock3}><Text>{dish.preparationNotes}</Text></Info><Info title="Kuhinjske instrukcije" icon={Flame}><Text>{dish.kitchenInstructions}</Text></Info><Info title="Serviranje" icon={ChefHat}><Text>{dish.platingNotes}</Text></Info></div>;
}

function Pricing({ dish }: { dish: Dish }) {
  return <div className="grid gap-5 md:grid-cols-3"><Price title="Trošak namirnica" value={`${dish.foodCost.toFixed(2)} KM`} tone="orange" /><Price title="Preporučena cijena" value={`${dish.suggestedPrice.toFixed(2)} KM`} tone="violet" /><Price title="Ciljana marža" value={`${dish.targetMargin}%`} tone="green" /><Card className="rounded-[20px] py-0 shadow-none ring-slate-200 md:col-span-3"><CardContent className="p-6 text-sm text-slate-500">Kalkulacije su trenutno privremene procene. Automatski obračun normativa i marže biće uveden sa bazom podataka.</CardContent></Card></div>;
}

function Notes({ dish }: { dish: Dish }) {
  return <Info title="Napomene o jelu" icon={FileText}><Textarea defaultValue={dish.notes} rows={14} className="resize-none rounded-2xl border-0 bg-slate-50 p-5 leading-7 shadow-none" /><div className="mt-4 flex justify-end"><Badge variant="outline" className="text-slate-500">UI nacrt · promjene se ne čuvaju</Badge></div></Info>;
}

function Info({ title, icon: Icon, children, className = "" }: { title: string; icon: React.ElementType; children: React.ReactNode; className?: string }) {
  return <Card className={`rounded-[20px] py-0 shadow-none ring-slate-200 ${className}`}><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Icon className="size-5" /></span><h2 className="font-semibold text-slate-950">{title}</h2></div>{children}</CardContent></Card>;
}
function Price({ title, value, tone }: { title: string; value: string; tone: "orange" | "violet" | "green" }) { const colors = { orange: "bg-orange-100 text-orange-700", violet: "bg-violet-100 text-violet-700", green: "bg-green-100 text-green-700" }; return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><span className={`flex size-10 items-center justify-center rounded-xl ${colors[tone]}`}><CircleDollarSign className="size-5" /></span><p className="mt-6 text-sm text-slate-500">{title}</p><p className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950">{value}</p></CardContent></Card>; }
function Text({ children }: { children: React.ReactNode }) { return <p className="text-sm leading-7 text-slate-600">{children}</p>; }

"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft, Boxes, ChefHat, CircleDollarSign, Clock3, GripVertical,
  Plus, Trash2, Utensils,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format-currency";
import type { Dish } from "@/types/menu";

export function MenuBuilder({ dishes }: { dishes: Dish[] }) {
  const [selected, setSelected] = useState<Dish[]>(dishes.slice(0, 3));
  const [name, setName] = useState("Premium svadbeni meni");
  const [price, setPrice] = useState(45);
  const [type, setType] = useState("Bife");

  function add(dish: Dish) {
    if (!selected.some((item) => item.id === dish.id)) setSelected((current) => [...current, dish]);
  }

  return (
    <div className="space-y-6">
      <header>
        <Button nativeButton={false} render={<Link href="/recipes" />} variant="ghost" className="-ml-2 mb-3 text-slate-500"><ArrowLeft className="size-4" /> Recepture</Button>
        <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Kreator menija</h1>
        <p className="mt-2 text-sm text-slate-500">Složi catering meni izborom jela iz biblioteke.</p>
      </header>

      <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
        <CardContent className="grid gap-4 p-5 md:grid-cols-3">
          <Field label="Naziv menija"><Input value={name} onChange={(e) => setName(e.target.value)} className="h-11 rounded-xl border-slate-200 shadow-none" /></Field>
          <Field label="Cijena po osobi"><CurrencyInput value={price} onValueChange={setPrice} className="h-11 rounded-xl border-slate-200 shadow-none" /></Field>
          <Field label="Tip menija"><select value={type} onChange={(e) => setType(e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option>Bife</option><option>Zalogaji</option><option>Serviranje po tanjiru</option></select></Field>
        </CardContent>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.2fr)]">
        <BuilderPanel title="Biblioteka jela" subtitle="Klikni ili prevuci jelo u trenutni meni.">
          <div className="space-y-3">
            {dishes.map((dish) => (
              <button key={dish.id} type="button" onClick={() => add(dish)} disabled={selected.some((item) => item.id === dish.id)} className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left transition hover:border-violet-300 disabled:opacity-45">
                <span className={`flex size-12 items-center justify-center rounded-xl text-2xl ${dish.imageTone}`}>{dish.emoji}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-900">{dish.name}</span><span className="mt-1 block text-xs text-slate-500">{dish.category} · {formatCurrency(dish.costPerPortion)} po porciji</span></span>
                <Plus className="size-4 text-slate-400" />
              </button>
            ))}
          </div>
        </BuilderPanel>

        <BuilderPanel title={name || "Trenutni meni"} subtitle="Prevuci za promjenu redoslijeda. Interakcija je trenutno privremeni prikaz.">
          <div className="min-h-[420px] space-y-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-3">
            {selected.map((dish, index) => (
              <div key={dish.id} className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
                <GripVertical className="size-5 cursor-grab text-slate-300" />
                <span className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-500">{index + 1}</span>
                <span className={`flex size-12 items-center justify-center rounded-xl text-2xl ${dish.imageTone}`}>{dish.emoji}</span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-900">{dish.name}</p><p className="mt-1 text-xs text-slate-500">{dish.category}</p></div>
                <Button variant="ghost" size="icon" onClick={() => setSelected((current) => current.filter((item) => item.id !== dish.id))} aria-label={`Ukloni ${dish.name}`}><Trash2 className="size-4 text-slate-400" /></Button>
              </div>
            ))}
            {!selected.length && <div className="flex min-h-80 flex-col items-center justify-center text-center"><Utensils className="size-8 text-slate-300" /><p className="mt-3 text-sm text-slate-500">Dodaj jela iz biblioteke</p></div>}
          </div>
        </BuilderPanel>
      </div>

      <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
        <CardContent className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-5">
          <Summary icon={ChefHat} label="Broj jela" value={String(selected.length)} />
          <Summary icon={Boxes} label="Prinos" value={selected.length ? `${selected.reduce((sum, item) => sum + item.yield, 0)} porcija` : "—"} />
          <Summary icon={CircleDollarSign} label="Trošak namirnica" value={formatCurrency(selected.reduce((sum, item) => sum + item.foodCost, 0))} />
          <Summary icon={CircleDollarSign} label="Cijena po osobi" value={price ? formatCurrency(price) : "—"} />
          <Summary icon={CircleDollarSign} label="Trošak po porciji" value={formatCurrency(selected.reduce((sum, item) => sum + item.costPerPortion, 0))} />
        </CardContent>
      </Card>
      <div className="flex justify-end"><Badge variant="outline" className="text-slate-500">Placeholder kalkulacije · meni se još ne čuva</Badge></div>
    </div>
  );
}

function BuilderPanel({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-5"><h2 className="text-lg font-semibold text-slate-950">{title}</h2><p className="mt-1 text-xs text-slate-500">{subtitle}</p><div className="mt-5">{children}</div></CardContent></Card>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="space-y-2 text-sm font-medium text-slate-700"><span>{label}</span>{children}</label>; }
function Summary({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) { return <div className="rounded-2xl bg-slate-50 p-4"><Icon className="size-4 text-violet-600" /><p className="mt-3 text-xs text-slate-500">{label}</p><p className="mt-1 font-semibold text-slate-950">{value}</p></div>; }

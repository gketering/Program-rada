"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ChefHat,
  CircleDollarSign,
  Plus,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import { formatMenuMoney, menuStatusLabels, menuTypeLabels } from "./menu-labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Dish, MenuStatus, MenuType } from "@/types/menu";

const menuTypes = Object.keys(menuTypeLabels) as MenuType[];
const menuStatuses = Object.keys(menuStatusLabels) as MenuStatus[];

export function NewMenuWorkspace({ recipeLibrary }: { recipeLibrary: Dish[] }) {
  const [name, setName] = useState("");
  const [type, setType] = useState<MenuType>("Buffet");
  const [status, setStatus] = useState<MenuStatus>("Draft");
  const [pricePerPerson, setPricePerPerson] = useState(35);
  const [minimumGuests, setMinimumGuests] = useState(30);
  const [guestCount, setGuestCount] = useState(50);
  const [recipeIds, setRecipeIds] = useState<string[]>(recipeLibrary.slice(0, 3).map((recipe) => recipe.id));

  const selectedRecipes = recipeIds.flatMap((id) => {
    const recipe = recipeLibrary.find((item) => item.id === id);
    return recipe ? [recipe] : [];
  });
  const calculation = (() => {
    const costPerPerson = selectedRecipes.reduce((sum, recipe) => sum + recipe.foodCost, 0);
    const totalCost = costPerPerson * guestCount;
    const revenue = pricePerPerson * guestCount;
    return {
      costPerPerson,
      totalCost,
      foodCostPercent: revenue ? totalCost / revenue * 100 : 0,
      marginPercent: revenue ? (revenue - totalCost) / revenue * 100 : 0,
    };
  })();

  function addRecipe(recipeId: string) {
    if (!recipeIds.includes(recipeId)) setRecipeIds((current) => [...current, recipeId]);
  }

  return (
    <div className="space-y-7">
      <header>
        <Button nativeButton={false} render={<Link href="/menus" />} variant="ghost" className="-ml-2 mb-4 text-slate-500">
          <ArrowLeft className="size-4" /> Meniji
        </Button>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Novi meni</h1>
              <Badge variant="secondary">Probni unos</Badge>
            </div>
            <p className="mt-2 text-sm text-slate-500">Sastavite meni od postojećih receptura i odmah provjerite trošak i maržu.</p>
          </div>
          <Button disabled title="Čuvanje će biti dostupno nakon povezivanja baze podataka" className="h-11 rounded-xl bg-slate-950 px-5 text-white">
            <Save className="size-4" /> Sačuvaj meni
          </Button>
        </div>
      </header>

      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="grid gap-5 p-6 md:grid-cols-2 xl:grid-cols-3">
          <Field label="Naziv menija" className="md:col-span-2 xl:col-span-1">
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Na primjer: Ljetni svadbeni meni" className="h-11 rounded-xl border-slate-200 shadow-none" />
          </Field>
          <Field label="Tip menija">
            <Select value={type} onChange={(value) => setType(value as MenuType)}>
              {menuTypes.map((item) => <option key={item} value={item}>{menuTypeLabels[item]}</option>)}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={status} onChange={(value) => setStatus(value as MenuStatus)}>
              {menuStatuses.map((item) => <option key={item} value={item}>{menuStatusLabels[item]}</option>)}
            </Select>
          </Field>
          <NumberField label="Cijena po osobi" value={pricePerPerson} onChange={setPricePerPerson} suffix="KM" />
          <NumberField label="Minimalan broj osoba" value={minimumGuests} onChange={setMinimumGuests} />
          <NumberField label="Broj gostiju za obračun" value={guestCount} onChange={setGuestCount} />
        </CardContent>
      </Card>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,0.75fr)_minmax(0,1.25fr)]">
        <Panel title="Biblioteka receptura" subtitle="Meni se sastavlja iz receptura, ne direktno iz namirnica.">
          <div className="space-y-3">
            {recipeLibrary.map((recipe) => {
              const isSelected = recipeIds.includes(recipe.id);
              return (
                <button key={recipe.id} type="button" disabled={isSelected} onClick={() => addRecipe(recipe.id)} className="flex w-full items-center gap-3 rounded-2xl bg-slate-50 p-3 text-left transition hover:bg-violet-50 disabled:cursor-default disabled:opacity-45">
                  <span className={`flex size-12 items-center justify-center rounded-xl text-2xl ${recipe.imageTone}`}>{recipe.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-900">{recipe.name}</span>
                    <span className="mt-1 block text-xs text-slate-500">{recipe.category} · {formatMenuMoney(recipe.foodCost)} po osobi</span>
                  </span>
                  <Plus className="size-4 text-slate-400" />
                </button>
              );
            })}
          </div>
        </Panel>

        <Panel title={name || "Sadržaj novog menija"} subtitle={`${selectedRecipes.length} receptura · obračun za ${guestCount} gostiju`}>
          <div className="min-h-80 space-y-3 rounded-2xl bg-slate-50 p-3">
            {selectedRecipes.map((recipe, index) => (
              <div key={recipe.id} className="grid items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:grid-cols-[40px_48px_minmax(0,1fr)_120px_40px]">
                <span className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-500">{index + 1}</span>
                <span className={`flex size-12 items-center justify-center rounded-xl text-2xl ${recipe.imageTone}`}>{recipe.emoji}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-950">{recipe.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{guestCount} porcija</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Trošak recepture</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">{formatMenuMoney(recipe.foodCost * guestCount)}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setRecipeIds((current) => current.filter((id) => id !== recipe.id))} aria-label={`Ukloni recepturu ${recipe.name}`}>
                  <Trash2 className="size-4 text-slate-400" />
                </Button>
              </div>
            ))}
            {!selectedRecipes.length && <div className="flex min-h-72 flex-col items-center justify-center text-center"><ChefHat className="size-8 text-slate-300" /><p className="mt-3 text-sm font-medium text-slate-600">Meni još nema receptura</p><p className="mt-1 text-xs text-slate-400">Izaberite recepture iz biblioteke.</p></div>}
          </div>
        </Panel>
      </div>

      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4">
          <Summary icon={CircleDollarSign} label="Ukupan trošak menija" value={formatMenuMoney(calculation.totalCost)} />
          <Summary icon={Users} label="Trošak po osobi" value={formatMenuMoney(calculation.costPerPerson)} />
          <Summary icon={ChefHat} label="Trošak hrane" value={`${calculation.foodCostPercent.toFixed(1)}%`} />
          <Summary icon={CircleDollarSign} label="Bruto marža" value={`${calculation.marginPercent.toFixed(1)}%`} />
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={`space-y-2 text-sm font-medium text-slate-700 ${className}`}><span>{label}</span>{children}</label>;
}

function NumberField({ label, value, onChange, suffix }: { label: string; value: number; onChange: (value: number) => void; suffix?: string }) {
  return <Field label={label}><div className="relative"><Input type="number" min={1} value={value} onChange={(event) => onChange(Math.max(1, Number(event.target.value)))} className={`h-11 rounded-xl border-slate-200 shadow-none ${suffix ? "pr-12" : ""}`} />{suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">{suffix}</span>}</div></Field>;
}

function Select({ value, onChange, children }: { value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return <select value={value} onChange={(event) => onChange(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700">{children}</select>;
}

function Panel({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return <Card className="rounded-[22px] py-0 shadow-none ring-slate-200"><CardContent className="p-5"><h2 className="text-lg font-semibold text-slate-950">{title}</h2><p className="mt-1 text-xs text-slate-500">{subtitle}</p><div className="mt-5">{children}</div></CardContent></Card>;
}

function Summary({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return <div className="rounded-2xl bg-slate-50 p-4"><Icon className="size-4 text-violet-600" /><p className="mt-3 text-xs text-slate-500">{label}</p><p className="mt-1 text-xl font-semibold tracking-[-0.02em] text-slate-950">{value}</p></div>;
}

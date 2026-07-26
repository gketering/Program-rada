"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft, CalendarDays, ChefHat, CircleDollarSign,
  History, PackageSearch, RefreshCw, Users,
} from "lucide-react";
import { MenuStatusBadge } from "./MenuStatusBadge";
import { formatMenuMoney, menuTypeLabels } from "./menu-labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import type { CateringMenu, Dish, MenuRecipe } from "@/types/menu";

export function MenuDetailsWorkspace({
  menu,
  recipeLibrary,
}: {
  menu: CateringMenu;
  recipeLibrary: Dish[];
}) {
  const [guestCount, setGuestCount] = useState(menu.defaultGuests);
  const [menuRecipes, setMenuRecipes] = useState<MenuRecipe[]>(menu.recipes);

  const calculation = useMemo(() => calculateMenu(menuRecipes, recipeLibrary, guestCount, menu.pricePerPerson), [guestCount, menu.pricePerPerson, menuRecipes, recipeLibrary]);

  function replaceRecipe(index: number, recipeId: string) {
    setMenuRecipes((current) => current.map((entry, entryIndex) => entryIndex === index ? { ...entry, recipeId } : entry));
  }

  return (
    <div className="space-y-7">
      <header>
        <Button nativeButton={false} render={<Link href="/menus" />} variant="ghost" className="-ml-2 mb-4 text-slate-500"><ArrowLeft className="size-4" /> Meniji</Button>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3"><h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{menu.name}</h1><MenuStatusBadge status={menu.status} /></div>
            <p className="mt-3 text-sm text-slate-500">{menuTypeLabels[menu.type]} · najmanje {menu.minimumGuests} osoba · {formatMenuMoney(menu.pricePerPerson)} po osobi</p>
          </div>
          <label className="w-full max-w-52 space-y-2 text-sm font-medium text-slate-700"><span>Broj gostiju</span><Input type="number" min={1} value={guestCount} onChange={(event) => setGuestCount(Math.max(1, Number(event.target.value)))} className="h-11 rounded-xl border-slate-200 bg-white text-lg font-semibold shadow-none" /></label>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Metric label="Ukupan trošak menija" value={formatMenuMoney(calculation.totalCost)} icon={CircleDollarSign} tone="violet" />
        <Metric label="Trošak po osobi" value={formatMenuMoney(calculation.costPerPerson)} icon={Users} tone="orange" />
        <Metric label="Trošak hrane" value={`${calculation.foodCostPercent.toFixed(1)}%`} icon={ChefHat} tone="blue" />
        <Metric label="Bruto marža" value={`${calculation.marginPercent.toFixed(1)}%`} icon={CircleDollarSign} tone="green" />
        <Metric label="Bruto dobit" value={formatMenuMoney(calculation.grossMargin)} icon={CircleDollarSign} tone="slate" />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.7fr)]">
        <section className="space-y-4">
          <div><h2 className="text-xl font-semibold text-slate-950">Recepture u meniju</h2><p className="mt-1 text-sm text-slate-500">Zamenite recepturu i svi troškovi i količine će se odmah osvežiti.</p></div>
          {menuRecipes.map((entry, index) => {
            const recipe = recipeLibrary.find((item) => item.id === entry.recipeId);
            if (!recipe) return null;
            const quantity = guestCount * entry.servingsPerGuest;
            const recipeCost = recipe.foodCost * quantity;
            return (
              <Card key={`${entry.recipeId}-${index}`} className="rounded-[20px] py-0 shadow-none ring-slate-200">
                <CardContent className="grid items-center gap-4 p-5 md:grid-cols-[56px_minmax(180px,1fr)_130px_140px_minmax(180px,0.8fr)]">
                  <span className={`flex size-14 items-center justify-center rounded-2xl text-2xl ${recipe.imageTone}`}>{recipe.emoji}</span>
                  <div><p className="font-semibold text-slate-950">{recipe.name}</p><p className="mt-1 text-xs text-slate-500">{recipe.category} · {entry.servingsPerGuest} porcija po gostu</p></div>
                  <Value label="Količina" value={`${quantity.toLocaleString("sr-Latn-RS")} porcija`} />
                  <Value label="Trošak recepture" value={formatMenuMoney(recipeCost)} />
                  <label className="space-y-1.5"><span className="flex items-center gap-1.5 text-xs text-slate-400"><RefreshCw className="size-3.5" /> Zameni recepturu</span><select value={entry.recipeId} onChange={(event) => replaceRecipe(index, event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700">{recipeLibrary.filter((candidate) => candidate.id === entry.recipeId || !menuRecipes.some((item) => item.recipeId === candidate.id)).map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.name}</option>)}</select></label>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <div className="space-y-5">
          <Section title="Gde se meni koristi" icon={CalendarDays}>
            <div className="space-y-3">{menu.usage.map((usage) => <div key={usage.id} className="rounded-2xl bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><p className="font-semibold text-slate-900">{usage.name}</p><Badge variant="secondary">{usage.kind === "CateringEvent" ? "Catering događaj" : "Ugovor za obroke"}</Badge></div><p className="mt-2 text-xs text-slate-500">{usage.dateOrPeriod}</p></div>)}</div>
            {!menu.usage.length && <p className="text-sm text-slate-500">Meni još nije povezan ni sa jednim događajem ili ugovorom.</p>}
          </Section>
          <Section title="Istorija verzija" icon={History}>
            <div className="space-y-4">{menu.versions.map((version, index) => <div key={version.id} className="relative pl-6">{index < menu.versions.length - 1 && <span className="absolute left-[7px] top-5 h-[calc(100%+8px)] w-px bg-slate-200" />}<span className="absolute left-0 top-1 size-3.5 rounded-full bg-violet-500 ring-4 ring-white" /><div className="flex items-center gap-2"><p className="font-semibold text-slate-900">Verzija {version.version}</p><span className="text-xs text-slate-400">{version.date}</span></div><p className="mt-1 text-sm text-slate-500">{version.note}</p><p className="mt-1 text-xs text-slate-400">{version.author}</p></div>)}</div>
          </Section>
        </div>
      </div>

      <Section title="Potrebna nabavka" icon={PackageSearch}>
        <p className="mb-5 text-sm text-slate-500">Objedinjene količine svih sastojaka za {guestCount} gostiju.</p>
        <Table><TableHeader><TableRow><TableHead>Namirnica</TableHead><TableHead>Ukupna količina</TableHead><TableHead>Jedinica mere</TableHead><TableHead>Koristi se u</TableHead></TableRow></TableHeader><TableBody>{calculation.shoppingList.map((item) => <TableRow key={`${item.name}-${item.unit}`}><TableCell className="font-semibold">{item.name}</TableCell><TableCell>{formatQuantity(item.quantity)}</TableCell><TableCell>{item.unit}</TableCell><TableCell className="text-slate-500">{item.recipes.join(", ")}</TableCell></TableRow>)}</TableBody></Table>
      </Section>

      <div className="flex justify-end"><Badge variant="outline" className="text-slate-500">Probni podaci · izmene se ne čuvaju</Badge></div>
    </div>
  );
}

function calculateMenu(entries: MenuRecipe[], library: Dish[], guests: number, pricePerPerson: number) {
  let totalCost = 0;
  const ingredientMap = new Map<string, { name: string; unit: string; quantity: number; recipes: Set<string> }>();
  for (const entry of entries) {
    const recipe = library.find((item) => item.id === entry.recipeId);
    if (!recipe) continue;
    const servings = guests * entry.servingsPerGuest;
    totalCost += recipe.foodCost * servings;
    for (const ingredient of recipe.ingredients) {
      const key = `${ingredient.name}-${ingredient.unit}`;
      const current = ingredientMap.get(key) ?? { name: ingredient.name, unit: ingredient.unit, quantity: 0, recipes: new Set<string>() };
      current.quantity += ingredient.quantity * servings;
      current.recipes.add(recipe.name);
      ingredientMap.set(key, current);
    }
  }
  const revenue = pricePerPerson * guests;
  const grossMargin = revenue - totalCost;
  return {
    totalCost,
    costPerPerson: guests ? totalCost / guests : 0,
    foodCostPercent: revenue ? totalCost / revenue * 100 : 0,
    grossMargin,
    marginPercent: revenue ? grossMargin / revenue * 100 : 0,
    shoppingList: [...ingredientMap.values()].map((item) => ({ ...item, recipes: [...item.recipes] })).sort((a, b) => a.name.localeCompare(b.name)),
  };
}

function formatQuantity(value: number) {
  return value.toLocaleString("sr-Latn-RS", { maximumFractionDigits: 1 });
}
function Metric({ label, value, icon: Icon, tone }: { label: string; value: string; icon: React.ElementType; tone: "violet" | "orange" | "blue" | "green" | "slate" }) {
  const colors = { violet: "bg-violet-100 text-violet-700", orange: "bg-orange-100 text-orange-700", blue: "bg-blue-100 text-blue-700", green: "bg-green-100 text-green-700", slate: "bg-slate-100 text-slate-700" };
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-5"><span className={`flex size-10 items-center justify-center rounded-xl ${colors[tone]}`}><Icon className="size-5" /></span><p className="mt-5 text-xs text-slate-500">{label}</p><p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-slate-950">{value}</p></CardContent></Card>;
}
function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return <Card className="rounded-[22px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Icon className="size-5" /></span><h2 className="font-semibold text-slate-950">{title}</h2></div>{children}</CardContent></Card>;
}
function Value({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-slate-400">{label}</p><p className="mt-1 text-sm font-semibold text-slate-800">{value}</p></div>;
}

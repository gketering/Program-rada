"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight, ChefHat, CircleDollarSign, Search, Users,
} from "lucide-react";
import { MenuStatusBadge } from "./MenuStatusBadge";
import { formatMenuMoney, menuTypeLabels } from "./menu-labels";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { CateringMenu, Dish, MenuType } from "@/types/menu";

const types: Array<"All" | MenuType> = ["All", "Buffet", "FingerFood", "Served", "Cocktail", "Children", "Fasting"];

export function MenusDirectory({
  menus,
  recipes,
}: {
  menus: CateringMenu[];
  recipes: Dish[];
}) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState<(typeof types)[number]>("All");
  const visible = useMemo(() => menus.filter((menu) =>
    `${menu.name} ${menuTypeLabels[menu.type]}`.toLowerCase().includes(search.toLowerCase()) &&
    (type === "All" || menu.type === type),
  ), [menus, search, type]);

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Meniji</h1><p className="mt-2 text-sm text-slate-500">Prodajni meniji sastavljeni od receptura, sa troškovima i operativnom primenom.</p></div>
        <div className="flex flex-wrap gap-2">
          <Button nativeButton={false} render={<Link href="/recipes" />} variant="outline" className="h-11 rounded-xl border-slate-200 bg-white px-4 shadow-none"><ChefHat className="size-4" /> Recepture</Button>
          <Button nativeButton={false} render={<Link href="/menus/new" />} className="h-11 rounded-xl bg-slate-950 px-5 text-white">Novi meni</Button>
        </div>
      </header>

      <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
        <CardContent className="flex flex-col gap-4 p-4 xl:flex-row xl:items-center">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Pretražite menije prema nazivu ili tipu..." className="h-11 rounded-xl border-slate-200 pl-10 shadow-none" /></div>
          <div className="flex flex-wrap gap-2">{types.map((item) => <button key={item} type="button" onClick={() => setType(item)} className={`rounded-xl px-3.5 py-2 text-sm font-medium ${type === item ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-500 hover:text-slate-950"}`}>{item === "All" ? "Svi tipovi" : menuTypeLabels[item]}</button>)}</div>
        </CardContent>
      </Card>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((menu) => {
          const selectedRecipes = menu.recipes.map((entry) => recipes.find((recipe) => recipe.id === entry.recipeId)).filter((recipe): recipe is Dish => Boolean(recipe));
          const costPerPerson = menu.recipes.reduce((sum, entry) => sum + (recipes.find((recipe) => recipe.id === entry.recipeId)?.foodCost ?? 0) * entry.servingsPerGuest, 0);
          const foodCost = menu.pricePerPerson ? costPerPerson / menu.pricePerPerson * 100 : 0;
          return (
            <Link key={menu.id} href={`/menus/${menu.id}`} className="group">
              <Card className="h-full rounded-[22px] py-0 shadow-none ring-slate-200 transition group-hover:-translate-y-0.5 group-hover:ring-slate-300">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-3"><span className="flex size-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700"><ChefHat className="size-5" /></span><MenuStatusBadge status={menu.status} /></div>
                  <p className="mt-5 text-xs font-medium text-violet-600">{menuTypeLabels[menu.type]}</p>
                  <h2 className="mt-2 text-xl font-semibold tracking-[-0.025em] text-slate-950">{menu.name}</h2>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <Metric icon={CircleDollarSign} label="Cena po osobi" value={formatMenuMoney(menu.pricePerPerson)} />
                    <Metric icon={Users} label="Minimum osoba" value={String(menu.minimumGuests)} />
                    <Metric icon={ChefHat} label="Recepture" value={String(selectedRecipes.length)} />
                    <Metric icon={CircleDollarSign} label="Trošak hrane" value={`${foodCost.toFixed(1)}%`} />
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5 text-sm"><span className="text-slate-500">{menu.usage.length} aktivne primene</span><ArrowRight className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5" /></div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
      {!visible.length && <div className="rounded-[20px] bg-white py-20 text-center text-sm text-slate-500 ring-1 ring-slate-200">Nema menija koji odgovaraju pretrazi.</div>}
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return <div className="rounded-2xl bg-slate-50 p-3"><Icon className="size-4 text-slate-400" /><p className="mt-3 text-xs text-slate-500">{label}</p><p className="mt-1 text-sm font-semibold text-slate-950">{value}</p></div>;
}

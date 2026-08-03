"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus, Search, Sparkles } from "lucide-react";
import { DishCard } from "./DishCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { mergeRecipesWithBase } from "@/lib/recipes-store";
import type { Dish, DishCategory } from "@/types/menu";

const categories: Array<"Sve" | DishCategory> = ["Sve", "Predjelo", "Glavno jelo", "Prilog", "Zalogaji", "Desert"];

export function MenuLibrary({ dishes }: { dishes: Dish[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("Sve");
  const [recipes, setRecipes] = useState<Dish[]>(() => mergeRecipesWithBase(dishes));

  useEffect(() => {
    const handleStorageUpdate = () => setRecipes(mergeRecipesWithBase(dishes));
    window.addEventListener("recipes:updated", handleStorageUpdate);
    return () => window.removeEventListener("recipes:updated", handleStorageUpdate);
  }, [dishes]);

  const visible = recipes.filter((dish) =>
    `${dish.name} ${dish.category}`.toLowerCase().includes(search.toLowerCase()) &&
    (category === "Sve" || dish.category === category),
  );

  return (
    <div className="space-y-7">
      <header className="flex items-end justify-between gap-5">
        <div><h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Recepture</h1><p className="mt-2 text-sm text-slate-500">Brza biblioteka receptura za obračun troškova, prinos i proizvodnju.</p></div>
        <div className="flex gap-2">
          <Button nativeButton={false} render={<Link href="/menus/new" />} variant="outline" className="h-11 rounded-xl border-slate-200 px-4 shadow-none"><Sparkles className="size-4" /> Novi meni</Button>
          <Button nativeButton={false} render={<Link href="/recipes/new" />} className="h-11 rounded-xl bg-slate-950 px-5 text-white"><Plus className="size-4" /> Dodaj recepturu</Button>
        </div>
      </header>
      <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
        <CardContent className="flex flex-col gap-4 p-4 xl:flex-row xl:items-center">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} className="h-11 rounded-xl border-slate-200 pl-10 shadow-none" placeholder="Pretraži recepture i kategorije..." /></div>
          <div className="flex flex-wrap gap-2">{categories.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} className={`rounded-xl px-3.5 py-2 text-sm font-medium ${category === item ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-500 hover:text-slate-950"}`}>{item}</button>)}</div>
        </CardContent>
      </Card>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{visible.map((dish) => <DishCard key={dish.id} dish={dish} />)}</div>
    </div>
  );
}

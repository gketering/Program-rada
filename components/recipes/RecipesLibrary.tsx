"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Boxes, CircleDollarSign, Plus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format-currency";
import type { RecipeCategory, RecipeRecord } from "@/lib/db/repositories/recipes-repository";

type Props = {
  recipes: RecipeRecord[];
};

const categories: Array<"Sve" | RecipeCategory> = ["Sve", "Predjelo", "Glavno jelo", "Prilog", "Zalogaji", "Desert"];

const purposeLabels: Record<RecipeRecord["purpose"], string> = {
  Catering: "Catering",
  Meals: "Obroci",
  Both: "Oboje",
};

export function RecipesLibrary({ recipes }: Props) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("Sve");

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return recipes
      .filter((recipe) => {
        const matchesSearch =
          !term ||
          recipe.code.toLowerCase().includes(term) ||
          recipe.name.toLowerCase().includes(term) ||
          recipe.category.toLowerCase().includes(term) ||
          recipe.purpose.toLowerCase().includes(term);
        const matchesCategory = category === "Sve" || recipe.category === category;
        return matchesSearch && matchesCategory;
      })
      .sort((left, right) => left.name.localeCompare(right.name, "sr-Latn-RS"));
  }, [category, recipes, search]);

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Recepture</h1>
          <p className="mt-2 text-sm text-slate-500">
            Baza receptura sa troškovnikom, normativa i povezanim artiklima.
          </p>
        </div>
        <div className="flex gap-2">
          <Button nativeButton={false} render={<Link href="/recipes/new" />} className="h-11 rounded-xl bg-slate-950 px-5 text-white">
            <Plus className="size-4" /> Dodaj recepturu
          </Button>
        </div>
      </header>

      <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
        <CardContent className="flex flex-col gap-4 p-4 xl:flex-row xl:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-11 rounded-xl border-slate-200 pl-10 shadow-none"
              placeholder="Pretraži recepture, šifru ili kategoriju..."
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`rounded-xl px-3.5 py-2 text-sm font-medium ${category === item ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-500 hover:text-slate-950"}`}
              >
                {item}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {visible.length === 0 ? (
        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-10 text-center text-sm text-slate-500">
            Nema receptura za prikaz.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {visible.map((recipe) => (
            <Link key={recipe.id} href={`/recipes/${recipe.id}`} className="group">
              <Card className="h-full rounded-[20px] py-0 shadow-none ring-slate-200 transition duration-200 group-hover:-translate-y-0.5 group-hover:ring-slate-300">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="bg-slate-100 text-slate-600">{recipe.category}</Badge>
                    <span className="text-xs text-slate-400">{recipe.code}</span>
                  </div>
                  <h2 className="mt-4 text-lg font-semibold tracking-[-0.02em] text-slate-950">{recipe.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">{purposeLabels[recipe.purpose]}</p>
                  <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <CircleDollarSign className="size-4 text-slate-400" />
                      <p className="mt-2 text-xs text-slate-500">Ukupan trošak</p>
                      <p className="mt-1 font-semibold text-slate-900">{formatCurrency(recipe.totalCost)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <Boxes className="size-4 text-slate-400" />
                      <p className="mt-2 text-xs text-slate-500">Po porciji</p>
                      <p className="mt-1 font-semibold text-slate-900">{formatCurrency(recipe.costPerPortion)}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1.5"><Boxes className="size-3.5" />{recipe.yield} {recipe.unit}</span>
                    <span>{recipe.ingredients.length} sastojaka</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Boxes, CircleDollarSign, PencilLine, Trash2, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/format-currency";
import { deleteRecipeAction } from "@/app/recipes/actions";
import type { RecipeRecord } from "@/lib/db/repositories/recipes-repository";

type Props = {
  recipe: RecipeRecord;
};

const purposeLabels: Record<RecipeRecord["purpose"], string> = {
  Catering: "Catering",
  Meals: "Obroci",
  Both: "Oboje",
};

export function RecipeDetails({ recipe }: Props) {
  const router = useRouter();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isDeleting, startDeleting] = useTransition();
  const [portions, setPortions] = useState(recipe.yield);

  const scaleFactor = recipe.yield > 0 ? portions / recipe.yield : 0;
  const scaledIngredients = useMemo(
    () => recipe.ingredients.map((ingredient) => ({
      ...ingredient,
      quantity: ingredient.quantity * scaleFactor,
      cost: ingredient.cost * scaleFactor,
    })),
    [recipe.ingredients, scaleFactor],
  );
  const scaledTotalCost = recipe.totalCost * scaleFactor;
  const scaledCostPerPortion = portions > 0 ? scaledTotalCost / portions : 0;

  function pushToast(toast: Omit<ToastMessage, "id">) {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 3500);
  }

  function removeRecipe() {
    if (!window.confirm("Da li zaista želite obrisati recepturu?")) return;

    startDeleting(async () => {
      const result = await deleteRecipeAction({ id: recipe.id });
      if (!result.ok) {
        pushToast({ tone: "error", title: "Brisanje nije uspjelo", description: result.message });
        return;
      }

      pushToast({ tone: "success", title: "Receptura je obrisana", description: result.message });
      router.push("/recipes");
      router.refresh();
    });
  }

  return (
    <>
      <div className="space-y-6">
        <Button nativeButton={false} render={<Link href="/recipes" />} variant="ghost" className="-ml-2 text-slate-500">
          <ArrowLeft className="size-4" /> Recepture
        </Button>

        <section className="grid overflow-hidden rounded-[24px] bg-white ring-1 ring-slate-200 lg:grid-cols-[380px_1fr]">
          <div className="flex min-h-72 items-center justify-center bg-slate-100">
            <span className="text-8xl" aria-hidden>
              🍽️
            </span>
          </div>
          <div className="flex flex-col justify-center p-8 lg:p-10">
            <div className="flex items-center gap-2">
              <Badge className="bg-violet-100 text-violet-700">{recipe.category}</Badge>
              <Badge variant="secondary" className="bg-slate-100 text-slate-600">{purposeLabels[recipe.purpose]}</Badge>
            </div>
            <h1 className="mt-5 text-4xl font-semibold tracking-[-0.045em] text-slate-950">{recipe.name}</h1>
            <p className="mt-2 text-sm text-slate-500">Šifra recepture: {recipe.code}</p>
            <div className="mt-7 flex flex-wrap gap-5 text-sm text-slate-500">
              <span className="flex items-center gap-2"><Boxes className="size-4" />{recipe.yield} {recipe.unit}</span>
              <span className="flex items-center gap-2"><CircleDollarSign className="size-4" />{formatCurrency(recipe.totalCost)} ukupno</span>
              <span className="flex items-center gap-2"><TrendingUp className="size-4" />{formatCurrency(recipe.costPerPortion)} po porciji</span>
            </div>
          </div>
        </section>

        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="grid gap-4 p-6 md:grid-cols-3">
            <Info label="Kategorija" value={recipe.category} />
            <Info label="Jedinica mjere" value={recipe.unit} />
            <Info label="Namjena" value={purposeLabels[recipe.purpose]} />
          </CardContent>
        </Card>

        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Sastojci recepture</h2>
                <p className="mt-1 text-sm text-slate-500">Trošak stavke = količina × nabavna cijena.</p>
              </div>
              <div className="flex gap-2">
                <Button nativeButton={false} render={<Link href={`/recipes/${recipe.id}/edit`} />} variant="outline" className="h-10 rounded-xl border-slate-200 bg-white shadow-none">
                  <PencilLine className="size-4" /> Uredi
                </Button>
                <Button type="button" variant="outline" onClick={removeRecipe} disabled={isDeleting} className="h-10 rounded-xl border-slate-200 bg-white shadow-none text-rose-600">
                  <Trash2 className="size-4" /> Obriši
                </Button>
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-left text-slate-600">
                  <tr>
                    <th className="px-3 py-2 font-medium">Artikal</th>
                    <th className="px-3 py-2 font-medium">Količina</th>
                    <th className="px-3 py-2 font-medium">Jedinica</th>
                    <th className="px-3 py-2 font-medium">Nabavna cijena</th>
                    <th className="px-3 py-2 font-medium text-right">Trošak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {recipe.ingredients.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-slate-500">Nema unesenih sastojaka.</td>
                    </tr>
                  ) : recipe.ingredients.map((ingredient) => (
                    <tr key={ingredient.id}>
                      <td className="px-3 py-3 font-medium text-slate-900">{ingredient.itemCode} · {ingredient.itemName}</td>
                      <td className="px-3 py-3 text-slate-700">{ingredient.quantity}</td>
                      <td className="px-3 py-3 text-slate-700">{ingredient.unit}</td>
                      <td className="px-3 py-3 text-slate-700">{formatCurrency(ingredient.purchasePrice)}</td>
                      <td className="px-3 py-3 text-right font-semibold text-slate-900">{formatCurrency(ingredient.cost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="grid gap-4 p-5 lg:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Ukupan trošak recepture</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{formatCurrency(recipe.totalCost)}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Trošak po porciji</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{formatCurrency(recipe.costPerPortion)}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Broj sastojaka</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{recipe.ingredients.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="grid gap-4 p-6 lg:grid-cols-[260px_1fr]">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Skaliranje</h2>
              <p className="mt-1 text-sm text-slate-500">Trošak možete odmah preračunati za drugi broj porcija.</p>
              <label className="mt-5 block space-y-2 text-sm font-medium text-slate-700">
                <span>Broj porcija</span>
                <Input type="number" min="1" value={portions} onChange={(event) => setPortions(Math.max(1, Number(event.target.value) || 1))} className="h-11 rounded-xl border-slate-200 shadow-none" />
              </label>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <Info label="Skalirani ukupni trošak" value={formatCurrency(scaledTotalCost)} />
              <Info label="Skalirani trošak po porciji" value={formatCurrency(scaledCostPerPortion)} />
              <Info label="Skalirane porcije" value={String(portions)} />
            </div>
          </CardContent>
        </Card>
      </div>

      <ToastViewport>
        {toasts.map((toast) => (
          <Toast key={toast.id} message={toast} onClose={() => setToasts((current) => current.filter((item) => item.id !== toast.id))} />
        ))}
      </ToastViewport>
    </>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs uppercase text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}

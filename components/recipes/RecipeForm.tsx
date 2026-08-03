"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/format-currency";
import {
  createRecipeAction,
  updateRecipeAction,
} from "@/app/recipes/actions";
import type {
  RecipeCategory,
  RecipeCreateOptions,
  RecipePurpose,
  RecipeRecord,
} from "@/lib/db/repositories/recipes-repository";

type IngredientRow = {
  itemId: string;
  quantity: string;
};

type IngredientErrors = {
  itemId?: string;
  quantity?: string;
};

type Props = {
  mode: "create" | "edit";
  options: RecipeCreateOptions;
  initial?: RecipeRecord;
};

type FormState = {
  name: string;
  category: RecipeCategory | "";
  unit: string;
  yield: string;
  purpose: RecipePurpose;
  ingredients: IngredientRow[];
};

const categories: RecipeCategory[] = ["Predjelo", "Glavno jelo", "Prilog", "Zalogaji", "Desert"];
const purposeOptions: Array<{ value: RecipePurpose; label: string }> = [
  { value: "Catering", label: "Catering" },
  { value: "Meals", label: "Obroci" },
  { value: "Both", label: "Oboje" },
];

function getInitialState(initial?: RecipeRecord): FormState {
  return {
    name: initial?.name ?? "",
    category: initial?.category ?? "",
    unit: initial?.unit ?? "porcija",
    yield: initial ? String(initial.yield) : "",
    purpose: initial?.purpose ?? "Both",
    ingredients: initial?.ingredients.map((ingredient) => ({
      itemId: ingredient.itemId,
      quantity: String(ingredient.quantity),
    })) ?? [],
  };
}

export function RecipeForm({ mode, options, initial }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [ingredientErrors, setIngredientErrors] = useState<IngredientErrors[]>([]);
  const [state, setState] = useState<FormState>(() => getInitialState(initial));

  const itemMap = useMemo(() => new Map(options.items.map((item) => [item.id, item])), [options.items]);
  const parsedYield = Number(state.yield) || 0;

  const ingredientTotals = useMemo(() => {
    return state.ingredients.map((row) => {
      const item = itemMap.get(row.itemId);
      const quantity = Number(row.quantity) || 0;
      const purchasePrice = item?.purchasePrice ?? 0;
      return {
        item,
        quantity,
        purchasePrice,
        cost: quantity * purchasePrice,
      };
    });
  }, [itemMap, state.ingredients]);

  const totalCost = ingredientTotals.reduce((sum, row) => sum + row.cost, 0);
  const costPerPortion = parsedYield > 0 ? totalCost / parsedYield : 0;

  function updateField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setState((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[field as string];
      return next;
    });
  }

  function addIngredient() {
    setState((current) => ({
      ...current,
      ingredients: [...current.ingredients, { itemId: "", quantity: "" }],
    }));
    setIngredientErrors((current) => [...current, {}]);
  }

  function updateIngredient(index: number, patch: Partial<IngredientRow>) {
    setState((current) => ({
      ...current,
      ingredients: current.ingredients.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)),
    }));
    setIngredientErrors((current) => current.map((rowError, rowIndex) => (rowIndex === index ? {} : rowError)));
  }

  function removeIngredient(index: number) {
    setState((current) => ({
      ...current,
      ingredients: current.ingredients.filter((_, rowIndex) => rowIndex !== index),
    }));
    setIngredientErrors((current) => current.filter((_, rowIndex) => rowIndex !== index));
  }

  function validate() {
    const nextFieldErrors: Record<string, string> = {};
    const nextIngredientErrors: IngredientErrors[] = state.ingredients.map(() => ({}));

    if (!state.name.trim()) nextFieldErrors.name = "Naziv recepture je obavezan.";
    if (!state.category) nextFieldErrors.category = "Kategorija je obavezna.";
    if (!state.yield || Number(state.yield) <= 0) nextFieldErrors.yield = "Broj porcija mora biti veći od 0.";

    const seen = new Set<string>();
    state.ingredients.forEach((ingredient, index) => {
      if (!ingredient.itemId) {
        nextIngredientErrors[index].itemId = "Odaberite artikal.";
      } else if (seen.has(ingredient.itemId)) {
        nextIngredientErrors[index].itemId = "Isti artikal je već dodat.";
      } else {
        seen.add(ingredient.itemId);
      }

      if (!ingredient.quantity || Number(ingredient.quantity) <= 0) {
        nextIngredientErrors[index].quantity = "Količina mora biti veća od 0.";
      }
    });

    return {
      ok: Object.keys(nextFieldErrors).length === 0 && nextIngredientErrors.every((row) => Object.keys(row).length === 0),
      nextFieldErrors,
      nextIngredientErrors,
    };
  }

  function pushToast(toast: Omit<ToastMessage, "id">) {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 3500);
  }

  function submit() {
    const validation = validate();
    setFieldErrors(validation.nextFieldErrors);
    setIngredientErrors(validation.nextIngredientErrors);

    if (!validation.ok) {
      pushToast({
        tone: "error",
        title: "Provjerite unesene podatke",
        description: "Potrebno je popuniti naziv, kategoriju i broj porcija, a svaka stavka normativa mora imati artikal i količinu.",
      });
      return;
    }

    const payload = {
      id: initial?.id,
      name: state.name,
      category: state.category,
      unit: state.unit,
      yield: Number(state.yield),
      purpose: state.purpose,
      ingredients: state.ingredients.map((row) => ({
        itemId: row.itemId,
        quantity: Number(row.quantity),
      })),
    };

    startTransition(async () => {
      const result = mode === "create" ? await createRecipeAction(payload) : await updateRecipeAction(payload);

      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        pushToast({ tone: "error", title: "Čuvanje nije uspjelo", description: result.message });
        return;
      }

      pushToast({ tone: "success", title: mode === "create" ? "Receptura je kreirana" : "Receptura je ažurirana", description: result.message });
      router.push(`/recipes/${result.data.id}`);
      router.refresh();
    });
  }

  return (
    <>
      <div className="space-y-6">
        <header>
          <Button nativeButton={false} render={<Link href="/recipes" />} variant="ghost" className="-ml-2 mb-3 text-slate-500">
            <span className="mr-1">←</span> Recepture
          </Button>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">
            {mode === "create" ? "Nova receptura" : `Izmjena recepture ${initial?.code ?? ""}`}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {mode === "create"
              ? "Kreirajte novu recepturu. Sastojke možete dodati odmah ili naknadno."
              : "Ažurirajte osnovne podatke i normativ recepture."}
          </p>
        </header>

        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="grid gap-4 p-5 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Naziv recepture *</span>
              <Input value={state.name} onChange={(event) => updateField("name", event.target.value)} className="h-11 rounded-xl border-slate-200 shadow-none" placeholder="npr. Tartar od lososa" />
              {fieldErrors.name ? <p className="text-sm font-normal text-rose-600">{fieldErrors.name}</p> : null}
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Kategorija *</span>
              <select value={state.category} onChange={(event) => updateField("category", event.target.value as RecipeCategory | "")} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                <option value="">Izaberi kategoriju</option>
                {categories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
              {fieldErrors.category ? <p className="text-sm font-normal text-rose-600">{fieldErrors.category}</p> : null}
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Jedinica mjere</span>
              <Input value={state.unit} onChange={(event) => updateField("unit", event.target.value)} className="h-11 rounded-xl border-slate-200 shadow-none" placeholder="porcija" />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Broj porcija / normativ *</span>
              <Input type="number" min={1} value={state.yield} onChange={(event) => updateField("yield", event.target.value)} className="h-11 rounded-xl border-slate-200 shadow-none" placeholder="1" />
              {fieldErrors.yield ? <p className="text-sm font-normal text-rose-600">{fieldErrors.yield}</p> : null}
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700 md:col-span-2">
              <span>Namjena *</span>
              <select value={state.purpose} onChange={(event) => updateField("purpose", event.target.value as RecipePurpose)} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                {purposeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            {mode === "edit" && initial ? (
              <label className="space-y-2 text-sm font-medium text-slate-700 md:col-span-2">
                <span>Šifra recepture</span>
                <Input value={initial.code} disabled className="h-11 rounded-xl border-slate-200 shadow-none" />
              </label>
            ) : null}
          </CardContent>
        </Card>

        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Normativ / sastojci</h2>
                <p className="mt-1 text-sm text-slate-500">Artikal se bira iz baze. Nabavna cijena se preuzima iz artikla.</p>
              </div>
              <Button type="button" variant="outline" onClick={addIngredient} className="h-10 rounded-xl border-slate-200 bg-white shadow-none">
                <Plus className="size-4" /> Dodaj stavku normativa
              </Button>
            </div>

            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200">
              <table className="min-w-[760px] w-full text-sm">
                <thead className="bg-slate-50 text-left text-slate-600">
                  <tr>
                    <th className="px-3 py-2 font-medium">Artikal</th>
                    <th className="px-3 py-2 font-medium">Količina</th>
                    <th className="px-3 py-2 font-medium">Jedinica</th>
                    <th className="px-3 py-2 font-medium">Nabavna cijena</th>
                    <th className="px-3 py-2 font-medium">Trošak stavke</th>
                    <th className="px-3 py-2 font-medium text-right">Akcija</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {state.ingredients.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                        Još nema sastojaka. Recepturu možete sačuvati i dodati stavke kasnije.
                      </td>
                    </tr>
                  ) : state.ingredients.map((row, index) => {
                    const item = itemMap.get(row.itemId);
                    const rowCost = ingredientTotals[index]?.cost ?? 0;
                    const rowErrors = ingredientErrors[index] ?? {};

                    return (
                      <tr key={`${index}-${row.itemId || "empty"}`}>
                        <td className="px-3 py-3 align-top">
                          <select
                            value={row.itemId}
                            onChange={(event) => updateIngredient(index, { itemId: event.target.value })}
                            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                          >
                            <option value="">Izaberi artikal</option>
                            {options.items.map((option) => (
                              <option key={option.id} value={option.id}>
                                {option.code} · {option.name}
                              </option>
                            ))}
                          </select>
                          {rowErrors.itemId ? <p className="mt-1 text-xs text-rose-600">{rowErrors.itemId}</p> : null}
                        </td>
                        <td className="px-3 py-3 align-top">
                          <Input
                            type="number"
                            min="0"
                            step="0.001"
                            value={row.quantity}
                            onChange={(event) => updateIngredient(index, { quantity: event.target.value })}
                            className="h-10 rounded-xl border-slate-200 shadow-none"
                            placeholder="0"
                          />
                          {rowErrors.quantity ? <p className="mt-1 text-xs text-rose-600">{rowErrors.quantity}</p> : null}
                        </td>
                        <td className="px-3 py-3 align-top text-slate-700">{item?.unit ?? "-"}</td>
                        <td className="px-3 py-3 align-top text-slate-700">{formatCurrency(item?.purchasePrice ?? 0)}</td>
                        <td className="px-3 py-3 align-top font-semibold text-slate-900">{formatCurrency(rowCost)}</td>
                        <td className="px-3 py-3 align-top text-right">
                          <Button type="button" variant="ghost" size="icon" onClick={() => removeIngredient(index)} aria-label="Ukloni sastojak">
                            <Trash2 className="size-4 text-slate-400" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="grid gap-4 p-5 lg:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Ukupan trošak recepture</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{formatCurrency(totalCost)}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Trošak po porciji</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{formatCurrency(costPerPortion)}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Broj stavki normativa</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{state.ingredients.length}</p>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap">
          <Button onClick={submit} disabled={isPending} className="h-11 w-full rounded-xl bg-slate-950 px-5 text-white sm:w-auto">
            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {mode === "create" ? "Dodaj recepturu" : "Sačuvaj izmjene"}
          </Button>
          <Button nativeButton={false} render={<Link href={initial ? `/recipes/${initial.id}` : "/recipes"} />} variant="outline" className="h-11 w-full rounded-xl border-slate-200 bg-white px-4 shadow-none sm:w-auto">
            Otkaži
          </Button>
        </div>
      </div>

      <ToastViewport>
        {toasts.map((toast) => (
          <Toast key={toast.id} message={toast} onClose={() => setToasts((current) => current.filter((item) => item.id !== toast.id))} />
        ))}
      </ToastViewport>
    </>
  );
}

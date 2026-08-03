"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { upsertRecipe } from "@/lib/recipes-store";
import type { Dish, DishCategory, Ingredient, RecipePurpose } from "@/types/menu";

const categories: DishCategory[] = ["Predjelo", "Glavno jelo", "Prilog", "Zalogaji", "Desert"];

type RecipeFormState = {
  name: string;
  category: DishCategory | "";
  unit: string;
  yield: string;
  purpose: RecipePurpose;
  ingredients: Ingredient[];
};

type FieldErrors = Partial<Record<keyof RecipeFormState, string>>;

function createEmptyRecipe(form: RecipeFormState): Dish {
  const parsedYield = Number(form.yield);
  const ingredients = form.ingredients.map((ingredient) => ({ ...ingredient, cost: ingredient.quantity * ingredient.purchasePrice }));
  const foodCost = ingredients.reduce((sum, ingredient) => sum + ingredient.cost, 0);
  const costPerPortion = parsedYield > 0 ? foodCost / parsedYield : 0;

  return {
    id: `recipe-${Date.now()}`,
    name: form.name.trim(),
    category: (form.category || "Glavno jelo") as DishCategory,
    unit: form.unit.trim() || "porcija",
    yield: parsedYield || 1,
    imageTone: "bg-slate-100",
    emoji: "🍽️",
    ingredients,
    foodCost,
    costPerPortion,
    purpose: form.purpose,
    usage: [],
    versions: [
      {
        id: `version-${Date.now()}`,
        version: 1,
        date: new Date().toLocaleDateString("sr-Latn-RS"),
        author: "Vi",
        note: "Kreirana receptura.",
      },
    ],
  };
}

export function NewRecipeWorkspace({ existingRecipes }: { existingRecipes: Dish[] }) {
  const router = useRouter();
  const [form, setForm] = useState<RecipeFormState>({ name: "", category: "", unit: "porcija", yield: "", purpose: "Both", ingredients: [] });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const validation = useMemo(() => validate(form), [form]);
  const isFormValid = validation.isValid;
  const canSave = !isSaving && isFormValid;

  function updateField<K extends keyof RecipeFormState>(field: K, value: RecipeFormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function addIngredient() {
    setForm((current) => ({
      ...current,
      ingredients: [...current.ingredients, { name: "", quantity: 0, unit: "", purchasePrice: 0, cost: 0 }],
    }));
  }

  function updateIngredient(index: number, patch: Partial<Ingredient>) {
    setForm((current) => ({
      ...current,
      ingredients: current.ingredients.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch, cost: (patch.quantity ?? item.quantity) * (patch.purchasePrice ?? item.purchasePrice) } : item),
    }));
  }

  function removeIngredient(index: number) {
    setForm((current) => ({
      ...current,
      ingredients: current.ingredients.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(form);
    setErrors(nextErrors.errors);
    if (!nextErrors.isValid) return;

    setIsSaving(true);
    const recipe = createEmptyRecipe(form);
    upsertRecipe(recipe);
    window.dispatchEvent(new Event("recipes:updated"));
    setTimeout(() => {
      setIsSaving(false);
      router.push("/recipes");
    }, 200);
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit} noValidate>
      <header>
        <Button nativeButton={false} render={<Link href="/recipes" />} variant="ghost" className="-ml-2 mb-3 text-slate-500"><ArrowLeft className="size-4" /> Recepture</Button>
        <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Nova receptura</h1>
        <p className="mt-2 text-sm text-slate-500">Kreirajte recepturu bez obaveznih sastojaka i dopunite je kasnije.</p>
      </header>

      <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
        <CardContent className="grid gap-4 p-5 md:grid-cols-2">
          <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>Naziv recepture</span>
            <Input value={form.name} onChange={(event) => updateField("name", event.target.value)} className="h-11 rounded-xl border-slate-200 shadow-none" placeholder="npr. Tartar od lososa" />
            {errors.name ? <p className="text-sm font-normal text-rose-600">{errors.name}</p> : null}
          </label>
          <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>Kategorija</span>
            <select value={form.category} onChange={(event) => updateField("category", event.target.value as DishCategory)} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
              <option value="">Izaberi kategoriju</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            {errors.category ? <p className="text-sm font-normal text-rose-600">{errors.category}</p> : null}
          </label>
          <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>Jedinica</span>
            <Input value={form.unit} onChange={(event) => updateField("unit", event.target.value)} className="h-11 rounded-xl border-slate-200 shadow-none" placeholder="porcija" />
          </label>
          <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>Broj porcija</span>
            <Input type="number" min={1} value={form.yield} onChange={(event) => updateField("yield", event.target.value)} className="h-11 rounded-xl border-slate-200 shadow-none" placeholder="1" />
            {errors.yield ? <p className="text-sm font-normal text-rose-600">{errors.yield}</p> : null}
          </label>
          <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>Namena recepture</span>
            <select value={form.purpose} onChange={(event) => updateField("purpose", event.target.value as RecipePurpose)} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
              <option value="Meals">Meals</option>
              <option value="Catering">Catering</option>
              <option value="Both">Both</option>
            </select>
          </label>
        </CardContent>
      </Card>

      <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Sastojci</h2>
              <p className="mt-1 text-sm text-slate-500">Možete dodati sastojke nakon kreiranja recepture.</p>
            </div>
            <Button type="button" variant="outline" onClick={addIngredient} className="h-10 rounded-xl border-slate-200 bg-white shadow-none"><Plus className="size-4" /> Dodaj sastojak</Button>
          </div>
          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sastojak</TableHead>
                  <TableHead>Količina</TableHead>
                  <TableHead>Jedinica</TableHead>
                  <TableHead>Nabavna cijena</TableHead>
                  <TableHead className="text-right">Akcija</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {form.ingredients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-sm text-slate-500">Još nema sastojaka. Recepturu možete sačuvati i dodati sastojke kasnije.</TableCell>
                  </TableRow>
                ) : (
                  form.ingredients.map((ingredient, index) => (
                    <TableRow key={`${ingredient.name}-${index}`}>
                      <TableCell><Input value={ingredient.name} onChange={(event) => updateIngredient(index, { name: event.target.value })} placeholder="Naziv" className="h-10 rounded-xl border-slate-200 shadow-none" /></TableCell>
                      <TableCell><Input type="number" min={0} value={ingredient.quantity} onChange={(event) => updateIngredient(index, { quantity: Number(event.target.value) })} className="h-10 rounded-xl border-slate-200 shadow-none" /></TableCell>
                      <TableCell><Input value={ingredient.unit} onChange={(event) => updateIngredient(index, { unit: event.target.value })} placeholder="g" className="h-10 rounded-xl border-slate-200 shadow-none" /></TableCell>
                      <TableCell><Input type="number" min={0} value={ingredient.purchasePrice} onChange={(event) => updateIngredient(index, { purchasePrice: Number(event.target.value) })} className="h-10 rounded-xl border-slate-200 shadow-none" /></TableCell>
                      <TableCell className="text-right"><Button type="button" variant="ghost" size="icon" onClick={() => removeIngredient(index)} aria-label="Ukloni sastojak"><Trash2 className="size-4 text-slate-400" /></Button></TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {validation.messages.map((message) => <Badge key={message} variant="secondary" className="bg-amber-50 text-amber-700">{message}</Badge>)}
          </div>
          <div className="flex gap-2">
            <Button nativeButton={false} render={<Link href="/recipes" />} variant="outline" className="h-11 rounded-xl border-slate-200 bg-white px-4 shadow-none">Otkaži</Button>
            <Button type="submit" disabled={!canSave} className="h-11 rounded-xl bg-slate-950 px-5 text-white">
              {isSaving ? "Spremanje..." : <><Save className="size-4" /> Dodaj recepturu</>}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}

function validate(form: RecipeFormState) {
  const errors: FieldErrors = {};
  const messages: string[] = [];

  if (!form.name.trim()) {
    errors.name = "Naziv recepture je obavezan.";
    messages.push("Naziv recepture je obavezan.");
  }

  if (!form.category) {
    errors.category = "Kategorija je obavezna.";
    messages.push("Kategorija je obavezna.");
  }

  if (!form.yield || Number(form.yield) < 1) {
    errors.yield = "Broj porcija mora biti veći od 0.";
    messages.push("Broj porcija mora biti veći od 0.");
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    messages,
  };
}

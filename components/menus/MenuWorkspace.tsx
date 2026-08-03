"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import {
  ArrowLeft,
  CalendarDays,
  ChefHat,
  CircleDollarSign,
  Pencil,
  Plus,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  createMenuAction,
  deleteMenuAction,
  toggleMenuStatusAction,
  updateMenuAction,
} from "@/app/menus/actions";
import { MenuStatusBadge } from "./MenuStatusBadge";
import { menuStatusLabels, menuTypeLabels } from "./menu-labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/format-currency";
import { calculateMenuFinancials } from "@/lib/menu-calculations";
import type { MenuRecord, MenuRecipeInput, MenuRecipeOption, MenuStatus, MenuType } from "@/types/menu-admin";

const menuTypes: MenuType[] = ["Topli", "Hladni", "Hladno-topli", "Finger food", "Slavski", "Korporativni"];
const menuStatuses: MenuStatus[] = ["Aktivan", "Neaktivan"];

type Props = {
  title: string;
  subtitle: string;
  recipeOptions: MenuRecipeOption[];
  menu?: MenuRecord | null;
  initialEditMode?: boolean;
  backHref?: string;
};

type FormState = {
  name: string;
  type: MenuType;
  pricePerPerson: string;
  description: string;
  status: MenuStatus;
  recipes: MenuRecipeInput[];
};

function createEmptyRow(nextOrder: number, recipes: MenuRecipeInput[] = []): MenuRecipeInput {
  return {
    recipeId: "",
    servingsPerGuest: 1,
    displayOrder: nextOrder,
  };
}

function toFormState(menu?: MenuRecord | null): FormState {
  const sortedRecipes = menu ? [...menu.recipes].sort((left, right) => left.displayOrder - right.displayOrder) : [];
  return {
    name: menu?.name ?? "",
    type: menu?.type ?? "Topli",
    pricePerPerson: menu ? String(menu.pricePerPerson) : "",
    description: menu?.description ?? "",
    status: menu?.status ?? "Aktivan",
    recipes: sortedRecipes.length > 0 ? sortedRecipes.map((recipe) => ({
      recipeId: recipe.recipeId,
      servingsPerGuest: recipe.servingsPerGuest,
      displayOrder: recipe.displayOrder,
    })) : [createEmptyRow(1)],
  };
}

export function MenuWorkspace({ title, subtitle, recipeOptions, menu, initialEditMode = false, backHref = "/menus" }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => toFormState(menu));
  const initialGuestCount = menu ? (menu.defaultGuests > 0 ? menu.defaultGuests : menu.minimumGuests > 0 ? menu.minimumGuests : 50) : 50;
  const [guestCount, setGuestCount] = useState(initialGuestCount);
  const [isEditing, setIsEditing] = useState(!menu || initialEditMode);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const recipeLookup = useMemo(() => new Map(recipeOptions.map((recipe) => [recipe.id, recipe])), [recipeOptions]);

  const selectedRecipes = useMemo(() => {
    return form.recipes
      .filter((recipe) => recipe.recipeId)
      .map((recipe) => {
        const option = recipeLookup.get(recipe.recipeId);
        if (!option) return null;
        return {
          ...recipe,
          recipeName: option.name,
          recipeCode: option.code,
          costPerPortion: option.costPerPortion,
          foodCostPerGuest: option.costPerPortion * recipe.servingsPerGuest,
        };
      })
      .filter((recipe): recipe is NonNullable<typeof recipe> => Boolean(recipe))
      .sort((left, right) => left.displayOrder - right.displayOrder);
  }, [form.recipes, recipeLookup]);

  const calculations = useMemo(
    () => calculateMenuFinancials(selectedRecipes, Number(form.pricePerPerson || 0), guestCount),
    [guestCount, form.pricePerPerson, selectedRecipes],
  );

  const revenue = Number(form.pricePerPerson || 0) * guestCount;
  const grossMarginPercent = revenue ? (calculations.grossMargin / revenue) * 100 : 0;

  function updateRow(index: number, patch: Partial<MenuRecipeInput>) {
    setForm((current) => ({
      ...current,
      recipes: current.recipes.map((recipe, recipeIndex) => (recipeIndex === index ? { ...recipe, ...patch } : recipe)),
    }));
  }

  function addRecipeRow() {
    setForm((current) => {
      const nextOrder = current.recipes.length > 0 ? Math.max(...current.recipes.map((recipe) => recipe.displayOrder)) + 1 : 1;
      return {
        ...current,
        recipes: [...current.recipes, createEmptyRow(nextOrder, current.recipes)],
      };
    });
  }

  function removeRecipeRow(index: number) {
    setForm((current) => ({
      ...current,
      recipes: current.recipes.filter((_, recipeIndex) => recipeIndex !== index),
    }));
  }

  function uniqueRecipeOptions(currentRecipeId: string) {
    const usedRecipeIds = new Set(form.recipes.filter((recipe) => recipe.recipeId).map((recipe) => recipe.recipeId));
    return recipeOptions.filter((recipe) => recipe.id === currentRecipeId || !usedRecipeIds.has(recipe.id));
  }

  function validate() {
    if (!form.name.trim()) return "Naziv menija je obavezan.";
    if (!form.pricePerPerson || Number(form.pricePerPerson) < 0) return "Prodajna cijena ne smije biti negativna.";
    if (!form.recipes.length) return "Dodajte barem jednu recepturu.";
    if (form.recipes.some((recipe) => !recipe.recipeId)) return "Odaberite recepturu u svakom redu.";
    return null;
  }

  function saveMenu() {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      id: menu?.id,
      name: form.name.trim(),
      type: form.type,
      pricePerPerson: Number(form.pricePerPerson || 0),
      description: form.description.trim(),
      status: form.status,
      recipes: form.recipes.map((recipe) => ({
        recipeId: recipe.recipeId,
        servingsPerGuest: Number(recipe.servingsPerGuest || 0),
        displayOrder: Number(recipe.displayOrder || 0),
      })),
    };

    startTransition(async () => {
      const action = menu ? updateMenuAction : createMenuAction;
      const result = await action(payload);
      if (!result.ok) {
        setError(result.message);
        return;
      }

      setError(null);
      setIsEditing(false);
      router.refresh();
      if (!menu) {
        router.push(`/menus/${result.data.id}`);
      }
    });
  }

  function toggleStatus() {
    if (!menu) return;
    startTransition(async () => {
      const result = await toggleMenuStatusAction({
        id: menu.id,
        status: menu.status === "Aktivan" ? "Neaktivan" : "Aktivan",
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setError(null);
      router.refresh();
    });
  }

  function deleteMenu() {
    if (!menu) return;
    startTransition(async () => {
      const result = await deleteMenuAction({ id: menu.id });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.push("/menus");
      router.refresh();
    });
  }

  return (
    <div className="space-y-7">
      <header>
        <Button nativeButton={false} render={<Link href={backHref} />} variant="ghost" className="-ml-2 mb-4 text-slate-500">
          <ArrowLeft className="size-4" /> Meniji
        </Button>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{menu ? menu.name : title}</h1>
              {menu ? <MenuStatusBadge status={menu.status} /> : <Badge variant="secondary">Novi meni</Badge>}
            </div>
            <p className="mt-3 text-sm text-slate-500">{subtitle}</p>
            {menu ? <p className="mt-1 text-xs text-slate-400">{menu.code} · {menuTypeLabels[menu.type]} · {menu.recipeCount} receptura</p> : null}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {menu ? (
              <>
                <Button variant="outline" className="h-11 w-full rounded-xl border-slate-200 bg-white px-4 shadow-none sm:w-auto" onClick={() => setIsEditing((current) => !current)} disabled={isPending}>
                  <Pencil className="size-4" /> {isEditing ? "Pregled" : "Uredi"}
                </Button>
                <Button variant="outline" className="h-11 w-full rounded-xl border-slate-200 bg-white px-4 shadow-none sm:w-auto" onClick={toggleStatus} disabled={isPending}>
                  {menu.status === "Aktivan" ? "Deaktiviraj" : "Aktiviraj"}
                </Button>
                <Button variant="outline" className="h-11 w-full rounded-xl border-red-200 bg-white px-4 text-red-600 shadow-none hover:bg-red-50 sm:w-auto" onClick={deleteMenu} disabled={isPending}>
                  <Trash2 className="size-4" /> Obriši
                </Button>
              </>
            ) : null}
            <Button onClick={saveMenu} className="h-11 w-full rounded-xl bg-slate-950 px-5 text-white sm:w-auto" disabled={isPending || (Boolean(menu) && !isEditing)}>
              <Save className="size-4" /> {menu ? "Sačuvaj izmene" : "Sačuvaj meni"}
            </Button>
          </div>
        </div>
      </header>

      {error ? <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700"><ChefHat className="mt-0.5 size-4" /> {error}</div> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric label="Prodajna cijena" value={formatCurrency(Number(form.pricePerPerson || 0))} />
        <Metric label="Trošak hrane po gostu" value={formatCurrency(calculations.foodCostPerGuest)} />
        <Metric label="Ukupan trošak hrane" value={formatCurrency(calculations.totalFoodCost)} />
        <Metric label="Bruto marža" value={formatCurrency(calculations.grossMargin)} />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(350px,0.8fr)]">
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Osnovni podaci</h2>
                <p className="mt-1 text-xs text-slate-500">Naziv, vrsta, prodajna cijena i opis menija.</p>
              </div>
              {menu ? <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white shadow-none" onClick={() => setIsEditing((current) => !current)} disabled={isPending}>{isEditing ? "Pregled" : "Uredi"}</Button> : null}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Naziv menija">
                <Input value={form.name} disabled={!isEditing} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </Field>
              <Field label="Vrsta menija">
                <select value={form.type} disabled={!isEditing} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value as MenuType }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  {menuTypes.map((type) => <option key={type} value={type}>{menuTypeLabels[type]}</option>)}
                </select>
              </Field>
              <Field label="Prodajna cijena">
                <Input type="number" min="0" step="0.01" value={form.pricePerPerson} disabled={!isEditing} onChange={(event) => setForm((current) => ({ ...current, pricePerPerson: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </Field>
              <Field label="Status">
                <select value={form.status} disabled={!isEditing} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as MenuStatus }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  {menuStatuses.map((status) => <option key={status} value={status}>{menuStatusLabels[status]}</option>)}
                </select>
              </Field>
              <Field label="Opis" className="md:col-span-2">
                <Textarea value={form.description} disabled={!isEditing} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} rows={4} className="min-h-28 rounded-xl border-slate-200 bg-white" />
              </Field>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Recepture</h2>
                <p className="mt-1 text-xs text-slate-500">Dodajte neograničen broj receptura sa redoslijedom i porcijama po gostu.</p>
              </div>
              <Button variant="outline" className="h-10 w-full rounded-xl border-slate-200 bg-white shadow-none sm:w-auto" onClick={addRecipeRow} disabled={!isEditing || isPending}>
                <Plus className="size-4" /> Dodaj recepturu
              </Button>
            </div>
            <div className="space-y-3">
              {form.recipes.map((recipe, index) => (
                <div key={`${recipe.recipeId || "empty"}-${index}`} className="grid gap-3 rounded-2xl bg-slate-50 p-4 md:grid-cols-[minmax(0,1.4fr)_110px_110px_40px]">
                  <Field label="Receptura">
                    <select
                      value={recipe.recipeId}
                      disabled={!isEditing}
                      onChange={(event) => updateRow(index, { recipeId: event.target.value })}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    >
                      <option value="">Odaberite recepturu</option>
                      {uniqueRecipeOptions(recipe.recipeId).map((option) => (
                        <option key={option.id} value={option.id}>{option.code} · {option.name}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Porcije po gostu">
                    <Input type="number" min="0.001" step="0.001" value={recipe.servingsPerGuest} disabled={!isEditing} onChange={(event) => updateRow(index, { servingsPerGuest: Number(event.target.value) })} className="h-10 rounded-xl border-slate-200 bg-white" />
                  </Field>
                  <Field label="Redoslijed">
                    <Input type="number" min="1" step="1" value={recipe.displayOrder} disabled={!isEditing} onChange={(event) => updateRow(index, { displayOrder: Number(event.target.value) })} className="h-10 rounded-xl border-slate-200 bg-white" />
                  </Field>
                  <div className="flex items-end justify-end">
                    <Button variant="ghost" size="icon" onClick={() => removeRecipeRow(index)} disabled={!isEditing || form.recipes.length === 1} aria-label="Ukloni recepturu">
                      <Trash2 className="size-4 text-slate-400" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Finansijski pregled</h2>
              <p className="mt-1 text-xs text-slate-500">Vrijednosti se računaju automatski i ne mogu se uređivati ručno.</p>
            </div>
            <label className="w-full max-w-56 space-y-2 text-sm font-medium text-slate-700">
              <span>Broj gostiju</span>
              <Input type="number" min="1" value={guestCount} disabled={!isEditing && Boolean(menu)} onChange={(event) => setGuestCount(Math.max(1, Number(event.target.value)))} className="h-10 rounded-xl border-slate-200 bg-white" />
            </label>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Metric label="Trošak po gostu" value={formatCurrency(calculations.foodCostPerGuest)} />
            <Metric label="Food cost %" value={`${calculations.foodCostPercent.toFixed(1)}%`} />
            <Metric label="Bruto dobit" value={formatCurrency(calculations.grossMargin)} />
            <Metric label="Bruto marža %" value={`${grossMarginPercent.toFixed(1)}%`} />
          </div>
        </CardContent>
      </Card>

      {menu ? (
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><CalendarDays className="size-5" /></span>
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Pregled menija</h2>
                <p className="mt-1 text-xs text-slate-500">{menu.recipeCount} receptura · {menu.status === "Aktivan" ? "spreman za upotrebu" : "neaktivan"}</p>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {selectedRecipes.map((recipe) => (
                <div key={recipe.recipeId} className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 p-4">
                  <div>
                    <p className="font-semibold text-slate-900">{recipe.recipeCode} · {recipe.recipeName}</p>
                    <p className="mt-1 text-xs text-slate-500">{recipe.servingsPerGuest} porcije po gostu · redoslijed {recipe.displayOrder}</p>
                  </div>
                  <div className="text-right text-sm text-slate-600">
                    <p>{formatCurrency(recipe.foodCostPerGuest)} po gostu</p>
                    <p className="mt-1 text-xs text-slate-400">{formatCurrency(recipe.costPerPortion)} po porciji</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={`space-y-2 text-sm font-medium text-slate-700 ${className}`}><span>{label}</span>{children}</label>;
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-slate-50 p-4"><CircleDollarSign className="size-4 text-violet-600" /><p className="mt-3 text-xs text-slate-500">{label}</p><p className="mt-1 text-xl font-semibold tracking-[-0.02em] text-slate-950">{value}</p></div>;
}

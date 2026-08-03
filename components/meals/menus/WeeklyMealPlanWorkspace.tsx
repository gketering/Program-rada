"use client";

import { useEffect, useMemo, useState } from "react";
import { Archive, CalendarDays, Copy, Plus, Save, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getRecipesForScope } from "@/lib/recipe-purpose";
import type { Dish } from "@/types/menu";

const STORAGE_KEY = "gataric-weekly-meal-plans";
const weekdayLabels = [
  { key: "mon", label: "Ponedeljak" },
  { key: "tue", label: "Utorak" },
  { key: "wed", label: "Sreda" },
  { key: "thu", label: "Četvrtak" },
  { key: "fri", label: "Petak" },
  { key: "sat", label: "Subota" },
] as const;

const hotSlots = [
  { key: "hot1", label: "Meal 1" },
  { key: "hot2", label: "Meal 2" },
  { key: "hot3", label: "Meal 3" },
  { key: "hot4", label: "Meal 4" },
] as const;

const drySlots = [
  { key: "dry1", label: "Dry Meal 1" },
  { key: "dry2", label: "Dry Meal 2" },
  { key: "dry3", label: "Dry Meal 3" },
  { key: "dry4", label: "Dry Meal 4" },
  { key: "dry5", label: "Dry Meal 5" },
] as const;

type DayKey = (typeof weekdayLabels)[number]["key"];
type PlanStatus = "Draft" | "Active" | "Archived";
type HotSlotKey = (typeof hotSlots)[number]["key"];
type DrySlotKey = (typeof drySlots)[number]["key"];
type DayPlan = {
  hot: Record<HotSlotKey, string>;
  dry: Record<DrySlotKey, string>;
};

type WeeklyMealPlan = {
  id: string;
  name: string;
  weekLabel: string;
  status: PlanStatus;
  createdAt: string;
  updatedAt: string;
  days: Record<DayKey, DayPlan>;
};

function createEmptyPlan(id: string): WeeklyMealPlan {
  const buildDayPlan = (): DayPlan => ({
    hot: Object.fromEntries(hotSlots.map((slot) => [slot.key, ""])) as Record<HotSlotKey, string>,
    dry: Object.fromEntries(drySlots.map((slot) => [slot.key, ""])) as Record<DrySlotKey, string>,
  });

  return {
    id,
    name: "Novi nedeljni plan",
    weekLabel: "Nedelja 31",
    status: "Draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    days: Object.fromEntries(weekdayLabels.map(({ key }) => [key, buildDayPlan()])) as Record<DayKey, DayPlan>,
  };
}

export function WeeklyMealPlanWorkspace({ recipes }: { recipes: Dish[] }) {
  const [plans, setPlans] = useState<WeeklyMealPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as WeeklyMealPlan[];
        if (parsed.length) {
          queueMicrotask(() => {
            setPlans(parsed);
            setSelectedPlanId(parsed[0].id);
          });
        } else {
          const initial = createEmptyPlan(`plan-${Date.now()}`);
          queueMicrotask(() => {
            setPlans([initial]);
            setSelectedPlanId(initial.id);
          });
        }
      } else {
        const initial = createEmptyPlan(`plan-${Date.now()}`);
        queueMicrotask(() => {
          setPlans([initial]);
          setSelectedPlanId(initial.id);
        });
      }
    } catch {
      const initial = createEmptyPlan(`plan-${Date.now()}`);
      queueMicrotask(() => {
        setPlans([initial]);
        setSelectedPlanId(initial.id);
      });
    } finally {
      queueMicrotask(() => setIsLoaded(true));
    }
  }, []);

  const activePlan = useMemo(() => plans.find((plan) => plan.id === selectedPlanId) ?? plans[0], [plans, selectedPlanId]);

  const availableRecipes = useMemo(() => getRecipesForScope(recipes.filter((recipe) => recipe.category !== "Desert"), "Meals"), [recipes]);

  const savePlans = (nextPlans: WeeklyMealPlan[]) => {
    setPlans(nextPlans);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPlans));
    }
  };

  const updateActivePlan = (updater: (plan: WeeklyMealPlan) => WeeklyMealPlan) => {
    if (!activePlan) return;
    const nextPlans = plans.map((plan) => (plan.id === activePlan.id ? updater(plan) : plan));
    savePlans(nextPlans);
  };

  const createNewPlan = () => {
    const nextPlan = createEmptyPlan(`plan-${Date.now()}`);
    const nextPlans = [nextPlan, ...plans];
    savePlans(nextPlans);
    setSelectedPlanId(nextPlan.id);
  };

  const duplicatePlan = () => {
    if (!activePlan) return;
    const duplicated = {
      ...activePlan,
      id: `plan-${Date.now()}`,
      name: `${activePlan.name} (kopija)`,
      status: "Draft" as PlanStatus,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const nextPlans = [duplicated, ...plans];
    savePlans(nextPlans);
    setSelectedPlanId(duplicated.id);
  };

  const archivePlan = () => {
    if (!activePlan) return;
    updateActivePlan((plan) => ({ ...plan, status: "Archived", updatedAt: new Date().toISOString() }));
  };

  const updateSelection = (dayKey: DayKey, section: "hot" | "dry", slotKey: string, value: string) => {
    updateActivePlan((plan) => ({
      ...plan,
      updatedAt: new Date().toISOString(),
      days: {
        ...plan.days,
        [dayKey]: {
          ...plan.days[dayKey],
          [section]: {
            ...plan.days[dayKey][section],
            [slotKey]: value,
          },
        },
      },
    }));
  };

  const updatePlanField = (field: "name" | "weekLabel" | "status", value: string) => {
    updateActivePlan((plan) => ({ ...plan, [field]: value, updatedAt: new Date().toISOString() }));
  };

  const persistCurrentPlan = () => {
    if (!activePlan) return;
    const nextPlans = plans.map((plan) => (plan.id === activePlan.id ? { ...plan, updatedAt: new Date().toISOString() } : plan));
    savePlans(nextPlans);
  };

  if (!isLoaded || !activePlan) {
    return <div className="rounded-[24px] bg-white p-10 text-sm text-slate-500 ring-1 ring-slate-200">Učitavanje plana...</div>;
  }

  const completedDays = weekdayLabels.filter(({ key }) => {
    const day = activePlan.days[key];
    return hotSlots.every((slot) => day.hot[slot.key]) && drySlots.every((slot) => day.dry[slot.key]);
  }).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Jelovnici</h1>
          <p className="mt-2 text-sm text-slate-500">Brzo planiranje nedeljnih ponuda uz postojeće recepture i pregled po danima.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={createNewPlan} variant="outline" className="h-10 rounded-xl border-slate-200 shadow-none"><Plus className="size-4" /> Novi plan</Button>
          <Button onClick={duplicatePlan} variant="outline" className="h-10 rounded-xl border-slate-200 shadow-none"><Copy className="size-4" /> Duplikuj</Button>
          <Button onClick={archivePlan} variant="outline" className="h-10 rounded-xl border-slate-200 shadow-none"><Archive className="size-4" /> Arhiviraj</Button>
          <Button onClick={persistCurrentPlan} className="h-10 rounded-xl bg-slate-950 px-5 text-white"><Save className="size-4" /> Sačuvaj</Button>
        </div>
      </header>

      <div className="space-y-4">
        <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
          <CardContent className="flex flex-col gap-4 p-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="grid gap-3 md:grid-cols-3 xl:flex-1">
              <div>
                <label className="text-sm font-medium text-slate-600">Naziv plana</label>
                <Input value={activePlan.name} onChange={(event) => updatePlanField("name", event.target.value)} className="mt-2 h-10 rounded-xl border-slate-200 shadow-none" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600">Nedelja</label>
                <Input value={activePlan.weekLabel} onChange={(event) => updatePlanField("weekLabel", event.target.value)} className="mt-2 h-10 rounded-xl border-slate-200 shadow-none" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600">Status</label>
                <select value={activePlan.status} onChange={(event) => updatePlanField("status", event.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700">
                  <option value="Draft">Draft</option>
                  <option value="Active">Active</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-600">{completedDays}/6 dana</div>
              <div className="rounded-full bg-violet-50 px-3 py-1.5 text-sm font-medium text-violet-700">Dashboard pregled</div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-2">
          {plans.map((plan) => (
            <button key={plan.id} type="button" onClick={() => setSelectedPlanId(plan.id)} className={`rounded-full border px-3 py-2 text-sm font-medium transition ${selectedPlanId === plan.id ? "border-violet-200 bg-violet-50 text-violet-700" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"}`}>
              {plan.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 2xl:grid-cols-3">
          {weekdayLabels.map(({ key, label }) => {
            const day = activePlan.days[key];
            return (
              <Card key={key} className="flex h-full flex-col rounded-[22px] border-slate-200 py-0 shadow-none">
                <CardContent className="flex h-full flex-col p-3">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-950">{label}</h2>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-slate-600">{hotSlots.every((slot) => day.hot[slot.key]) && drySlots.every((slot) => day.dry[slot.key]) ? "Spremno" : "U izradi"}</span>
                  </div>

                  <div className="space-y-2">
                    <div className="rounded-2xl bg-violet-50/70 p-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-700">Topli obroci</p>
                      <div className="mt-2 space-y-2">
                        {hotSlots.map((slot) => (
                          <div key={slot.key}>
                            <label className="text-[11px] text-slate-500">{slot.label}</label>
                            <select value={day.hot[slot.key]} onChange={(event) => updateSelection(key, "hot", slot.key, event.target.value)} className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700">
                              <option value="">Izaberi recepturu...</option>
                              {availableRecipes.map((recipe) => <option key={recipe.id} value={recipe.id}>{recipe.name}</option>)}
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-amber-50/70 p-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700">Suvi obroci</p>
                      <div className="mt-2 space-y-2">
                        {drySlots.map((slot) => (
                          <div key={slot.key}>
                            <label className="text-[11px] text-slate-500">{slot.label}</label>
                            <select value={day.dry[slot.key]} onChange={(event) => updateSelection(key, "dry", slot.key, event.target.value)} className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700">
                              <option value="">Izaberi recepturu...</option>
                              {availableRecipes.map((recipe) => <option key={recipe.id} value={recipe.id}>{recipe.name}</option>)}
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="flex items-center gap-2 rounded-[20px] bg-white p-3 text-sm text-slate-500 ring-1 ring-slate-200">
          <Sparkles className="size-4 text-violet-600" />
          Kompletan nedeljni asortiman je sada vidljiv kao pregledna tabla sa šest dana i svim slotovima za obroke.
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createEvent } from "@/lib/events-store";
import { BasicStep } from "./BasicStep";
import { DrinksStep } from "./DrinksStep";
import { FoodStep } from "./FoodStep";
import { LogisticsStep } from "./LogisticsStep";
import { ReviewStep } from "./ReviewStep";
import { StatusStep } from "./StatusStep";
import { WizardProgress } from "./WizardProgress";
import { initialDraft, type WizardDraft } from "./types";
import type { EventFormData } from "@/types/event";

const stepLabels = [
  "Osnovno", "Hrana", "Piće", "Logistika", "Status", "Pregled",
];

export function EventWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<WizardDraft>(initialDraft);
  const [error, setError] = useState("");

  const set = <K extends keyof WizardDraft>(key: K, value: WizardDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  function next() {
    if (step === 0 && (!draft.name.trim() || !draft.date)) {
      setError("Naziv i datum događaja su obavezni.");
      return;
    }
    setError("");
    setStep((current) => Math.min(current + 1, stepLabels.length - 1));
  }

  function save() {
    const {
      specialRequests, desserts, alcohol, softDrinks, iceAndWater, logistics,
      ...eventData
    } = draft;
    const data: EventFormData = {
      ...eventData,
      menu: [eventData.menu, specialRequests, desserts].filter(Boolean).join("\n\n"),
      drinks: [alcohol, softDrinks, iceAndWater].filter(Boolean).join("\n\n"),
      equipment: [eventData.equipment, logistics].filter(Boolean).join("\n\n"),
    };
    const event = createEvent(data);
    router.push(`/events/${event.id}`);
  }

  const content = [
    <BasicStep key="basic" draft={draft} set={set} />,
    <FoodStep key="food" draft={draft} set={set} />,
    <DrinksStep key="drinks" draft={draft} set={set} />,
    <LogisticsStep key="logistics" draft={draft} set={set} />,
    <StatusStep key="status" draft={draft} set={set} />,
    <ReviewStep key="review" draft={draft} />,
  ][step];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex items-start justify-between gap-5">
        <div>
          <Button nativeButton={false} render={<Link href="/events" />} variant="ghost" className="-ml-2 mb-3 text-slate-500"><ArrowLeft className="size-4" /> Događaji</Button>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Novi događaj</h1>
          <p className="mt-2 text-sm text-slate-500">Kreiraj operativni prostor u nekoliko jasnih koraka.</p>
        </div>
        <span className="hidden rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 sm:block">Nacrt</span>
      </header>

      <WizardProgress steps={stepLabels} current={step} />
      {error && <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-100">{error}</div>}
      {content}

      <footer className="flex items-center justify-between rounded-[20px] bg-white p-4 ring-1 ring-slate-200">
        <Button variant="ghost" disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))} className="h-11 rounded-xl px-4">
          <ArrowLeft className="size-4" /> Nazad
        </Button>
        {step < stepLabels.length - 1 ? (
          <Button onClick={next} className="h-11 rounded-xl bg-slate-950 px-5 text-white hover:bg-slate-800">
            Dalje <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button onClick={save} className="h-11 rounded-xl bg-slate-950 px-5 text-white hover:bg-slate-800">
            <Check className="size-4" /> Sačuvaj događaj
          </Button>
        )}
      </footer>
    </div>
  );
}

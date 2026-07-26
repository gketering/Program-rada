"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft, BookOpen, CalendarDays, Check, ChefHat, Clock3,
  FileText, Layers3,
} from "lucide-react";
import { PriorityBadge, productionStatusLabels, StatusBadge } from "./ProductionCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ProductionStatus, ProductionTask } from "@/types/production";

const statuses: ProductionStatus[] = ["Not Started", "In Progress", "Completed"];

export function ProductionTaskWorkspace({ task }: { task: ProductionTask }) {
  const [status, setStatus] = useState<ProductionStatus>(task.status);
  const [checklist, setChecklist] = useState(task.checklist);

  function toggle(id: string) {
    setChecklist((current) => current.map((item) => item.id === id ? { ...item, completed: !item.completed } : item));
  }

  return (
    <div className="space-y-6">
      <header>
        <Button nativeButton={false} render={<Link href="/production" />} variant="ghost" className="-ml-2 mb-4 text-slate-500"><ArrowLeft className="size-4" /> Proizvodnja</Button>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-5">
            <span className={`flex size-16 shrink-0 items-center justify-center rounded-[20px] text-4xl ${task.tone}`}>{task.emoji}</span>
            <div><div className="flex flex-wrap items-center gap-2"><PriorityBadge priority={task.priority} /><StatusBadge status={status} /></div><h1 className="mt-3 text-4xl font-semibold tracking-[-0.045em] text-slate-950">{task.dishName}</h1><p className="mt-2 text-xl font-semibold text-slate-500">{task.totalQuantity}</p></div>
          </div>
          <Button nativeButton={false} render={<Link href={`/menus/${task.recipeId}`} />} variant="outline" className="h-11 rounded-xl border-slate-200 px-5 shadow-none"><BookOpen className="size-4" /> Otvori recept</Button>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-3">
        <Info title="Ukupna količina" icon={Layers3}><Value>{task.totalQuantity}</Value><Muted>Planirana proizvodnja</Muted></Info>
        <Info title="Procjena pripreme" icon={Clock3}><Value>{task.estimatedPrepTime}</Value><Muted>Privremena procena</Muted></Info>
        <Info title="Povezani eventi" icon={CalendarDays}><Value>{task.relatedEvents.length}</Value><Muted>{task.relatedEvents.join(" · ")}</Muted></Info>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.75fr)]">
        <div className="space-y-5">
          <Section title="Događaji koji koriste ovo jelo" icon={CalendarDays}>
            <div className="grid gap-3 sm:grid-cols-2">{task.relatedEvents.map((event) => <div key={event} className="rounded-2xl bg-slate-50 p-4"><p className="font-semibold text-slate-900">{event}</p><p className="mt-1 text-xs text-slate-500">Količina se potvrđuje prema finalnom broju gostiju</p></div>)}</div>
          </Section>
          <Section title="Napomene za pripremu" icon={FileText}>
            <p className="text-sm leading-7 text-slate-600">{task.preparationNotes}</p>
          </Section>
          <Section title="Proizvodna checklista" icon={Check}>
            <div className="space-y-1">{checklist.map((item) => <button key={item.id} type="button" onClick={() => toggle(item.id)} className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left hover:bg-slate-50"><span className={`flex size-5 items-center justify-center rounded border ${item.completed ? "border-slate-950 bg-slate-950 text-white" : "border-slate-300 bg-white"}`}>{item.completed && <Check className="size-3.5" />}</span><span className={`text-sm ${item.completed ? "text-slate-400 line-through" : "text-slate-700"}`}>{item.label}</span></button>)}</div>
          </Section>
        </div>

        <Section title="Status proizvodnje" icon={ChefHat}>
          <div className="space-y-2">{statuses.map((item) => <button key={item} type="button" onClick={() => setStatus(item)} className={`flex w-full items-center justify-between rounded-2xl px-4 py-4 text-sm font-medium ring-1 ${status === item ? "bg-slate-950 text-white ring-slate-950" : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"}`}><span>{productionStatusLabels[item]}</span>{status === item && <Check className="size-4" />}</button>)}</div>
          <Badge variant="outline" className="mt-5 text-slate-500">UI stanje · promjene se ne čuvaju</Badge>
        </Section>
      </div>
    </div>
  );
}

function Info({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Icon className="size-5" /></span><p className="text-sm font-medium text-slate-500">{title}</p></div><div className="space-y-2">{children}</div></CardContent></Card>;
}
function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><Icon className="size-5" /></span><h2 className="font-semibold text-slate-950">{title}</h2></div>{children}</CardContent></Card>;
}
function Value({ children }: { children: React.ReactNode }) { return <p className="text-3xl font-semibold tracking-[-0.04em] text-slate-950">{children}</p>; }
function Muted({ children }: { children: React.ReactNode }) { return <p className="text-sm text-slate-500">{children}</p>; }

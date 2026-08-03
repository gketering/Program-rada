import Link from "next/link";
import { ArrowLeft, CalendarDays, Clock3 } from "lucide-react";
import { StatusBadge } from "./ProductionCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { TimelineEntry } from "@/types/production";

export function DailyTimeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <header className="flex items-end justify-between gap-5">
        <div>
          <Button nativeButton={false} render={<Link href="/production" />} variant="ghost" className="-ml-2 mb-3 text-slate-500"><ArrowLeft className="size-4" /> Proizvodnja</Button>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Dnevni raspored</h1>
          <p className="mt-2 text-sm text-slate-500">Pregled generisanih planova proizvodnje po datumu događaja.</p>
        </div>
      </header>

      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-6 sm:p-8">
          {entries.length === 0 ? <p className="text-sm text-slate-500">Nema planova proizvodnje za prikaz.</p> : entries.map((entry, index) => (
            <div key={entry.id} className="relative grid gap-4 pb-6 last:pb-0 sm:grid-cols-[110px_28px_1fr]">
              <p className="pt-5 text-lg font-semibold tracking-[-0.02em] text-slate-950">{entry.time}</p>
              <div className="relative hidden sm:block">
                {index < entries.length - 1 && <span className="absolute left-1/2 top-8 h-[calc(100%+8px)] w-px -translate-x-1/2 bg-slate-200" />}
                <span className="absolute left-1/2 top-6 flex size-5 -translate-x-1/2 items-center justify-center rounded-full bg-slate-200 ring-4 ring-white" />
              </div>
              <Link href={`/production/${entry.taskId}`} className="group">
                <div className="flex items-center gap-4 rounded-[18px] bg-slate-50 p-5 ring-1 ring-slate-200 transition group-hover:bg-white group-hover:ring-slate-300">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 ring-1 ring-slate-200"><Clock3 className="size-5" /></span>
                  <div className="min-w-0 flex-1"><h2 className="font-semibold text-slate-950">{entry.title}</h2><p className="mt-1 text-sm text-slate-500">{entry.description}</p></div>
                  <StatusBadge status={entry.status} />
                </div>
              </Link>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

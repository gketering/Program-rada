import Link from "next/link";
import { ArrowLeft, CalendarDays, Check, Clock3 } from "lucide-react";
import { StatusBadge } from "./ProductionCard";
import { PrintAction } from "@/components/print/PrintSystem";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { TimelineEntry } from "@/types/production";

export function DailyTimeline({ entries }: { entries: TimelineEntry[] }) {
  const printDocument = {
    title: "Dnevni plan proizvodnje",
    date: "Petak, 24. jul 2026",
    subtitle: "Redosled proizvodnje i kontrolna lista kuhinjske smene.",
    sections: [
      {
        title: "Raspored proizvodnje",
        items: entries.map((entry) => ({
          id: entry.id,
          prefix: entry.time,
          label: entry.title,
          detail: entry.description,
          checked: entry.status === "Completed",
        })),
      },
    ],
    notesTitle: "Napomene smjene",
    notesLines: 6,
  };

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <header className="flex items-end justify-between gap-5">
        <div>
          <Button nativeButton={false} render={<Link href="/production" />} variant="ghost" className="-ml-2 mb-3 text-slate-500"><ArrowLeft className="size-4" /> Proizvodnja</Button>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Dnevni raspored</h1>
          <p className="mt-2 text-sm text-slate-500">Redoslijed proizvodnje i kritične tačke današnje smjene.</p>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm text-slate-600 ring-1 ring-slate-200"><CalendarDays className="size-4" />Petak, 24. jul 2026</div>
          <PrintAction document={printDocument} label="Štampaj" className="h-11 rounded-xl bg-white" />
        </div>
      </header>

      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-6 sm:p-8">
          {entries.map((entry, index) => (
            <div key={entry.id} className="relative grid gap-4 pb-6 last:pb-0 sm:grid-cols-[80px_28px_1fr]">
              <p className="pt-5 text-lg font-semibold tracking-[-0.02em] text-slate-950">{entry.time}</p>
              <div className="relative hidden sm:block">
                {index < entries.length - 1 && <span className="absolute left-1/2 top-8 h-[calc(100%+8px)] w-px -translate-x-1/2 bg-slate-200" />}
                <span className={`absolute left-1/2 top-6 flex size-5 -translate-x-1/2 items-center justify-center rounded-full ring-4 ring-white ${entry.status === "Completed" ? "bg-green-500 text-white" : entry.status === "In Progress" ? "bg-blue-500 text-white" : "bg-slate-200 text-slate-500"}`}>{entry.status === "Completed" && <Check className="size-3" />}</span>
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

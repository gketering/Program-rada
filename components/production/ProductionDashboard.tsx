import Link from "next/link";
import { CalendarClock, ChefHat } from "lucide-react";
import { ProductionCard } from "./ProductionCard";
import { Button } from "@/components/ui/button";
import type { ProductionPeriod, ProductionTask } from "@/types/production";

const sections: Array<{ period: ProductionPeriod; title: string; subtitle: string }> = [
  { period: "Today", title: "Današnja proizvodnja", subtitle: "Prioriteti i zadaci koji moraju biti završeni danas." },
  { period: "Tomorrow", title: "Sutra", subtitle: "Priprema proizvodnje za naredni radni dan." },
  { period: "Upcoming", title: "Predstojeće", subtitle: "Zadaci koji dolaze nakon sutrašnje smene." },
];

export function ProductionDashboard({ tasks }: { tasks: ProductionTask[] }) {
  return (
    <div className="space-y-9">
      <header className="flex items-end justify-between gap-5">
        <div><h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Kuhinjska proizvodnja</h1><p className="mt-2 text-sm text-slate-500">Plan rada kuhinje organizovan prema rokovima, jelima i događajima.</p></div>
        <Button nativeButton={false} render={<Link href="/production/timeline" />} className="h-11 rounded-xl bg-slate-950 px-5 text-white"><CalendarClock className="size-4" /> Dnevni raspored</Button>
      </header>
      {sections.map((section) => {
        const items = tasks.filter((task) => task.period === section.period);
        return (
          <section key={section.period}>
            <div className="mb-4 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><ChefHat className="size-5" /></span><div><h2 className="text-lg font-semibold text-slate-950">{section.title}</h2><p className="mt-0.5 text-xs text-slate-500">{section.subtitle}</p></div><span className="ml-auto rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-500 ring-1 ring-slate-200">{items.length} zadatka</span></div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{items.map((task) => <ProductionCard key={task.id} task={task} />)}</div>
          </section>
        );
      })}
    </div>
  );
}

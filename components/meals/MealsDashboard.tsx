import Link from "next/link";
import {
  ArrowRight, Building2, CheckCircle2, Clock3, HandPlatter,
  Route, Utensils,
} from "lucide-react";
import { mealDashboardLinks } from "@/data/workspaces";
import { Card, CardContent } from "@/components/ui/card";

const summaries = [
  { label: "Obroci danas", value: "1.240", detail: "Potvrđene dnevne narudžbe", icon: HandPlatter, tone: "bg-green-100 text-green-700" },
  { label: "Aktivne firme", value: "26", detail: "Na 34 lokacije isporuke", icon: Building2, tone: "bg-blue-100 text-blue-700" },
  { label: "Rute dostave", value: "12", detail: "Prva isporuka u 09:30", icon: Route, tone: "bg-violet-100 text-violet-700" },
  { label: "Spremnost proizvodnje", value: "68%", detail: "Plan pripreme za danas", icon: CheckCircle2, tone: "bg-orange-100 text-orange-700" },
];

export function MealsDashboard() {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-700">Poslovna jedinica Obroci</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.045em] text-slate-950">Kontrolna tabla obroka</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Dnevni operativni pregled narudžbi, proizvodnje i isporuke poslovnih obroka.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaries.map(({ label, value, detail, icon: Icon, tone }) => (
          <Card key={label} className="rounded-[20px] py-0 shadow-none ring-slate-200">
            <CardContent className="p-6">
              <span className={`flex size-11 items-center justify-center rounded-2xl ${tone}`}><Icon className="size-5" /></span>
              <p className="mt-6 text-sm font-medium text-slate-500">{label}</p>
              <p className="mt-2 text-4xl font-semibold tracking-[-0.045em] text-slate-950">{value}</p>
              <p className="mt-2 text-xs text-slate-400">{detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between"><div><h2 className="text-xl font-semibold text-slate-950">Operativni moduli</h2><p className="mt-1 text-sm text-slate-500">Svaki modul pripada samo poslovnoj jedinici Obroci.</p></div><Utensils className="size-5 text-slate-400" /></div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {mealDashboardLinks.map(({ label, href, icon: Icon, detail }) => (
            <Link key={href} href={href} className="group">
              <Card className="h-full rounded-[20px] py-0 shadow-none ring-slate-200 transition group-hover:-translate-y-0.5 group-hover:ring-slate-300">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between"><span className="flex size-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700"><Icon className="size-5" /></span><ArrowRight className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5" /></div>
                  <h3 className="mt-5 font-semibold text-slate-950">{label}</h3>
                  <p className="mt-2 text-sm text-slate-500">{detail}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-3 rounded-2xl bg-white p-5 text-sm text-slate-500 ring-1 ring-slate-200"><Clock3 className="size-4 text-green-600" /> Poslovni podaci jedinice Obroci ostaju odvojeni od Catering događaja.</div>
    </div>
  );
}

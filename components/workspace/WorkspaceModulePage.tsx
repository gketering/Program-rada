import Link from "next/link";
import {
  ArrowRight, CheckCircle2, Clock3, Construction, type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export type WorkspaceModule = {
  title: string;
  description: string;
  unit: "Obroci" | "Zajednički modul";
  icon: LucideIcon;
  tone: string;
  capabilities: string[];
  relatedLinks?: Array<{ label: string; href: string }>;
};

export function WorkspaceModulePage({ module }: { module: WorkspaceModule }) {
  const Icon = module.icon;
  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">{module.unit}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.045em] text-slate-950">{module.title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{module.description}</p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-slate-500 ring-1 ring-slate-200"><Construction className="size-4" /> Prostor je pripremljen</span>
      </header>

      <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
        <CardContent className="grid gap-8 p-7 lg:grid-cols-[220px_1fr] lg:p-9">
          <div className={`flex min-h-48 items-center justify-center rounded-[20px] ${module.tone}`}><Icon className="size-16" strokeWidth={1.4} /></div>
          <div>
            <h2 className="text-xl font-semibold text-slate-950">Pripremljen operativni prostor</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Ruta, navigacija i modularna granica su postavljene. Poslovna logika i podaci biće dodati bez uticaja na druge poslovne jedinice.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {module.capabilities.map((capability) => (
                <div key={capability} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 text-sm font-medium text-slate-700"><CheckCircle2 className="size-4 text-green-600" />{capability}</div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {module.relatedLinks?.length ? (
        <section>
          <h2 className="mb-4 text-lg font-semibold text-slate-950">Povezani prostori</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {module.relatedLinks.map((link) => (
              <Link key={link.href} href={link.href} className="group flex items-center justify-between rounded-2xl bg-white p-5 text-sm font-semibold text-slate-800 ring-1 ring-slate-200 transition hover:ring-slate-300">
                {link.label}<ArrowRight className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl bg-white p-5 text-sm text-slate-500 ring-1 ring-slate-200"><Clock3 className="size-4" /> Modul je spreman za sledeću fazu implementacije.</div>
      )}
    </div>
  );
}

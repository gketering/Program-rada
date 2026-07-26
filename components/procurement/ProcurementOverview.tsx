import Link from "next/link";
import { ArrowRight, ListChecks, ShoppingBasket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ProcurementCategorySummary, ShoppingItem } from "@/types/procurement";

export function ProcurementOverview({
  categories,
  items,
}: {
  categories: ProcurementCategorySummary[];
  items: ShoppingItem[];
}) {
  return (
    <div className="space-y-8">
      <header className="flex items-end justify-between gap-5">
        <div><h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Pregled nabavke</h1><p className="mt-2 text-sm text-slate-500">Pregled nabavke organizovan po kategorijama i statusu kupovine.</p></div>
        <Button nativeButton={false} render={<Link href="/procurement/list" />} className="h-11 rounded-xl bg-slate-950 px-5 text-white"><ListChecks className="size-4" /> Otvori listu</Button>
      </header>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => {
          const count = items.filter((item) => item.category === category.category).length;
          return (
            <Link key={category.category} href={`/procurement/list?category=${encodeURIComponent(category.category)}`} className="group">
              <Card className="min-h-[240px] rounded-[20px] py-0 shadow-none ring-slate-200 transition duration-200 group-hover:-translate-y-0.5 group-hover:ring-slate-300">
                <CardContent className="flex h-full flex-col p-6">
                  <div className="flex items-start justify-between"><span className={`flex size-14 items-center justify-center rounded-2xl text-3xl ${category.tone}`}>{category.emoji}</span><ArrowRight className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5" /></div>
                  <h2 className="mt-6 text-xl font-semibold text-slate-950">{category.label}</h2>
                  <div className="mt-5 grid grid-cols-2 gap-3 text-sm"><div><p className="text-xs text-slate-500">Stavke</p><p className="mt-1 font-semibold text-slate-950">{count}</p></div><div><p className="text-xs text-slate-500">Procjena</p><p className="mt-1 font-semibold text-slate-950">{category.estimatedValue}</p></div></div>
                  <div className="mt-auto pt-6"><div className="mb-2 flex justify-between text-xs text-slate-500"><span>Napredak kupovine</span><strong>{category.progress}%</strong></div><div className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-slate-950" style={{ width: `${category.progress}%` }} /></div></div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
        <CardContent className="flex items-center gap-4 p-6"><span className="flex size-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700"><ShoppingBasket className="size-5" /></span><div><p className="font-semibold text-slate-950">{items.filter((item) => item.status !== "Purchased").length} stavki još zahtijeva akciju</p><p className="mt-1 text-sm text-slate-500">Procjene vrijednosti i napretka su privremeni podaci.</p></div></CardContent>
      </Card>
    </div>
  );
}

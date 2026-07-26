import Link from "next/link";
import {
  AlertTriangle, ArrowRight, Boxes, CalendarCheck, CheckCircle2,
  PackageOpen,
} from "lucide-react";
import { InventoryHeader } from "./InventoryHeader";
import { inventoryCategoryLabels } from "./labels";
import { Card, CardContent } from "@/components/ui/card";
import type { InventoryCategory, InventoryItem } from "@/types/inventory";

const categories = Object.keys(inventoryCategoryLabels) as InventoryCategory[];
const categoryTones: Record<InventoryCategory, string> = {
  KitchenEquipment: "bg-violet-100 text-violet-700",
  ServingInventory: "bg-blue-100 text-blue-700",
  TransportEquipment: "bg-orange-100 text-orange-700",
  TablesAndDecor: "bg-rose-100 text-rose-700",
  Consumables: "bg-green-100 text-green-700",
  Packaging: "bg-amber-100 text-amber-700",
  BarEquipment: "bg-cyan-100 text-cyan-700",
};

export function InventoryOverview({ items }: { items: InventoryItem[] }) {
  const totals = items.reduce(
    (result, item) => ({
      total: result.total + item.totalQuantity,
      available: result.available + item.availableQuantity,
      reserved: result.reserved + item.reservedQuantity,
      unavailable: result.unavailable + item.damagedQuantity + item.missingQuantity,
    }),
    { total: 0, available: 0, reserved: 0, unavailable: 0 },
  );

  const summaries = [
    { label: "Ukupno artikala", value: totals.total, icon: Boxes, tone: "bg-violet-100 text-violet-700" },
    { label: "Trenutno dostupno", value: totals.available, icon: CheckCircle2, tone: "bg-green-100 text-green-700" },
    { label: "Rezervisano za događaje", value: totals.reserved, icon: CalendarCheck, tone: "bg-blue-100 text-blue-700" },
    { label: "Oštećeno ili nestalo", value: totals.unavailable, icon: AlertTriangle, tone: "bg-rose-100 text-rose-700" },
  ];

  return (
    <div className="space-y-8">
      <InventoryHeader
        title="Pregled inventara"
        description="Operativni pregled opreme, dostupnosti i obaveza prema predstojećim ketering događajima."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaries.map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} className="rounded-[20px] py-0 shadow-none ring-slate-200">
            <CardContent className="p-6">
              <span className={`flex size-11 items-center justify-center rounded-2xl ${tone}`}><Icon className="size-5" /></span>
              <p className="mt-6 text-sm font-medium text-slate-500">{label}</p>
              <p className="mt-2 text-4xl font-semibold tracking-[-0.045em] text-slate-950">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div><h2 className="text-xl font-semibold text-slate-950">Kategorije inventara</h2><p className="mt-1 text-sm text-slate-500">Stanje po operativnim grupama opreme i materijala.</p></div>
          <PackageOpen className="size-5 text-slate-400" />
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => {
            const categoryItems = items.filter((item) => item.category === category);
            const sum = (key: keyof Pick<InventoryItem, "totalQuantity" | "availableQuantity" | "reservedQuantity" | "atEventQuantity" | "damagedQuantity" | "missingQuantity">) =>
              categoryItems.reduce((total, item) => total + item[key], 0);
            return (
              <Link key={category} href={`/inventory/list?category=${category}`} className="group">
                <Card className="h-full rounded-[20px] py-0 shadow-none ring-slate-200 transition group-hover:-translate-y-0.5 group-hover:ring-slate-300">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <span className={`flex size-12 items-center justify-center rounded-2xl ${categoryTones[category]}`}><Boxes className="size-5" /></span>
                      <ArrowRight className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-slate-950">{inventoryCategoryLabels[category]}</h3>
                    <p className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950">{sum("totalQuantity")}</p>
                    <p className="mt-1 text-xs text-slate-500">Ukupan broj artikala</p>
                    <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-slate-100 pt-5 text-xs">
                      <Metric label="Dostupno" value={sum("availableQuantity")} />
                      <Metric label="Rezervisano" value={sum("reservedQuantity")} />
                      <Metric label="Na događaju" value={sum("atEventQuantity")} />
                      <Metric label="Oštećeno" value={sum("damagedQuantity")} />
                      <Metric label="Nedostaje" value={sum("missingQuantity")} />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return <p className="flex items-center justify-between gap-2 text-slate-500"><span>{label}</span><strong className="text-slate-900">{value}</strong></p>;
}

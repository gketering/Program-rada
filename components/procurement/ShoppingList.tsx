"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, Search, Store, Truck } from "lucide-react";
import { PrintAction } from "@/components/print/PrintSystem";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ProcurementCategory, PurchaseStatus, ShoppingItem } from "@/types/procurement";
import {
  procurementCategoryLabels,
  procurementFilterLabels,
  purchaseStatusLabels,
} from "./labels";

const categories: Array<"All" | ProcurementCategory> = ["All", "Meat", "Vegetables", "Dairy", "Dry Goods", "Drinks"];
const statuses: Array<"All" | PurchaseStatus> = ["All", "To Buy", "Ordered", "Purchased"];

export function ShoppingList({
  items,
  date,
  initialCategory = "All",
}: {
  items: ShoppingItem[];
  date: string;
  initialCategory?: string;
}) {
  const validInitial = categories.includes(initialCategory as (typeof categories)[number])
    ? (initialCategory as (typeof categories)[number])
    : "All";
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>(validInitial);
  const [status, setStatus] = useState<(typeof statuses)[number]>("All");

  const visible = useMemo(() => items.filter((item) => {
    const text = `${item.ingredient} ${item.supplier} ${item.relatedEvents.join(" ")}`.toLowerCase();
    return text.includes(search.toLowerCase()) &&
      (category === "All" || item.category === category) &&
      (status === "All" || item.status === status);
  }), [category, items, search, status]);

  const grouped = categories
    .filter((item): item is ProcurementCategory => item !== "All")
    .map((item) => ({ category: item, items: visible.filter((entry) => entry.category === item) }))
    .filter((group) => group.items.length);

  const printDocument = {
    title: "Lista za nabavku",
    date,
    subtitle: "Grupisana lista nabavke za kuhinjsku proizvodnju i događaje.",
    sections: grouped.map((group) => ({
      title: procurementCategoryLabels[group.category],
      items: group.items.map((item) => ({
        id: item.id,
        prefix: `${item.requiredQuantity} ${item.unit}`,
        label: item.ingredient,
        detail: `${item.supplier} · ${item.relatedEvents.join(", ")}`,
        checked: item.status === "Purchased",
      })),
    })),
    notesTitle: "Napomene nabavke",
    notesLines: 5,
  };

  return (
    <div className="space-y-7">
      <header className="flex items-end justify-between gap-5">
        <div><h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Lista za nabavku</h1><p className="mt-2 text-sm text-slate-500">Grupisana lista sastojaka, dobavljača i statusa nabavke.</p></div>
        <PrintAction document={printDocument} label="Štampaj listu" className="h-11 rounded-xl bg-white" />
      </header>

      <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
        <CardContent className="space-y-4 p-4">
          <div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(event) => setSearch(event.target.value)} className="h-11 rounded-xl border-slate-200 pl-10 shadow-none" placeholder="Pretraži sastojke, dobavljače ili događaje..." /></div>
          <div className="flex flex-wrap justify-between gap-3"><Filter values={categories} active={category} onChange={setCategory} /><Filter values={statuses} active={status} onChange={setStatus} /></div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {grouped.map((group) => (
          <section key={group.category}>
            <div className="mb-3 flex items-center gap-3"><h2 className="text-lg font-semibold text-slate-950">{procurementCategoryLabels[group.category]}</h2><span className="rounded-full bg-white px-2.5 py-1 text-xs text-slate-500 ring-1 ring-slate-200">{group.items.length}</span></div>
            <div className="grid gap-3">
              {group.items.map((item) => <ShoppingItemCard key={item.id} item={item} />)}
            </div>
          </section>
        ))}
        {!grouped.length && <div className="rounded-[20px] bg-white py-20 text-center text-sm text-slate-500 ring-1 ring-slate-200">Nema stavki koje odgovaraju filterima.</div>}
      </div>
    </div>
  );
}

function ShoppingItemCard({ item }: { item: ShoppingItem }) {
  return (
    <Link href={`/procurement/${item.id}`} className="group">
      <Card className="rounded-[18px] py-0 shadow-none ring-slate-200 transition group-hover:ring-slate-300">
        <CardContent className="grid items-center gap-4 p-4 sm:grid-cols-[minmax(180px,1fr)_130px_minmax(170px,0.8fr)_140px_120px_auto]">
          <div><p className="font-semibold text-slate-950">{item.ingredient}</p><p className="mt-1 truncate text-xs text-slate-500">{item.relatedEvents.join(" · ")}</p></div>
          <div><p className="text-xs text-slate-400">Potrebno</p><p className="mt-1 font-semibold text-slate-900">{item.requiredQuantity} {item.unit}</p></div>
          <div><p className="flex items-center gap-1.5 text-xs text-slate-400"><Store className="size-3.5" />Dobavljač</p><p className="mt-1 truncate text-sm font-medium text-slate-700">{item.supplier}</p></div>
          <div><p className="flex items-center gap-1.5 text-xs text-slate-400"><Truck className="size-3.5" />Događaji</p><p className="mt-1 text-sm font-medium text-slate-700">{item.relatedEvents.length}</p></div>
          <PurchaseBadge status={item.status} />
          <ChevronRight className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
        </CardContent>
      </Card>
    </Link>
  );
}

function PurchaseBadge({ status }: { status: PurchaseStatus }) {
  const style = status === "Purchased" ? "bg-green-100 text-green-700" : status === "Ordered" ? "bg-blue-100 text-blue-700" : "bg-orange-100 text-orange-700";
  return <Badge className={style}>{purchaseStatusLabels[status]}</Badge>;
}

function Filter<T extends string>({ values, active, onChange }: { values: T[]; active: T; onChange: (value: T) => void }) {
  return <div className="flex flex-wrap gap-2">{values.map((value) => <button key={value} type="button" onClick={() => onChange(value)} className={`rounded-xl px-3 py-2 text-xs font-medium ${active === value ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-500 hover:text-slate-950"}`}>{procurementFilterLabels[value as keyof typeof procurementFilterLabels]}</button>)}</div>;
}

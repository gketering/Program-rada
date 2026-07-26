"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CalendarPlus, ChevronRight, PackagePlus, RotateCcw,
  Search,
} from "lucide-react";
import { InventoryHeader } from "./InventoryHeader";
import { InventoryStatusBadge } from "./InventoryStatusBadge";
import { inventoryCategoryLabels, inventoryStatusLabels } from "./labels";
import { PrintAction } from "@/components/print/PrintSystem";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type {
  InventoryCategory,
  InventoryItem,
  InventoryStatus,
} from "@/types/inventory";

const categories: Array<"All" | InventoryCategory> = [
  "All", "KitchenEquipment", "ServingInventory", "TransportEquipment",
  "TablesAndDecor", "Consumables", "Packaging", "BarEquipment",
];
const statuses: Array<"All" | InventoryStatus> = [
  "All", "Available", "PartiallyAvailable", "Reserved", "AtEvent",
  "Washing", "Damaged", "Missing", "OutOfService",
];

export function InventoryList({
  items,
  date,
  initialCategory,
}: {
  items: InventoryItem[];
  date: string;
  initialCategory?: string;
}) {
  const validCategory = categories.includes(initialCategory as (typeof categories)[number])
    ? initialCategory as (typeof categories)[number]
    : "All";
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>(validCategory);
  const [status, setStatus] = useState<(typeof statuses)[number]>("All");
  const [location, setLocation] = useState("Sve");
  const [event, setEvent] = useState("Svi");
  const [availability, setAvailability] = useState("Sve");

  const locations = ["Sve", ...new Set(items.map((item) => item.location.split(" · ")[0]))];
  const events = ["Svi", ...new Set(items.flatMap((item) => item.reservations.map((reservation) => reservation.eventName)))];

  const visible = useMemo(() => items.filter((item) => {
    const matchesSearch = `${item.name} ${item.location}`.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || item.category === category;
    const matchesStatus = status === "All" || item.status === status;
    const matchesLocation = location === "Sve" || item.location.startsWith(location);
    const matchesEvent = event === "Svi" || item.reservations.some((reservation) => reservation.eventName === event);
    const matchesAvailability = availability === "Sve" ||
      (availability === "Ima na stanju" ? item.availableQuantity > 0 : item.availableQuantity === 0);
    return matchesSearch && matchesCategory && matchesStatus && matchesLocation && matchesEvent && matchesAvailability;
  }), [availability, category, event, items, location, search, status]);

  const printDocument = {
    title: "Lista inventara",
    date,
    subtitle: "Operativna kontrola raspoloživosti i lokacije inventara.",
    sections: [{
      items: visible.map((item) => ({
        id: item.id,
        prefix: `${item.availableQuantity}/${item.totalQuantity} ${item.unit}`,
        label: item.name,
        detail: `${inventoryCategoryLabels[item.category]} · ${item.location} · ${inventoryStatusLabels[item.status]}`,
      })),
    }],
    notesTitle: "Napomene",
    notesLines: 6,
  };

  const actions = (
    <div className="flex flex-wrap gap-2">
      <ActionButton icon={PackagePlus} label="Novi artikal" />
      <ActionButton icon={CalendarPlus} label="Rezerviši" />
      <ActionButton icon={RotateCcw} label="Evidentiraj povrat" />
      <PrintAction document={printDocument} label="Odštampaj" className="h-11 rounded-xl bg-white" />
    </div>
  );

  return (
    <div className="space-y-7">
      <InventoryHeader
        title="Lista inventara"
        description="Pretražite inventar prema dostupnosti, lokaciji i obavezama za događaje."
        action={actions}
      />

      <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
        <CardContent className="space-y-4 p-5">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Pretražite naziv artikla ili lokaciju..." className="h-11 rounded-xl border-slate-200 pl-10 shadow-none" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <SelectFilter label="Kategorija" value={category} onChange={(value) => setCategory(value as typeof category)} options={categories.map((value) => ({ value, label: value === "All" ? "Sve kategorije" : inventoryCategoryLabels[value] }))} />
            <SelectFilter label="Status" value={status} onChange={(value) => setStatus(value as typeof status)} options={statuses.map((value) => ({ value, label: value === "All" ? "Svi statusi" : inventoryStatusLabels[value] }))} />
            <SelectFilter label="Lokacija" value={location} onChange={setLocation} options={locations.map((value) => ({ value, label: value }))} />
            <SelectFilter label="Događaj" value={event} onChange={setEvent} options={events.map((value) => ({ value, label: value }))} />
            <SelectFilter label="Dostupnost" value={availability} onChange={setAvailability} options={["Sve", "Ima na stanju", "Nema na stanju"].map((value) => ({ value, label: value }))} />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {visible.map((item) => (
          <Link key={item.id} href={`/inventory/${item.id}`} className="group block">
            <Card className="rounded-[18px] py-0 shadow-none ring-slate-200 transition group-hover:ring-slate-300">
              <CardContent className="grid items-center gap-4 p-5 md:grid-cols-[minmax(210px,1.3fr)_minmax(150px,0.8fr)_repeat(3,110px)_minmax(170px,0.8fr)_130px_auto]">
                <div><h2 className="font-semibold text-slate-950">{item.name}</h2><p className="mt-1 text-xs text-slate-500">{inventoryCategoryLabels[item.category]}</p></div>
                <Value label="Ukupno" value={`${item.totalQuantity} ${item.unit}`} />
                <Value label="Dostupno" value={String(item.availableQuantity)} />
                <Value label="Rezervisano" value={String(item.reservedQuantity)} />
                <Value label="Lokacija" value={item.location} />
                <div><p className="mb-1.5 text-xs text-slate-400">Status</p><InventoryStatusBadge status={item.status} /></div>
                <ChevronRight className="size-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
              </CardContent>
            </Card>
          </Link>
        ))}
        {!visible.length && <div className="rounded-[20px] bg-white py-20 text-center text-sm text-slate-500 ring-1 ring-slate-200">Nema artikala koji odgovaraju izabranim filterima.</div>}
      </div>
    </div>
  );
}

function ActionButton({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return <Button disabled title="Funkcionalnost dolazi uskoro" variant="outline" className="h-11 rounded-xl border-slate-200 bg-white shadow-none"><Icon className="size-4" />{label}</Button>;
}

function SelectFilter({ label, value, options, onChange }: { label: string; value: string; options: Array<{ value: string; label: string }>; onChange: (value: string) => void }) {
  return <label className="space-y-1.5"><span className="text-xs font-medium text-slate-500">{label}</span><select value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-slate-400">{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>;
}

function Value({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0"><p className="text-xs text-slate-400">{label}</p><p className="mt-1 truncate text-sm font-medium text-slate-800">{value}</p></div>;
}

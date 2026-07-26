import Link from "next/link";
import {
  AlertTriangle, ArrowLeft, Boxes, CalendarCheck, Clock3, MapPin,
  PackageCheck, StickyNote,
} from "lucide-react";
import { InventoryStatusBadge, ReservationStatusBadge } from "./InventoryStatusBadge";
import { inventoryCategoryLabels } from "./labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { InventoryIssue, InventoryItem } from "@/types/inventory";

export function InventoryItemProfile({
  item,
  issues,
}: {
  item: InventoryItem;
  issues: InventoryIssue[];
}) {
  return (
    <div className="space-y-7">
      <header>
        <Button nativeButton={false} render={<Link href="/inventory/list" />} variant="ghost" className="-ml-2 mb-4 text-slate-500"><ArrowLeft className="size-4" /> Lista inventara</Button>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{item.name}</h1>
              <Badge className="bg-violet-100 text-violet-700">{inventoryCategoryLabels[item.category]}</Badge>
              <InventoryStatusBadge status={item.status} />
            </div>
            <p className="mt-3 text-sm text-slate-500">{item.location}</p>
          </div>
          <Button disabled title="Funkcionalnost dolazi uskoro" className="h-11 rounded-xl bg-slate-950 px-5 text-white">Izmeni artikal</Button>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={PackageCheck} label="Trenutno dostupno" value={`${item.availableQuantity} ${item.unit}`} tone="green" />
        <Metric icon={Boxes} label="Ukupna količina" value={`${item.totalQuantity} ${item.unit}`} tone="violet" />
        <Metric icon={CalendarCheck} label="Rezervisano" value={`${item.reservedQuantity} ${item.unit}`} tone="blue" />
        <Metric icon={AlertTriangle} label="Oštećeno ili nestalo" value={`${item.damagedQuantity + item.missingQuantity} ${item.unit}`} tone="rose" />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.75fr)]">
        <div className="space-y-5">
          <Section title="Osnovni podaci" icon={Boxes}>
            <div className="grid gap-4 sm:grid-cols-3">
              <Data label="Jedinica mere" value={item.unit} />
              <Data label="Na događaju" value={String(item.atEventQuantity)} />
              <Data label="Aktivne rezervacije" value={String(item.reservations.length)} />
            </div>
          </Section>
          <Section title="Trenutne rezervacije" icon={CalendarCheck}>
            <div className="space-y-3">
              {item.reservations.map((reservation) => (
                <div key={`${reservation.eventId}-${reservation.date}`} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-50 p-4">
                  <div><p className="font-semibold text-slate-900">{reservation.eventName}</p><p className="mt-1 text-xs text-slate-500">{reservation.date} · {reservation.quantity} {item.unit}</p></div>
                  <ReservationStatusBadge status={reservation.status} />
                </div>
              ))}
              {!item.reservations.length && <p className="text-sm text-slate-500">Nema aktivnih rezervacija.</p>}
            </div>
          </Section>
          <Section title="Istorija korišćenja" icon={Clock3}>
            <div className="space-y-3">
              {item.usageHistory.map((entry) => (
                <div key={`${entry.eventName}-${entry.date}`} className="grid items-center gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-[1fr_110px_130px]">
                  <div><p className="font-semibold text-slate-900">{entry.eventName}</p><p className="mt-1 text-xs text-slate-500">{entry.date}</p></div>
                  <p className="text-sm font-medium text-slate-700">{entry.quantity} {item.unit}</p>
                  <ReservationStatusBadge status={entry.status} />
                </div>
              ))}
              {!item.usageHistory.length && <p className="text-sm text-slate-500">Istorija korišćenja još nije evidentirana.</p>}
            </div>
          </Section>
        </div>

        <div className="space-y-5">
          <Section title="Lokacija" icon={MapPin}><p className="font-semibold text-slate-900">{item.location}</p><p className="mt-2 text-sm text-slate-500">Glavna lokacija skladištenja</p></Section>
          <Section title="Oštećenja" icon={AlertTriangle}>
            <div className="space-y-3">{issues.map((issue) => <div key={issue.id} className="rounded-2xl bg-rose-50 p-4"><p className="font-semibold text-rose-900">{issue.quantity} {item.unit} · {issue.estimatedDamage}</p><p className="mt-2 text-sm leading-6 text-rose-700">{issue.description}</p></div>)}</div>
            {!issues.length && <p className="text-sm text-slate-500">Nema evidentiranih problema.</p>}
          </Section>
          <Section title="Napomene" icon={StickyNote}><p className="text-sm leading-7 text-slate-600">{item.notes}</p></Section>
        </div>
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value, tone }: { icon: React.ElementType; label: string; value: string; tone: "green" | "violet" | "blue" | "rose" }) {
  const colors = { green: "bg-green-100 text-green-700", violet: "bg-violet-100 text-violet-700", blue: "bg-blue-100 text-blue-700", rose: "bg-rose-100 text-rose-700" };
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><span className={`flex size-11 items-center justify-center rounded-2xl ${colors[tone]}`}><Icon className="size-5" /></span><p className="mt-6 text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950">{value}</p></CardContent></Card>;
}
function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><Icon className="size-5" /></span><h2 className="font-semibold text-slate-950">{title}</h2></div>{children}</CardContent></Card>;
}
function Data({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-2 font-semibold text-slate-900">{value}</p></div>;
}

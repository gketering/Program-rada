"use client";

import { useState } from "react";
import {
  CalendarDays, CheckCircle2, MapPin, PackagePlus, RotateCcw, Truck,
  Users,
} from "lucide-react";
import { InventoryHeader } from "./InventoryHeader";
import { ReservationStatusBadge } from "./InventoryStatusBadge";
import { PrintAction } from "@/components/print/PrintSystem";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { EventReservation } from "@/types/inventory";

export function EventReservations({
  reservations,
}: {
  reservations: EventReservation[];
}) {
  const [expanded, setExpanded] = useState<string | null>(reservations[0]?.id ?? null);

  return (
    <div className="space-y-7">
      <InventoryHeader
        title="Rezervacije za događaje"
        description="Oprema povezana sa događajima, spremnost za utovar i jasno vidljivi manjkovi."
      />

      <div className="space-y-5">
        {reservations.map((reservation) => {
          const totalItems = reservation.items.reduce((sum, item) => sum + item.reservedQuantity, 0);
          const shortages = reservation.items.reduce((sum, item) => sum + item.shortage, 0);
          const isExpanded = expanded === reservation.id;
          const loadingDocument = {
            title: "Lista za utovar",
            date: reservation.date,
            subtitle: `${reservation.eventName} · ${reservation.location} · Odgovorna osoba: ${reservation.responsiblePerson}`,
            sections: [{
              title: "Inventar za događaj",
              items: reservation.items.map((item) => ({
                id: `${reservation.id}-${item.itemId}`,
                prefix: `${item.reservedQuantity} ${item.unit}`,
                label: item.name,
                detail: `Potrebno: ${item.requiredQuantity} · Manjak: ${item.shortage}`,
              })),
            }],
            notesTitle: "Napomene za utovar",
            notesLines: 6,
          };
          const eventInventoryDocument = {
            ...loadingDocument,
            title: "Lista inventara za događaj",
            subtitle: `${reservation.eventName} · ${reservation.location} · Odgovorna osoba: ${reservation.responsiblePerson}`,
            notesTitle: "Napomene o inventaru",
          };
          const returnDocument = {
            ...loadingDocument,
            title: "Lista za povrat",
            subtitle: `${reservation.eventName} · Kontrola povrata i izdvajanje artikala za pranje`,
            notesTitle: "Oštećenja, manjak i napomene pri povratu",
          };

          return (
            <Card key={reservation.id} className="rounded-[22px] py-0 shadow-none ring-slate-200">
              <CardContent className="p-0">
                <button type="button" onClick={() => setExpanded(isExpanded ? null : reservation.id)} className="w-full p-6 text-left">
                  <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2"><Badge className="bg-violet-100 text-violet-700">{reservation.eventStatus}</Badge><span className="text-xs text-slate-400">{reservation.date}</span></div>
                      <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-slate-950">{reservation.eventName}</h2>
                      <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
                        <span className="flex items-center gap-1.5"><MapPin className="size-4" />{reservation.location}</span>
                        <span className="flex items-center gap-1.5"><Users className="size-4" />{reservation.guestCount} gostiju</span>
                        <span className="flex items-center gap-1.5"><CalendarDays className="size-4" />{reservation.responsiblePerson}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:flex">
                      <Summary label="Rezervisano" value={totalItems} tone="slate" />
                      <Summary label="Nedostaje" value={shortages} tone={shortages ? "rose" : "green"} />
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-100 px-6 pb-6 pt-5">
                    <div className="mb-5 flex flex-wrap gap-2">
                      <Action icon={PackagePlus} label="Dodaj artikal" />
                      <Action icon={CheckCircle2} label="Potvrdi rezervaciju" />
                      <Action icon={Truck} label="Označi kao utovareno" />
                      <Action icon={RotateCcw} label="Evidentiraj povrat" />
                      <PrintAction document={eventInventoryDocument} label="Inventar događaja" className="h-10 rounded-xl bg-white" />
                      <PrintAction document={loadingDocument} label="Lista za utovar" className="h-10 rounded-xl bg-white" />
                      <PrintAction document={returnDocument} label="Lista za povrat" className="h-10 rounded-xl bg-white" />
                    </div>
                    <div className="space-y-2">
                      {reservation.items.map((item) => (
                        <div key={item.itemId} className="grid items-center gap-4 rounded-2xl bg-slate-50 p-4 md:grid-cols-[minmax(180px,1fr)_repeat(4,110px)_140px]">
                          <p className="font-semibold text-slate-900">{item.name}</p>
                          <Value label="Potrebno" value={`${item.requiredQuantity} ${item.unit}`} />
                          <Value label="Rezervisano" value={String(item.reservedQuantity)} />
                          <Value label="Dostupno" value={String(item.availableQuantity)} />
                          <Value label="Manjak" value={String(item.shortage)} danger={item.shortage > 0} />
                          <ReservationStatusBadge status={item.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Action({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return <Button disabled title="Funkcionalnost dolazi uskoro" variant="outline" className="h-10 rounded-xl border-slate-200 bg-white shadow-none"><Icon className="size-4" />{label}</Button>;
}
function Summary({ label, value, tone }: { label: string; value: number; tone: "slate" | "rose" | "green" }) {
  const colors = { slate: "bg-slate-50 text-slate-950", rose: "bg-rose-50 text-rose-700", green: "bg-green-50 text-green-700" };
  return <div className={`min-w-28 rounded-2xl px-4 py-3 ${colors[tone]}`}><p className="text-xs opacity-70">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></div>;
}
function Value({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return <div><p className="text-xs text-slate-400">{label}</p><p className={`mt-1 text-sm font-semibold ${danger ? "text-rose-600" : "text-slate-800"}`}>{value}</p></div>;
}

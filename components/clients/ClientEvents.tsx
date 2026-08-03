import { CalendarDays, MapPin, Users } from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format-currency";
import type { ClientEvent } from "@/types/client";

export function ClientEvents({ events }: { events: ClientEvent[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {events.map((event) => (
        <Card key={event.id} className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-3">
              <div><p className="text-sm text-slate-500">{date(event.date)}</p><h3 className="mt-2 text-lg font-semibold text-slate-950">{event.name}</h3></div>
              <StatusBadge status={event.status} />
            </div>
            <div className="mt-7 space-y-3 text-sm text-slate-500">
              <p className="flex items-center gap-2"><MapPin className="size-4" />{event.location}</p>
              <p className="flex items-center gap-2"><Users className="size-4" />{event.guestCount} gostiju</p>
              <p className="flex items-center gap-2"><CalendarDays className="size-4" />{event.value ? formatCurrency(event.value) : "Vrijednost nije unesena"}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function date(value: string) { const [year, month, day] = value.split("-"); return `${day}.${month}.${year}`; }

import Link from "next/link";
import { Clock3, MapPin, Users } from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getBosnianMonth } from "./date";
import type { CateringEvent } from "@/types/event";

export function UpcomingEvents({ events }: { events: CateringEvent[] }) {
  return (
    <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
      <div className="flex items-center justify-between px-5 pb-3 pt-5">
        <h2 className="text-base font-semibold text-slate-950">Predstojeći događaji</h2>
        <Button nativeButton={false} render={<Link href="/events" />} variant="outline" className="h-10 min-h-10 rounded-lg border-slate-200 px-4 shadow-none">
          Pogledaj sve
        </Button>
      </div>
      <CardContent className="grid gap-3 p-3 pt-2 sm:grid-cols-2 xl:grid-cols-4">
        {events.map((event, index) => (
          <EventCard key={event.id} event={event} index={index} />
        ))}
        {events.length === 0 && (
          <div className="col-span-full py-20 text-center text-sm text-slate-500">
            Nema predstojećih događaja.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const dateTones = [
  "bg-violet-50 text-violet-900",
  "bg-orange-50 text-orange-800",
  "bg-indigo-50 text-indigo-800",
  "bg-rose-50 text-rose-900",
];

function EventCard({ event, index }: { event: CateringEvent; index: number }) {
  const date = new Date(`${event.date}T12:00:00`);

  return (
    <Link href={`/events/${event.id}`} className="group">
      <Card className="h-[375px] rounded-[16px] py-0 shadow-none ring-slate-200 transition duration-200 group-hover:-translate-y-0.5 group-hover:ring-slate-300">
        <CardContent className="flex h-full flex-col p-4">
          <div className="flex items-start justify-between gap-2">
            <div className={`flex w-[76px] flex-col items-center rounded-xl px-2 py-3 ${dateTones[index % dateTones.length]}`}>
              <span className="text-[34px] font-semibold leading-none tracking-[-0.05em]">{date.getDate()}</span>
              <span className="mt-2 text-xs font-medium">{getBosnianMonth(date.getMonth())}</span>
              <span className="mt-1 text-xs">{date.getFullYear()}</span>
            </div>
            <StatusBadge status={event.status} />
          </div>

          <h3 className="mt-10 text-base font-semibold tracking-[-0.015em] text-slate-950">{event.name}</h3>
          <div className="mt-7 space-y-5 text-[13px] text-slate-600">
            <p className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0" />{event.location || "Lokacija nije poznata"}</p>
            <p className="flex items-center gap-2"><Users className="size-4 shrink-0" />{event.guestCount} gostiju</p>
            <p className="flex items-center gap-2"><Clock3 className="size-4 shrink-0" />{event.startTime ? `Početak: ${event.startTime}` : "Vrijeme nije poznato"}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

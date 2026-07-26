"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/common/PageHeader";
import { EventForm } from "@/components/events/EventForm";
import { getEvent } from "@/lib/events-store";
import type { CateringEvent } from "@/types/event";

export default function EditEventPage() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<CateringEvent | null | undefined>(undefined);
  useEffect(() => setEvent(getEvent(id)), [id]);
  return <AppShell><div className="space-y-6"><PageHeader title="Izmjena događaja" description="Ažuriraj podatke i sačuvaj promjene." />{event === undefined ? <p>Učitavanje...</p> : event ? <EventForm event={event} /> : <p>Događaj nije pronađen.</p>}</div></AppShell>;
}

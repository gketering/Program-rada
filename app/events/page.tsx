"use client";
import { useState } from "react";
import { SearchInput } from "@/components/common/SearchInput";
import { AppShell } from "@/components/layout/app-shell";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";

import type { Event } from "../../types/event";
const events: Event[] = [
  {
    date: "14.08.2026",
    name: "Svadba",
    client: "Vila Wine",
    status: "Avans",
    value: "3.250 KM",
  },
  {
    date: "15.08.2026",
    name: "Otvaranje vikendice",
    client: "Dragočaj",
    status: "Potvrđeno",
    value: "1.330 KM",
  },
  {
    date: "22.08.2026",
    name: "Sara",
    client: "Sara",
    status: "Ponuda",
    value: "-",
  },
  {
    date: "10.10.2026",
    name: "Krštenje",
    client: "Slatina",
    status: "Čeka avans",
    value: "1.400 KM",
  },
];

export default function EventsPage() {
    const [search, setSearch] = useState("");
  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
  title="Događaji"
  description="Pregled svih događaja."
  actionLabel="+ Novi događaj"
/>
<div className="mb-6">
  <SearchInput
    value={search}
    onChange={setSearch}
    placeholder="Pretraži događaj ili klijenta..."
  />
</div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Datum</TableHead>
              <TableHead>Naziv</TableHead>
              <TableHead>Klijent</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Vrijednost</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {events.map((event) => (
              <TableRow key={event.name}>
                <TableCell>{event.date}</TableCell>
                <TableCell>{event.name}</TableCell>
                <TableCell>{event.client}</TableCell>
                <TableCell>
            <StatusBadge status={event.status} />
</TableCell>
                <TableCell className="text-right">
                  {event.value}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AppShell>
  );
}
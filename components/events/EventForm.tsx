"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createEvent, updateEvent } from "@/lib/events-store";
import type { CateringEvent, EventFormData, EventStatus, EventType } from "@/types/event";

const statuses: EventStatus[] = ["Ponuda", "Čeka avans", "Avans", "Potvrđeno", "Završeno", "Otkazano"];
const eventTypes: EventType[] = ["Svadba", "Rođendan", "Krštenje", "Korporativni događaj", "Privatna večera", "Ostalo"];

const emptyForm: EventFormData = {
  name: "",
  type: "Svadba",
  status: "Ponuda",
  date: "",
  startTime: "",
  endTime: "",
  location: "",
  address: "",
  clientName: "",
  phone: "",
  email: "",
  guestCount: 0,
  menu: "",
  drinks: "",
  waiters: 0,
  staffNotes: "",
  equipment: "",
  totalValue: 0,
  advancePaid: 0,
  foodCost: 0,
  notes: "",
};

export function EventForm({ event }: { event?: CateringEvent }) {
  const router = useRouter();
  const [form, setForm] = useState<EventFormData>(event ? (({ id, createdAt, ...rest }) => rest)(event) : emptyForm);
  const [error, setError] = useState("");

  const set = <K extends keyof EventFormData>(key: K, value: EventFormData[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.date) {
      setError("Naziv i datum događaja su obavezni.");
      return;
    }
    const saved = event ? updateEvent(event.id, form) : createEvent(form);
    if (saved) router.push(`/events/${saved.id}`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <Section title="Osnovni podaci">
        <Field label="Naziv događaja" required><Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Npr. Svadba - Marko i Ana" /></Field>
        <Field label="Tip događaja"><NativeSelect value={form.type} onChange={(v) => set("type", v as EventType)} options={eventTypes} /></Field>
        <Field label="Status"><NativeSelect value={form.status} onChange={(v) => set("status", v as EventStatus)} options={statuses} /></Field>
        <Field label="Datum" required><Input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} /></Field>
        <Field label="Početak"><Input type="time" value={form.startTime} onChange={(e) => set("startTime", e.target.value)} /></Field>
        <Field label="Kraj"><Input type="time" value={form.endTime} onChange={(e) => set("endTime", e.target.value)} /></Field>
      </Section>

      <Section title="Klijent i lokacija">
        <Field label="Ime klijenta"><Input value={form.clientName} onChange={(e) => set("clientName", e.target.value)} /></Field>
        <Field label="Telefon"><Input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+387..." /></Field>
        <Field label="Email"><Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></Field>
        <Field label="Lokacija"><Input value={form.location} onChange={(e) => set("location", e.target.value)} /></Field>
        <Field label="Adresa"><Input value={form.address} onChange={(e) => set("address", e.target.value)} /></Field>
        <Field label="Broj gostiju"><Input type="number" min="0" value={form.guestCount} onChange={(e) => set("guestCount", Number(e.target.value))} /></Field>
      </Section>

      <Section title="Hrana, piće i osoblje" columns="md:grid-cols-2">
        <Field label="Meni" wide><Textarea rows={5} value={form.menu} onChange={(e) => set("menu", e.target.value)} placeholder="Jela, cijena po osobi, deserti..." /></Field>
        <Field label="Piće" wide><Textarea rows={5} value={form.drinks} onChange={(e) => set("drinks", e.target.value)} /></Field>
        <Field label="Broj konobara"><Input type="number" min="0" value={form.waiters} onChange={(e) => set("waiters", Number(e.target.value))} /></Field>
        <Field label="Napomena za osoblje"><Input value={form.staffNotes} onChange={(e) => set("staffNotes", e.target.value)} /></Field>
        <Field label="Oprema" wide><Textarea rows={4} value={form.equipment} onChange={(e) => set("equipment", e.target.value)} placeholder="Hladnjača, barski stolovi, chafing posude..." /></Field>
      </Section>

      <Section title="Finansije">
        <Field label="Ukupna vrijednost (KM)"><Input type="number" min="0" step="0.01" value={form.totalValue} onChange={(e) => set("totalValue", Number(e.target.value))} /></Field>
        <Field label="Uplaćen avans (KM)"><Input type="number" min="0" step="0.01" value={form.advancePaid} onChange={(e) => set("advancePaid", Number(e.target.value))} /></Field>
        <Field label="Trošak hrane (KM)"><Input type="number" min="0" step="0.01" value={form.foodCost} onChange={(e) => set("foodCost", Number(e.target.value))} /></Field>
      </Section>

      <div className="rounded-xl border bg-white p-6">
        <Field label="Opšte napomene" wide><Textarea rows={6} value={form.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>Odustani</Button>
        <Button type="submit"><Save className="size-4" /> Sačuvaj događaj</Button>
      </div>
    </form>
  );
}

function Section({ title, children, columns = "md:grid-cols-3" }: { title: string; children: React.ReactNode; columns?: string }) {
  return <section className="rounded-xl border bg-white p-6 shadow-sm"><h2 className="mb-5 text-lg font-semibold">{title}</h2><div className={`grid gap-5 ${columns}`}>{children}</div></section>;
}

function Field({ label, children, required, wide }: { label: string; children: React.ReactNode; required?: boolean; wide?: boolean }) {
  return <div className={`space-y-2 ${wide ? "md:col-span-full" : ""}`}><Label>{label}{required && <span className="text-red-600"> *</span>}</Label>{children}</div>;
}

function NativeSelect({ value, onChange, options }: { value: string; onChange: (value: string) => void; options: string[] }) {
  return <select className="h-9 w-full rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50" value={value} onChange={(e) => onChange(e.target.value)}>{options.map((option) => <option key={option}>{option}</option>)}</select>;
}

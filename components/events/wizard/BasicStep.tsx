import { Input } from "@/components/ui/input";
import { Field, inputClass, SelectField, WizardCard } from "./WizardUI";
import { eventTypes, type DraftSetter, type WizardDraft } from "./types";

export function BasicStep({ draft, set }: { draft: WizardDraft; set: DraftSetter }) {
  return (
    <WizardCard eyebrow="Korak 1" title="Osnovne informacije" description="Počni sa najvažnijim informacijama. Detalje možeš dopuniti kasnije.">
      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Naziv događaja" required wide><Input className={inputClass} value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="Npr. Svadba — Marko i Ana" autoFocus /></Field>
        <Field label="Tip događaja"><SelectField value={draft.type} options={eventTypes} onChange={(value) => set("type", value as WizardDraft["type"])} /></Field>
        <Field label="Datum" required><Input className={inputClass} type="date" value={draft.date} onChange={(e) => set("date", e.target.value)} /></Field>
        <Field label="Klijent"><Input className={inputClass} value={draft.clientName} onChange={(e) => set("clientName", e.target.value)} placeholder="Ime i prezime" /></Field>
        <Field label="Broj gostiju"><Input className={inputClass} type="number" min="0" value={draft.guestCount} onChange={(e) => set("guestCount", Number(e.target.value))} /></Field>
        <Field label="Lokacija"><Input className={inputClass} value={draft.location} onChange={(e) => set("location", e.target.value)} placeholder="Naziv objekta ili lokacije" /></Field>
        <Field label="Adresa"><Input className={inputClass} value={draft.address} onChange={(e) => set("address", e.target.value)} placeholder="Ulica i grad" /></Field>
        <Field label="Telefon"><Input className={inputClass} value={draft.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+387..." /></Field>
        <Field label="Email"><Input className={inputClass} type="email" value={draft.email} onChange={(e) => set("email", e.target.value)} /></Field>
      </div>
    </WizardCard>
  );
}

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, inputClass, SelectField, textareaClass, WizardCard } from "./WizardUI";
import { statuses, type DraftSetter, type WizardDraft } from "./types";

export function StatusStep({ draft, set }: { draft: WizardDraft; set: DraftSetter }) {
  return (
    <WizardCard eyebrow="Korak 5" title="Status i finansije" description="Odredi trenutnu fazu događaja i početni finansijski okvir.">
      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Status" wide><SelectField value={draft.status} options={statuses} onChange={(value) => set("status", value as WizardDraft["status"])} /></Field>
        <Field label="Ukupna vrijednost (KM)"><Input className={inputClass} type="number" min="0" step="0.01" value={draft.totalValue} onChange={(e) => set("totalValue", Number(e.target.value))} /></Field>
        <Field label="Uplaćen avans (KM)"><Input className={inputClass} type="number" min="0" step="0.01" value={draft.advancePaid} onChange={(e) => set("advancePaid", Number(e.target.value))} /></Field>
        <Field label="Procijenjeni trošak hrane (KM)"><Input className={inputClass} type="number" min="0" step="0.01" value={draft.foodCost} onChange={(e) => set("foodCost", Number(e.target.value))} /></Field>
        <Field label="Opšte napomene" wide><Textarea className={textareaClass} rows={5} value={draft.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Važne informacije koje ne pripadaju drugim koracima..." /></Field>
      </div>
    </WizardCard>
  );
}

import { CurrencyInput } from "@/components/ui/currency-input";
import { Textarea } from "@/components/ui/textarea";
import { Field, inputClass, SelectField, textareaClass, WizardCard } from "./WizardUI";
import { statuses, type DraftSetter, type WizardDraft } from "./types";

export function StatusStep({ draft, set }: { draft: WizardDraft; set: DraftSetter }) {
  return (
    <WizardCard eyebrow="Korak 5" title="Status i finansije" description="Odredi trenutnu fazu događaja i početni finansijski okvir.">
      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Status" wide><SelectField value={draft.status} options={statuses} onChange={(value) => set("status", value as WizardDraft["status"])} /></Field>
        <Field label="Ukupna vrijednost (KM)"><CurrencyInput className={inputClass} value={draft.totalValue} onValueChange={(value) => set("totalValue", value)} /></Field>
        <Field label="Uplaćen avans (KM)"><CurrencyInput className={inputClass} value={draft.advancePaid} onValueChange={(value) => set("advancePaid", value)} /></Field>
        <Field label="Procijenjeni trošak hrane (KM)"><CurrencyInput className={inputClass} value={draft.foodCost} onValueChange={(value) => set("foodCost", value)} /></Field>
        <Field label="Opšte napomene" wide><Textarea className={textareaClass} rows={5} value={draft.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Važne informacije koje ne pripadaju drugim koracima..." /></Field>
      </div>
    </WizardCard>
  );
}

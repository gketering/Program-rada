import { Textarea } from "@/components/ui/textarea";
import { Field, textareaClass, WizardCard } from "./WizardUI";
import type { DraftSetter, WizardDraft } from "./types";

export function DrinksStep({ draft, set }: { draft: WizardDraft; set: DraftSetter }) {
  return (
    <WizardCard eyebrow="Korak 3" title="Piće" description="Definiši barski plan bez pretrpanih tabela i količinskih obrazaca.">
      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Alkohol"><Textarea className={textareaClass} rows={5} value={draft.alcohol} onChange={(e) => set("alcohol", e.target.value)} placeholder="Vino, pivo, žestoka pića..." /></Field>
        <Field label="Bezalkoholna pića"><Textarea className={textareaClass} rows={5} value={draft.softDrinks} onChange={(e) => set("softDrinks", e.target.value)} placeholder="Sokovi, gazirana pića, kafa..." /></Field>
        <Field label="Led i voda" wide><Textarea className={textareaClass} rows={4} value={draft.iceAndWater} onChange={(e) => set("iceAndWater", e.target.value)} placeholder="Količina leda, gazirana i negazirana voda..." /></Field>
      </div>
    </WizardCard>
  );
}

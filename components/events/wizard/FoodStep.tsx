import { Textarea } from "@/components/ui/textarea";
import { Field, textareaClass, WizardCard } from "./WizardUI";
import type { DraftSetter, WizardDraft } from "./types";

export function FoodStep({ draft, set }: { draft: WizardDraft; set: DraftSetter }) {
  return (
    <WizardCard eyebrow="Korak 2" title="Hrana" description="Složi okvir menija i zabilježi zahtjeve koji utiču na pripremu.">
      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Meni" wide><Textarea className={textareaClass} rows={6} value={draft.menu} onChange={(e) => set("menu", e.target.value)} placeholder="Predjela, glavno jelo, prilozi..." /></Field>
        <Field label="Posebni zahtjevi"><Textarea className={textareaClass} rows={5} value={draft.specialRequests} onChange={(e) => set("specialRequests", e.target.value)} placeholder="Alergeni, vegetarijanski meni..." /></Field>
        <Field label="Deserti i kasni obrok"><Textarea className={textareaClass} rows={5} value={draft.desserts} onChange={(e) => set("desserts", e.target.value)} placeholder="Torta, sitni kolači, kasni obrok..." /></Field>
      </div>
    </WizardCard>
  );
}

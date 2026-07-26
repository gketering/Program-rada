import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, inputClass, textareaClass, WizardCard } from "./WizardUI";
import type { DraftSetter, WizardDraft } from "./types";

export function LogisticsStep({ draft, set }: { draft: WizardDraft; set: DraftSetter }) {
  return (
    <WizardCard eyebrow="Korak 4" title="Osoblje i logistika" description="Postavi osnovni operativni okvir za ekipu, opremu i transport.">
      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Početak"><Input className={inputClass} type="time" value={draft.startTime} onChange={(e) => set("startTime", e.target.value)} /></Field>
        <Field label="Završetak"><Input className={inputClass} type="time" value={draft.endTime} onChange={(e) => set("endTime", e.target.value)} /></Field>
        <Field label="Broj konobara"><Input className={inputClass} type="number" min="0" value={draft.waiters} onChange={(e) => set("waiters", Number(e.target.value))} /></Field>
        <Field label="Napomena za osoblje"><Input className={inputClass} value={draft.staffNotes} onChange={(e) => set("staffNotes", e.target.value)} placeholder="Dolazak, pravila oblačenja, koordinator..." /></Field>
        <Field label="Potrebna oprema"><Textarea className={textareaClass} rows={5} value={draft.equipment} onChange={(e) => set("equipment", e.target.value)} placeholder="Termoboxi, GN posude, barski stolovi..." /></Field>
        <Field label="Transport i logistika"><Textarea className={textareaClass} rows={5} value={draft.logistics} onChange={(e) => set("logistics", e.target.value)} placeholder="Vozila, vrijeme utovara, ruta..." /></Field>
      </div>
    </WizardCard>
  );
}

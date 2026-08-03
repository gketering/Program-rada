import { CalendarDays, ChefHat, CircleDollarSign, MapPin, Users, Wine } from "lucide-react";
import { WizardCard } from "./WizardUI";
import { formatCurrency } from "@/lib/format-currency";
import type { WizardDraft } from "./types";

export function ReviewStep({ draft }: { draft: WizardDraft }) {
  const items = [
    { icon: CalendarDays, label: "Događaj", value: draft.name || "Bez naziva", detail: `${draft.type} · ${formatDate(draft.date)}` },
    { icon: MapPin, label: "Lokacija", value: draft.location || "Nije unesena", detail: draft.address || "Adresa nije unesena" },
    { icon: Users, label: "Gosti i osoblje", value: `${draft.guestCount} gostiju`, detail: `${draft.waiters} konobara` },
    { icon: ChefHat, label: "Hrana", value: draft.menu ? "Meni je definisan" : "Meni nije definisan", detail: draft.specialRequests || "Nema posebnih zahtjeva" },
    { icon: Wine, label: "Piće", value: draft.alcohol || draft.softDrinks ? "Plan je definisan" : "Plan nije definisan", detail: draft.iceAndWater || "Led i voda nisu uneseni" },
    { icon: CircleDollarSign, label: "Finansije", value: formatCurrency(draft.totalValue), detail: `Avans ${formatCurrency(draft.advancePaid)} · ${draft.status}` },
  ];

  return (
    <WizardCard eyebrow="Korak 6" title="Pregled događaja" description="Provjeri ključne informacije prije kreiranja operativnog prostora.">
      <div className="grid gap-4 md:grid-cols-2">
        {items.map(({ icon: Icon, label, value, detail }) => (
          <article key={label} className="rounded-2xl bg-slate-50 p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-white text-violet-600 ring-1 ring-slate-200"><Icon className="size-5" /></span>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
            </div>
            <p className="mt-5 font-semibold text-slate-950">{value}</p>
            <p className="mt-1 truncate text-sm text-slate-500">{detail}</p>
          </article>
        ))}
      </div>
    </WizardCard>
  );
}

function formatDate(value: string) {
  if (!value) return "Datum nije unesen";
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

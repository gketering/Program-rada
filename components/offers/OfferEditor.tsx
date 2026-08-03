"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft, ChefHat, CircleDollarSign, FileText, GlassWater,
  MapPin, Plus, Save, Trash2, UserRound, Users,
} from "lucide-react";
import { calculateOffer } from "./offer-calculations";
import { offerServiceLabels, offerTypeLabels } from "./offer-labels";
import { formatCurrency } from "@/lib/format-currency";
import { getRecipesForScope } from "@/lib/recipe-purpose";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createOffer } from "@/lib/offers-store";
import type { CateringMenu, Dish } from "@/types/menu";
import type { OfferRecipeOverride, OfferService, OfferServiceType, OfferType } from "@/types/offer";

const serviceTypes = Object.keys(offerServiceLabels) as OfferServiceType[];

export function OfferEditor({ menus, recipes }: { menus: CateringMenu[]; recipes: Dish[] }) {
  const router = useRouter();
  const [type, setType] = useState<OfferType>("Catering");
  const [client, setClient] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [menuId, setMenuId] = useState(menus[0]?.id ?? "");
  const [guestCount, setGuestCount] = useState(menus[0]?.defaultGuests ?? 50);
  const [overrides, setOverrides] = useState<OfferRecipeOverride[]>([]);
  const [beverageTotal, setBeverageTotal] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [advance, setAdvance] = useState(0);
  const [services, setServices] = useState<OfferService[]>([]);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSucceeded, setSaveSucceeded] = useState(false);
  const menu = menus.find((item) => item.id === menuId);
  const availableRecipes = useMemo(() => getRecipesForScope(recipes, "Catering"), [recipes]);
  const calculation = calculateOffer(menu, recipes, guestCount, overrides, beverageTotal, services, discount);
  const validation = {
    type: type ? "" : "Izaberite tip ponude.",
    client: client.trim() ? "" : "Klijent je obavezan.",
    date: date ? "" : "Datum je obavezan.",
    offering: menuId || services.length > 0 ? "" : "Izaberite najmanje jedan meni ili dodajte uslugu.",
  };
  const isValid = Object.values(validation).every((error) => !error);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError("");
    setSaveSucceeded(false);
    if (!isValid) {
      setSaveError("Ponuda nije sačuvana. Provjerite označena obavezna polja.");
      return;
    }
    setIsSaving(true);
    try {
      const savedOffer = createOffer({
        type, client, contactPerson, date, location, menuId, guestCount,
        recipeOverrides: overrides,
        beverageTotal, services, discount, advance, notes,
        totals: calculation,
      });
      if (!savedOffer.id || !savedOffer.number) throw new Error("Sloj za čuvanje nije vratio identifikator ponude.");
      setSaveSucceeded(true);
      window.setTimeout(() => router.push(`/ponude/${savedOffer.id}`), 650);
    } catch (error) {
      if (process.env.NODE_ENV === "development") console.error("Neočekivana greška pri čuvanju ponude.", error);
      setSaveError(error instanceof Error ? `Ponuda nije sačuvana: ${error.message}` : "Ponuda nije sačuvana zbog neočekivane greške.");
      setIsSaving(false);
    }
  }

  function selectMenu(nextMenuId: string) {
    const nextMenu = menus.find((item) => item.id === nextMenuId);
    setMenuId(nextMenuId);
    setGuestCount(nextMenu?.defaultGuests ?? 50);
    setOverrides([]);
  }
  function replaceRecipe(originalRecipeId: string, replacementRecipeId: string) {
    setOverrides((current) => {
      const withoutCurrent = current.filter((item) => item.originalRecipeId !== originalRecipeId);
      return originalRecipeId === replacementRecipeId ? withoutCurrent : [...withoutCurrent, { originalRecipeId, replacementRecipeId }];
    });
  }
  function addService(serviceType: OfferServiceType) {
    setServices((current) => [...current, { id: `${serviceType}-${current.length + 1}`, type: serviceType, description: offerServiceLabels[serviceType], quantity: 1, unitPrice: 0 }]);
  }
  function updateService(id: string, patch: Partial<OfferService>) {
    setServices((current) => current.map((service) => service.id === id ? { ...service, ...patch } : service));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7" noValidate>
      <header>
        <Button nativeButton={false} render={<Link href="/offers" />} variant="ghost" className="-ml-2 mb-4 text-slate-500"><ArrowLeft className="size-4" /> Ponude</Button>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div><div className="flex items-center gap-3"><h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Nova ponuda</h1><Badge variant="secondary">U izradi</Badge></div><p className="mt-2 text-sm text-slate-500">Sastavite ponudu, prilagodite meni i provjerite ukupan iznos prije slanja.</p></div>
          <div className="text-right">
            <Button type="submit" disabled={!isValid || isSaving || saveSucceeded} className="h-11 rounded-xl bg-slate-950 px-5 text-white"><Save className="size-4" /> {isSaving ? "Čuvanje..." : "Sačuvaj ponudu"}</Button>
          </div>
        </div>
        {saveError && <div role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{saveError}</div>}
      </header>

      <Section title="Osnovni podaci" icon={UserRound}>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <Field label="Tip ponude" error={validation.type}><Select value={type} onChange={(value) => setType(value as OfferType)}>{(["Catering", "Meals"] as OfferType[]).map((item) => <option key={item} value={item}>{offerTypeLabels[item]}</option>)}</Select></Field>
          <Field label="Klijent" error={validation.client}><Input value={client} onChange={(event) => setClient(event.target.value)} placeholder="Naziv klijenta ili firme" aria-invalid={Boolean(validation.client)} className={inputClass} /></Field>
          <Field label="Kontakt osoba"><Input value={contactPerson} onChange={(event) => setContactPerson(event.target.value)} placeholder="Ime i prezime" className={inputClass} /></Field>
          <Field label="Datum" error={validation.date}><Input type="date" value={date} onChange={(event) => setDate(event.target.value)} aria-invalid={Boolean(validation.date)} className={inputClass} /></Field>
          <Field label="Lokacija"><div className="relative"><MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><Input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Adresa ili naziv lokacije" className={`${inputClass} pl-10`} /></div></Field>
          <NumberField label={type === "Catering" ? "Broj gostiju" : "Broj obroka"} value={guestCount} onChange={setGuestCount} />
        </div>
      </Section>

      <Section title="Hrana" icon={ChefHat}>
        <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
          <div className="space-y-4">
            <Field label="Izabrani meni" error={validation.offering}><Select value={menuId} onChange={selectMenu}><option value="">Bez menija</option>{menus.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></Field>
            <div className="rounded-2xl bg-violet-50 p-4"><p className="text-xs text-violet-600">Važno</p><p className="mt-2 text-sm leading-6 text-violet-900">Zamjene receptura važe samo za ovu ponudu. Originalni meni ostaje nepromijenjen.</p></div>
          </div>
          <div className="space-y-3">
            {menu?.recipes.map((entry) => {
              const override = overrides.find((item) => item.originalRecipeId === entry.recipeId);
              const selectedId = override?.replacementRecipeId ?? entry.recipeId;
              const selectedRecipe = availableRecipes.find((item) => item.id === selectedId) ?? recipes.find((item) => item.id === selectedId);
              return <div key={entry.recipeId} className="grid items-center gap-3 rounded-2xl bg-slate-50 p-4 md:grid-cols-[48px_minmax(0,1fr)_180px_120px]">
                <span className={`flex size-12 items-center justify-center rounded-xl text-2xl ${selectedRecipe?.imageTone ?? "bg-slate-100"}`}>{selectedRecipe?.emoji ?? "🍽️"}</span>
                <div><p className="font-semibold text-slate-900">{selectedRecipe?.name ?? "Nepoznata receptura"}</p><p className="mt-1 text-xs text-slate-500">{guestCount * entry.servingsPerGuest} porcija</p></div>
                <Field label="Zamijeni recepturu"><Select value={selectedId} onChange={(value) => replaceRecipe(entry.recipeId, value)}>{availableRecipes.map((recipe) => <option key={recipe.id} value={recipe.id}>{recipe.name}</option>)}</Select></Field>
                <div><p className="text-xs text-slate-400">Trošak</p><p className="mt-1 font-semibold text-slate-800">{formatCurrency((selectedRecipe?.foodCost ?? 0) * guestCount)}</p></div>
              </div>;
            })}
          </div>
        </div>
      </Section>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Section title="Piće" icon={GlassWater}>
          <NumberField label="Ukupan iznos pića" value={beverageTotal} onChange={setBeverageTotal} suffix="KM" />
          <p className="mt-3 text-xs text-slate-400">Detaljne stavke pića biće povezane sa modulom pića u narednoj fazi.</p>
        </Section>
        <Section title="Avans i popust" icon={CircleDollarSign}>
          <div className="grid gap-4 sm:grid-cols-2"><NumberField label="Avans" value={advance} onChange={setAdvance} suffix="KM" /><NumberField label="Popust" value={discount} onChange={setDiscount} suffix="KM" /></div>
        </Section>
      </div>

      <Section title="Dodatne usluge" icon={Users}>
        <div className="mb-5 flex flex-wrap gap-2">{serviceTypes.map((serviceType) => <Button key={serviceType} type="button" variant="outline" onClick={() => addService(serviceType)} className="rounded-xl border-slate-200 shadow-none"><Plus className="size-4" /> {offerServiceLabels[serviceType]}</Button>)}</div>
        <div className="space-y-3">{services.map((service) => <div key={service.id} className="grid items-end gap-3 rounded-2xl bg-slate-50 p-4 md:grid-cols-[130px_1fr_110px_130px_40px]">
          <div><p className="text-xs text-slate-400">Vrsta</p><p className="mt-2 text-sm font-semibold text-slate-800">{offerServiceLabels[service.type]}</p></div>
          <Field label="Opis"><Input value={service.description} onChange={(event) => updateService(service.id, { description: event.target.value })} className={inputClass} /></Field>
          <NumberField label="Količina" value={service.quantity} onChange={(value) => updateService(service.id, { quantity: value })} />
          <NumberField label="Jedinična cijena" value={service.unitPrice} onChange={(value) => updateService(service.id, { unitPrice: value })} suffix="KM" />
          <Button type="button" variant="ghost" size="icon" onClick={() => setServices((current) => current.filter((item) => item.id !== service.id))} aria-label={`Ukloni uslugu ${service.description}`}><Trash2 className="size-4 text-slate-400" /></Button>
        </div>)}</div>
        {!services.length && <p className="rounded-2xl bg-slate-50 py-10 text-center text-sm text-slate-400">Nema dodatnih usluga.</p>}
      </Section>

      <Section title="Finansije" icon={CircleDollarSign}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Metric label="Hrana" value={formatCurrency(calculation.foodTotal)} />
          <Metric label="Piće" value={formatCurrency(calculation.beverageTotal)} />
          <Metric label="Usluge" value={formatCurrency(calculation.serviceTotal)} />
          <Metric label="Popust" value={`− ${formatCurrency(calculation.discount)}`} />
          <Metric label="Konačan iznos" value={formatCurrency(calculation.finalAmount)} emphasized />
        </div>
      </Section>

      <Section title="Napomene" icon={FileText}><Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Unesite interne napomene, uslove ponude ili posebne zahtjeve klijenta..." rows={7} className="resize-none rounded-2xl border-0 bg-slate-50 p-5 leading-7 shadow-none" /></Section>
      <div className="flex justify-end"><Badge variant="outline" className="text-slate-500">Podaci se čuvaju lokalno u ovom pregledniku</Badge></div>
      {saveSucceeded && <div role="status" aria-live="polite" className="fixed bottom-6 right-6 z-50 rounded-2xl bg-slate-950 px-5 py-4 text-sm font-medium text-white shadow-lg">Ponuda je uspješno sačuvana. Otvaram detalje...</div>}
    </form>
  );
}

const inputClass = "h-11 rounded-xl border-slate-200 bg-white shadow-none";
function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return <Card className="rounded-[22px] py-0 shadow-none ring-slate-200"><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Icon className="size-5" /></span><h2 className="text-lg font-semibold text-slate-950">{title}</h2></div>{children}</CardContent></Card>;
}
function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return <label className="space-y-2 text-sm font-medium text-slate-700"><span>{label}</span>{children}{error && <span className="block text-xs font-medium text-rose-600">{error}</span>}</label>;
}
function Select({ value, onChange, children }: { value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return <select value={value} onChange={(event) => onChange(event.target.value)} className={inputClass + " w-full px-3 text-sm text-slate-700"}>{children}</select>;
}
function NumberField({ label, value, onChange, suffix }: { label: string; value: number; onChange: (value: number) => void; suffix?: string }) {
  if (suffix === "KM") {
    return <Field label={label}><CurrencyInput value={value} onValueChange={onChange} className={inputClass} /></Field>;
  }
  return <Field label={label}><Input type="number" min={0} value={value} onChange={(event) => onChange(Math.max(0, Number(event.target.value)))} className={inputClass} /></Field>;
}
function Metric({ label, value, emphasized = false }: { label: string; value: string; emphasized?: boolean }) {
  return <div className={`rounded-2xl p-4 ${emphasized ? "bg-slate-950 text-white" : "bg-slate-50"}`}><p className={`text-xs ${emphasized ? "text-slate-400" : "text-slate-500"}`}>{label}</p><p className="mt-2 text-lg font-semibold tracking-[-0.02em]">{value}</p></div>;
}

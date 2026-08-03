"use client";

import { useState, useSyncExternalStore } from "react";
import { Building2, ImagePlus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  defaultCompanySettings,
  getCompanySettings,
  saveCompanySettings,
  subscribeCompanySettings,
} from "@/lib/company-settings-store";
import type { CompanySettings } from "@/types/company";

const SERVER_SNAPSHOT = JSON.stringify(defaultCompanySettings);

export function CompanySettingsForm() {
  const settingsJson = useSyncExternalStore(
    subscribeCompanySettings,
    () => JSON.stringify(getCompanySettings()),
    () => SERVER_SNAPSHOT,
  );
  const settings = JSON.parse(settingsJson) as CompanySettings;
  const [changes, setChanges] = useState<Partial<CompanySettings>>({});
  const draft = { ...settings, ...changes };
  const [saved, setSaved] = useState(false);

  function set<K extends keyof CompanySettings>(
    key: K,
    value: CompanySettings[K],
  ) {
    setChanges((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function handleLogo(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") set("logoUrl", reader.result);
    };
    reader.readAsDataURL(file);
  }

  function save() {
    saveCompanySettings(draft);
    setChanges({});
    setSaved(true);
  }

  return (
    <div className="space-y-7">
      <header>
        <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
          <Building2 className="size-5" />
        </div>
        <h1 className="mt-5 text-4xl font-semibold tracking-[-0.045em] text-slate-950">
          Podaci firme
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Ovi podaci se automatski koriste na ponudama, predračunima i
          fakturama.
        </p>
      </header>

      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="grid gap-5 p-6 md:grid-cols-2">
          <Field label="Naziv firme">
            <Input
              value={draft.companyName}
              onChange={(event) => set("companyName", event.target.value)}
            />
          </Field>
          <Field label="Adresa">
            <Input
              value={draft.address}
              onChange={(event) => set("address", event.target.value)}
            />
          </Field>
          <Field label="Grad">
            <Input
              value={draft.city}
              onChange={(event) => set("city", event.target.value)}
            />
          </Field>
          <Field label="Poštanski broj">
            <Input
              value={draft.postalCode}
              onChange={(event) => set("postalCode", event.target.value)}
            />
          </Field>
          <Field label="JIB">
            <Input
              value={draft.jib}
              onChange={(event) => set("jib", event.target.value)}
            />
          </Field>
          <Field label="PDV broj (opcionalno)">
            <Input
              value={draft.vatNumber}
              onChange={(event) => set("vatNumber", event.target.value)}
            />
          </Field>
          <Field label="Banka">
            <Input
              value={draft.bankName}
              onChange={(event) => set("bankName", event.target.value)}
            />
          </Field>
          <Field label="Broj računa">
            <Input
              value={draft.bankAccount}
              onChange={(event) => set("bankAccount", event.target.value)}
            />
          </Field>
          <Field label="Telefon">
            <Input
              value={draft.phone}
              onChange={(event) => set("phone", event.target.value)}
            />
          </Field>
          <Field label="Email">
            <Input
              type="email"
              value={draft.email}
              onChange={(event) => set("email", event.target.value)}
            />
          </Field>
          <Field label="Web stranica">
            <Input
              value={draft.website}
              onChange={(event) => set("website", event.target.value)}
            />
          </Field>
          <Field label="Instagram">
            <Input
              value={draft.instagram}
              onChange={(event) => set("instagram", event.target.value)}
            />
          </Field>
          <div className="space-y-3 md:col-span-2">
            <Label>Logo firme</Label>
            <div className="flex flex-col gap-4 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={draft.logoUrl}
                alt="Logo firme"
                className="size-24 rounded-full object-contain"
              />
              <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium">
                <ImagePlus className="size-4" />
                Izaberi logo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(event) => handleLogo(event.target.files?.[0])}
                />
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        {saved ? (
          <span className="text-sm font-medium text-emerald-700">
            Podaci su sačuvani.
          </span>
        ) : null}
        <Button onClick={save} className="h-11 rounded-xl px-5">
          <Save className="size-4" />
          Sačuvaj podatke
        </Button>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

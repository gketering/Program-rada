"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Plus, Save, Trash2 } from "lucide-react";
import { initialOfferActionState } from "@/app/offers/action-state";
import { createOfferAction, quickCreateOfferEventAction, updateOfferAction } from "@/app/offers/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/format-currency";
import type {
  OfferClientOption,
  OfferEventOption,
  OfferItemSection,
  OfferLineItem,
  OfferRecord,
} from "@/lib/db/repositories/offers-repository";

const sectionLabels: Record<OfferItemSection, string> = {
  GENERAL: "Opšte stavke",
  FOOD: "Hrana",
  DRINKS: "Piće",
  WAITERS: "Konobari",
  EQUIPMENT: "Oprema",
  TRANSPORT: "Transport",
};

const sectionOrder: OfferItemSection[] = ["GENERAL", "FOOD", "DRINKS", "WAITERS", "EQUIPMENT", "TRANSPORT"];

function createItem(section: OfferItemSection): OfferLineItem {
  return {
    id: crypto.randomUUID(),
    section,
    name: "",
    description: "",
    quantity: 1,
    unit: section === "WAITERS" ? "sat" : "kom",
    unitPrice: 0,
    total: 0,
  };
}

function todayInputValue() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

type OfferFormProps = {
  clients: OfferClientOption[];
  events: OfferEventOption[];
  mode?: "create" | "edit";
  initialOffer?: OfferRecord;
};

export function OfferForm({ clients, events, mode = "create", initialOffer }: OfferFormProps) {
  const router = useRouter();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [items, setItems] = useState<OfferLineItem[]>(
    initialOffer?.items.length ? initialOffer.items : [createItem("GENERAL")],
  );
  const [selectedClientId, setSelectedClientId] = useState(initialOffer?.clientId || clients[0]?.id || "");
  const [selectedEventId, setSelectedEventId] = useState(initialOffer?.eventId || "");
  const [date, setDate] = useState(initialOffer?.date ?? todayInputValue);
  const [validUntil, setValidUntil] = useState(initialOffer?.validUntil ?? todayInputValue);
  const [guestCount, setGuestCount] = useState(initialOffer?.guestCount ?? 50);
  const [discount, setDiscount] = useState(initialOffer?.discount ?? 0);
  const [advanceSuggestion, setAdvanceSuggestion] = useState(initialOffer?.advanceSuggestion ?? 0);
  const [eventName, setEventName] = useState(initialOffer?.eventName ?? "");
  const [eventDialogOpen, setEventDialogOpen] = useState(false);

  const [createState, createAction] = useActionState(
    mode === "edit" ? updateOfferAction : createOfferAction,
    initialOfferActionState,
  );
  const [quickEventState, quickEventAction] = useActionState(quickCreateOfferEventAction, initialOfferActionState);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => !selectedClientId || event.clientId === selectedClientId);
  }, [events, selectedClientId]);

  const totals = useMemo(() => {
    const subtotal = Number(items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0).toFixed(2));
    const total = Number(Math.max(0, subtotal - discount).toFixed(2));
    const suggestedAdvance = Number((total * 0.3).toFixed(2));
    const appliedAdvance = advanceSuggestion > 0 ? advanceSuggestion : suggestedAdvance;
    const remaining = Number(Math.max(0, total - appliedAdvance).toFixed(2));

    return {
      subtotal,
      total,
      suggestedAdvance,
      appliedAdvance,
      remaining,
    };
  }, [advanceSuggestion, discount, items]);

  useEffect(() => {
    if (!selectedEventId) return;
    const event = filteredEvents.find((item) => item.id === selectedEventId);
    if (!event) {
      queueMicrotask(() => setSelectedEventId(""));
      return;
    }

    queueMicrotask(() => {
      setGuestCount(event.guestCount > 0 ? event.guestCount : guestCount);
      setEventName(event.name);
    });
  }, [filteredEvents, guestCount, selectedEventId]);

  useEffect(() => {
    if (!createState.message) return;

    pushToast(setToasts, {
      tone: createState.ok ? "success" : "error",
      title: createState.ok ? (mode === "edit" ? "Ponuda je ažurirana" : "Ponuda je sačuvana") : "Čuvanje nije uspjelo",
      description: createState.message,
    });

    if (createState.ok && createState.offerId) {
      router.push(`/offers/${createState.offerId}`);
      router.refresh();
    }
  }, [createState, mode, router]);

  useEffect(() => {
    if (!quickEventState.message) return;

    pushToast(setToasts, {
      tone: quickEventState.ok ? "success" : "error",
      title: quickEventState.ok ? "Događaj je kreiran" : "Kreiranje nije uspjelo",
      description: quickEventState.message,
    });

    if (quickEventState.ok && quickEventState.eventId) {
      queueMicrotask(() => {
        setSelectedEventId(quickEventState.eventId ?? "");
        setEventDialogOpen(false);
      });
      router.refresh();
    }
  }, [quickEventState, router]);

  function addItem(section: OfferItemSection) {
    setItems((current) => [...current, createItem(section)]);
  }

  function updateItem(id: string, patch: Partial<OfferLineItem>) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));
  }

  function removeItem(id: string) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  const grouped = useMemo(() => {
    return sectionOrder.map((section) => ({
      section,
      items: items.filter((item) => item.section === section),
    }));
  }, [items]);

  return (
    <>
      <form action={createAction} className="space-y-4 sm:space-y-6">
        {mode === "edit" && initialOffer ? <input type="hidden" name="id" value={initialOffer.id} /> : null}
        {mode === "edit" && initialOffer ? <input type="hidden" name="status" value={initialOffer.status === "Isteklo" ? "Poslano" : initialOffer.status} /> : null}
        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-slate-950">Korak 1 i 2: Klijent i događaj</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Klijent" required>
                <select
                  name="clientId"
                  value={selectedClientId}
                  onChange={(event) => {
                    setSelectedClientId(event.target.value);
                    setSelectedEventId("");
                  }}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  required
                >
                  <option value="" disabled>Odaberite klijenta</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}{client.company ? ` (${client.company})` : ""}
                    </option>
                  ))}
                </select>
                <FieldError errors={createState.fieldErrors} name="clientId" />
              </Field>
              <Field label="Događaj">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    name="eventId"
                    value={selectedEventId}
                    onChange={(event) => {
                      setSelectedEventId(event.target.value);
                      if (!event.target.value) setEventName("");
                    }}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="">Nije povezan događaj</option>
                    {filteredEvents.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.name} ({formatDate(event.date)})
                      </option>
                    ))}
                  </select>
                  <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => setEventDialogOpen(true)} disabled={!selectedClientId}>
                    <Plus className="size-4" />
                    Novi
                  </Button>
                </div>
              </Field>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-slate-950">Opšti podaci</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Field label="Datum" required>
                <Input type="date" name="date" value={date} onChange={(event) => setDate(event.target.value)} required />
                <FieldError errors={createState.fieldErrors} name="date" />
              </Field>
              <Field label="Važi do" required>
                <Input type="date" name="validUntil" value={validUntil} onChange={(event) => setValidUntil(event.target.value)} required />
                <FieldError errors={createState.fieldErrors} name="validUntil" />
              </Field>
              <Field label="Broj osoba" required>
                <Input type="number" min="1" name="guestCount" value={String(guestCount)} onChange={(event) => setGuestCount(Math.max(1, Number(event.target.value) || 1))} required />
                <FieldError errors={createState.fieldErrors} name="guestCount" />
              </Field>
              <Field label="Popust (KM)">
                <Input type="number" min="0" step="0.01" name="discount" value={String(discount)} onChange={(event) => setDiscount(Math.max(0, Number(event.target.value) || 0))} />
                <FieldError errors={createState.fieldErrors} name="discount" />
              </Field>
              <Field label="Predlog avansa (KM)">
                <Input type="number" min="0" step="0.01" name="advanceSuggestion" value={String(advanceSuggestion)} onChange={(event) => setAdvanceSuggestion(Math.max(0, Number(event.target.value) || 0))} />
                <p className="text-xs text-slate-500">Predlog (30%): {formatCurrency(totals.suggestedAdvance)}</p>
                <FieldError errors={createState.fieldErrors} name="advanceSuggestion" />
              </Field>
              <Field label="Naziv događaja (rezerva)">
                <Input name="eventName" value={eventName} onChange={(event) => setEventName(event.target.value)} placeholder="Unesite naziv ako događaj nije izabran" />
              </Field>
            </div>
            <Field label="Napomene">
              <Textarea name="notes" rows={4} placeholder="Unesite napomene ponude..." />
              <FieldError errors={createState.fieldErrors} name="notes" />
            </Field>
          </CardContent>
        </Card>

        {grouped.map((group) => (
          <Card key={group.section} className="rounded-xl border bg-white py-0 shadow-sm">
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-950">{sectionLabels[group.section]}</h2>
                <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => addItem(group.section)}>
                  <Plus className="size-4" />
                  Dodaj stavku
                </Button>
              </div>

              {group.items.length === 0 ? (
                <p className="rounded-xl border border-dashed p-6 text-sm text-slate-500">Nema stavki u ovoj sekciji.</p>
              ) : (
                <div className="space-y-3">
                  {group.items.map((item) => {
                    const lineTotal = Number((item.quantity * item.unitPrice).toFixed(2));

                    return (
                      <div key={item.id} className="grid gap-3 rounded-xl border bg-slate-50 p-4 md:grid-cols-12 md:items-end">
                        <div className="md:col-span-3">
                          <Label>Naziv</Label>
                          <Input value={item.name} onChange={(event) => updateItem(item.id, { name: event.target.value })} />
                        </div>
                        <div className="md:col-span-3">
                          <Label>Opis</Label>
                          <Input value={item.description} onChange={(event) => updateItem(item.id, { description: event.target.value })} />
                        </div>
                        <div className="md:col-span-1">
                          <Label>Količina</Label>
                          <Input type="number" min="0.01" step="0.01" value={String(item.quantity)} onChange={(event) => updateItem(item.id, { quantity: Math.max(0.01, Number(event.target.value) || 0.01) })} />
                        </div>
                        <div className="md:col-span-1">
                          <Label>Jedinica</Label>
                          <Input value={item.unit} onChange={(event) => updateItem(item.id, { unit: event.target.value })} />
                        </div>
                        <div className="md:col-span-2">
                          <Label>Jedinična cijena</Label>
                          <Input type="number" min="0" step="0.01" value={String(item.unitPrice)} onChange={(event) => updateItem(item.id, { unitPrice: Math.max(0, Number(event.target.value) || 0) })} />
                        </div>
                        <div className="md:col-span-1">
                          <Label>Ukupno</Label>
                          <Input value={formatCurrency(lineTotal)} readOnly />
                        </div>
                        <div className="md:col-span-1">
                          <Button type="button" variant="ghost" size="icon" className="h-10 w-full md:w-10" onClick={() => removeItem(item.id)}>
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        <input type="hidden" name="itemsJson" value={JSON.stringify(items)} />
        <FieldError errors={createState.fieldErrors} name="items" />
        <FieldError errors={createState.fieldErrors} name="itemsJson" />

        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-slate-950">Rezime</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Metric label="Subtotal" value={formatCurrency(totals.subtotal)} />
              <Metric label="Popust" value={formatCurrency(discount)} />
              <Metric label="Ukupno" value={formatCurrency(totals.total)} emphasized />
              <Metric label="Avans" value={formatCurrency(totals.appliedAdvance)} />
              <Metric label="Preostalo" value={formatCurrency(totals.remaining)} />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => router.push("/offers")}>Otkaži</Button>
          <SubmitButton className="w-full sm:w-auto">
            <Save className="size-4" />
            {mode === "edit" ? "Sačuvaj izmjene" : "Sačuvaj ponudu"}
          </SubmitButton>
        </div>
      </form>

      <Dialog open={eventDialogOpen} onOpenChange={setEventDialogOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Brzo kreiranje događaja</DialogTitle>
            <DialogDescription>Kreirajte događaj bez napuštanja forme ponude.</DialogDescription>
          </DialogHeader>
          <form action={quickEventAction} className="space-y-4">
            <input type="hidden" name="clientId" value={selectedClientId} />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Naziv događaja" required>
                <Input name="name" required />
                <FieldError errors={quickEventState.fieldErrors} name="name" />
              </Field>
              <Field label="Datum" required>
                <Input type="date" name="date" defaultValue={date} required />
                <FieldError errors={quickEventState.fieldErrors} name="date" />
              </Field>
              <Field label="Lokacija">
                <Input name="location" />
                <FieldError errors={quickEventState.fieldErrors} name="location" />
              </Field>
              <Field label="Broj osoba" required>
                <Input type="number" name="guestCount" min="1" defaultValue={String(guestCount)} required />
                <FieldError errors={quickEventState.fieldErrors} name="guestCount" />
              </Field>
            </div>
            <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <SubmitButton className="w-full sm:w-auto">Sačuvaj događaj</SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ToastViewport>
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast}
            onClose={() => setToasts((current) => current.filter((item) => item.id !== toast.id))}
          />
        ))}
      </ToastViewport>
    </>
  );
}

function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="space-y-2 text-sm font-medium text-slate-700">
      <span>{label}{required ? " *" : ""}</span>
      {children}
    </label>
  );
}

function FieldError({
  errors,
  name,
}: {
  errors: Record<string, string[]> | undefined;
  name: string;
}) {
  const message = errors?.[name]?.[0];
  if (!message) return null;
  return <p className="text-xs font-medium text-rose-600">{message}</p>;
}

function Metric({ label, value, emphasized }: { label: string; value: string; emphasized?: boolean }) {
  return (
    <div className={`rounded-xl p-4 ${emphasized ? "bg-slate-950 text-white" : "bg-slate-50"}`}>
      <p className={`text-xs ${emphasized ? "text-slate-300" : "text-slate-500"}`}>{label}</p>
      <p className="mt-2 text-lg font-semibold">{value}</p>
    </div>
  );
}

function SubmitButton({ children, className }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" className={className} disabled={pending}>
      {pending ? "Čuvanje..." : children}
    </Button>
  );
}

function pushToast(
  setToasts: React.Dispatch<React.SetStateAction<ToastMessage[]>>,
  toast: Omit<ToastMessage, "id">,
) {
  const id = crypto.randomUUID();
  setToasts((current) => [...current, { ...toast, id }]);
  window.setTimeout(() => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, 3500);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("sr-Latn-RS", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

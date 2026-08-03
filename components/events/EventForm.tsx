"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Plus, Save, Trash2 } from "lucide-react";
import { initialEventActionState } from "@/app/events/action-state";
import {
  createEventAction,
  quickCreateClientAction,
  updateEventAction,
} from "@/app/events/actions";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import type { EventClientOption, EventMenuOption } from "@/lib/db/repositories/events-repository";
import type { CateringEvent, EventStatus, EventType } from "@/types/event";

const statuses: EventStatus[] = [
  "Ponuda",
  "Čeka avans",
  "Avans primljen",
  "Potvrđeno",
  "U toku",
  "Završeno",
  "Otkazano",
];

const eventTypes: EventType[] = [
  "Svadba",
  "Krštenje",
  "Rođendan",
  "Firma",
  "Privatni događaj",
  "Slava",
  "Ostalo",
];

type EventMenuRow = {
  menuId: string;
  guestCount: string;
};

type EventFormProps = {
  clients: EventClientOption[];
  menuOptions: EventMenuOption[];
  event?: CateringEvent;
};

function createEmptyMenuRow(): EventMenuRow {
  return { menuId: "", guestCount: "1" };
}

export function EventForm({ clients, menuOptions, event }: EventFormProps) {
  const router = useRouter();
  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [advancePayment, setAdvancePayment] = useState(String(event?.advancePaid ?? 0));
  const [guestCount, setGuestCount] = useState(String(event?.guestCount ?? ""));
  const [menuRows, setMenuRows] = useState<EventMenuRow[]>(() => {
    if (event?.menus?.length) {
      return event.menus.map((menu) => ({
        menuId: menu.menuId ?? "",
        guestCount: String(menu.guestCount),
      }));
    }

    return [createEmptyMenuRow()];
  });

  const [eventState, eventAction] = useActionState(
    event ? updateEventAction : createEventAction,
    initialEventActionState,
  );
  const [clientState, clientAction] = useActionState(
    quickCreateClientAction,
    initialEventActionState,
  );

  const menuLookup = useMemo(() => {
    const map = new Map<string, EventMenuOption>();
    for (const menu of menuOptions) {
      map.set(menu.id, menu);
    }

    for (const historicalMenu of event?.menus ?? []) {
      if (historicalMenu.menuId && !map.has(historicalMenu.menuId)) {
        map.set(historicalMenu.menuId, {
          id: historicalMenu.menuId,
          code: historicalMenu.menuCode,
          name: `${historicalMenu.menuName} (istorijski zapis)`,
          type: historicalMenu.menuType,
          pricePerPerson: historicalMenu.pricePerGuest,
          foodCostPerGuest: historicalMenu.foodCostPerGuest,
        });
      }
    }

    return map;
  }, [event?.menus, menuOptions]);

  const calculatedValues = useMemo(() => {
    return menuRows.reduce(
      (summary, row) => {
        const guestCount = Number(row.guestCount || 0);
        const menu = row.menuId ? menuLookup.get(row.menuId) : undefined;
        if (!menu || guestCount <= 0) return summary;

        summary.totalGuests += guestCount;
        summary.totalSellingValue += menu.pricePerPerson * guestCount;
        summary.totalFoodCost += menu.foodCostPerGuest * guestCount;
        return summary;
      },
      {
        totalGuests: 0,
        totalSellingValue: 0,
        totalFoodCost: 0,
      },
    );
  }, [menuLookup, menuRows]);

  const expectedGrossProfit = calculatedValues.totalSellingValue - calculatedValues.totalFoodCost;
  const foodCostPercent = calculatedValues.totalSellingValue > 0
    ? (calculatedValues.totalFoodCost / calculatedValues.totalSellingValue) * 100
    : 0;
  const remainingAmount = Math.max(0, calculatedValues.totalSellingValue - Number(advancePayment || 0));
  const guestCountNumber = Number(guestCount || 0);
  const hasMenuAssignments = menuRows.some((row) => row.menuId);
  const guestCountMismatch = hasMenuAssignments
    && guestCountNumber > 0
    && calculatedValues.totalGuests !== guestCountNumber;

  const serializedMenuAssignments = useMemo(() => JSON.stringify(
    menuRows
      .filter((row) => row.menuId)
      .map((row) => ({
        menuId: row.menuId,
        guestCount: Number(row.guestCount || 0),
      })),
  ), [menuRows]);

  useEffect(() => {
    if (!eventState.message) return;

    pushToast(setToasts, {
      tone: eventState.ok ? "success" : "error",
      title: eventState.ok ? "Događaj je sačuvan" : "Čuvanje nije uspjelo",
      description: eventState.message,
    });

    if (eventState.ok && eventState.eventId) {
      router.push(`/events/${eventState.eventId}`);
      router.refresh();
    }
  }, [eventState, router]);

  useEffect(() => {
    if (!clientState.message) return;

    pushToast(setToasts, {
      tone: clientState.ok ? "success" : "error",
      title: clientState.ok ? "Klijent je kreiran" : "Kreiranje klijenta nije uspjelo",
      description: clientState.message,
    });

    if (clientState.ok) {
      queueMicrotask(() => setIsClientDialogOpen(false));
      router.refresh();
    }
  }, [clientState, router]);

  function updateMenuRow(index: number, patch: Partial<EventMenuRow>) {
    setMenuRows((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row));
  }

  function addMenuRow() {
    setMenuRows((current) => [...current, createEmptyMenuRow()]);
  }

  function removeMenuRow(index: number) {
    setMenuRows((current) => current.length === 1 ? current : current.filter((_, rowIndex) => rowIndex !== index));
  }

  function getOptionsForRow(currentMenuId: string) {
    const usedMenuIds = new Set(menuRows.filter((row) => row.menuId).map((row) => row.menuId));
    return [...menuLookup.values()].filter((menu) => menu.id === currentMenuId || !usedMenuIds.has(menu.id));
  }

  return (
    <>
      <form action={eventAction} className="space-y-4 sm:space-y-6">
        {event ? <input type="hidden" name="id" value={event.id} /> : null}
        <input type="hidden" name="menuAssignments" value={serializedMenuAssignments} readOnly />

        <Section title="Klijent">
          <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
            <Field label="Postojeći klijent" required>
              <select
                name="clientId"
                defaultValue={event?.clientId ?? ""}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                required
              >
                <option value="" disabled>
                  Odaberite klijenta
                </option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}{client.company ? ` (${client.company})` : ""}
                  </option>
                ))}
              </select>
              <FieldError errors={eventState.fieldErrors} name="clientId" />
            </Field>

            <Button type="button" variant="outline" className="h-10 w-full md:w-auto" onClick={() => setIsClientDialogOpen(true)}>
              <Plus className="size-4" />
              Brzi unos klijenta
            </Button>
          </div>
        </Section>

        <Section title="Događaj">
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Naziv događaja">
              <Input name="name" defaultValue={event?.name ?? ""} />
              <FieldError errors={eventState.fieldErrors} name="name" />
            </Field>
            <Field label="Tip događaja">
              <select name="type" defaultValue={event?.type ?? ""} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                <option value="">Nije definisano</option>
                {eventTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
              <FieldError errors={eventState.fieldErrors} name="type" />
            </Field>
            <Field label="Status">
              <select name="status" defaultValue={event?.status ?? "Ponuda"} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
              <FieldError errors={eventState.fieldErrors} name="status" />
            </Field>
            <Field label="Datum" required>
              <Input type="date" name="date" defaultValue={event?.date ?? ""} required />
              <FieldError errors={eventState.fieldErrors} name="date" />
            </Field>
            <Field label="Početak">
              <Input type="time" name="startTime" defaultValue={event?.startTime ?? ""} />
              <FieldError errors={eventState.fieldErrors} name="startTime" />
            </Field>
            <Field label="Kraj">
              <Input type="time" name="endTime" defaultValue={event?.endTime ?? ""} />
              <FieldError errors={eventState.fieldErrors} name="endTime" />
            </Field>
          </div>
        </Section>

        <Section title="Lokacija">
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Naziv lokacije">
              <Input name="venueName" defaultValue={event?.venueName ?? event?.location ?? ""} />
              <FieldError errors={eventState.fieldErrors} name="venueName" />
            </Field>
            <Field label="Adresa">
              <Input name="address" defaultValue={event?.address ?? ""} />
              <FieldError errors={eventState.fieldErrors} name="address" />
            </Field>
            <Field label="Grad">
              <Input name="city" defaultValue={event?.city ?? ""} />
              <FieldError errors={eventState.fieldErrors} name="city" />
            </Field>
          </div>
        </Section>

        <Section title="Meniji">
          <div className="space-y-4">
            {menuRows.map((row, index) => {
              const selectedMenu = row.menuId ? menuLookup.get(row.menuId) : null;
              return (
                <div key={`${row.menuId || "empty"}-${index}`} className="grid gap-4 rounded-xl border border-slate-200 p-4 md:grid-cols-[minmax(0,1.5fr)_180px_44px] md:items-end">
                  <Field label="Meni">
                    <select
                      value={row.menuId}
                      onChange={(eventValue) => updateMenuRow(index, { menuId: eventValue.target.value })}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    >
                      <option value="">Odaberite meni</option>
                      {getOptionsForRow(row.menuId).map((menu) => (
                        <option key={menu.id} value={menu.id}>
                          {menu.code} · {menu.name}
                        </option>
                      ))}
                    </select>
                    {selectedMenu ? <p className="text-xs text-slate-500">{selectedMenu.type} · {formatCurrency(selectedMenu.pricePerPerson)} KM po gostu</p> : null}
                  </Field>
                  <Field label="Broj gostiju po meniju">
                    <Input
                      type="number"
                      min="1"
                      value={row.guestCount}
                      onChange={(eventValue) => updateMenuRow(index, { guestCount: eventValue.target.value })}
                    />
                  </Field>
                  <Button type="button" variant="ghost" size="icon" className="h-10 w-full rounded-xl md:w-10" onClick={() => removeMenuRow(index)} disabled={menuRows.length === 1}>
                    <Trash2 className="size-4 text-slate-400" />
                  </Button>
                </div>
              );
            })}

            <FieldError errors={eventState.fieldErrors} name="menuAssignments" />

            <Button type="button" variant="outline" className="h-10 w-full md:w-auto" onClick={addMenuRow}>
              <Plus className="size-4" />
              Dodaj meni
            </Button>
          </div>
        </Section>

        <Section title="Gosti i finansije">
          <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
            <Field label="Ukupno gostiju">
              <Input
                type="number"
                min="0"
                name="guestCount"
                value={guestCount}
                onChange={(eventValue) => setGuestCount(eventValue.target.value)}
              />
              <FieldError errors={eventState.fieldErrors} name="guestCount" />
            </Field>
            <Field label="Ukupna prodajna vrijednost (KM)">
              <Input type="number" min="0" step="0.01" name="totalAmount" value={String(calculatedValues.totalSellingValue.toFixed(2))} readOnly />
              <FieldError errors={eventState.fieldErrors} name="totalAmount" />
            </Field>
            <Field label="Ukupan food cost (KM)">
              <Input type="number" min="0" step="0.01" value={String(calculatedValues.totalFoodCost.toFixed(2))} readOnly />
            </Field>
            <Field label="Očekivana bruto dobit">
              <Input type="number" min="0" step="0.01" value={String(expectedGrossProfit.toFixed(2))} readOnly />
            </Field>
            <Field label="Food cost %">
              <Input type="text" value={`${foodCostPercent.toFixed(1)}%`} readOnly />
            </Field>
            <Field label="Avans (KM)">
              <Input type="number" min="0" step="0.01" name="advancePayment" value={advancePayment} onChange={(eventValue) => setAdvancePayment(eventValue.target.value)} />
              <FieldError errors={eventState.fieldErrors} name="advancePayment" />
            </Field>
          </div>
          {guestCountMismatch ? (
            <p className="text-sm text-amber-700">
              Upozorenje: zbir gostiju po menijima je {calculatedValues.totalGuests}, a broj gostiju na događaju je {guestCountNumber}.
            </p>
          ) : null}
          <p className="text-sm text-slate-500">Preostali iznos: <strong className="text-slate-900">{formatCurrency(remainingAmount)} KM</strong></p>
        </Section>

        <Section title="Usluge">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <CheckField name="serviceFood" label="Hrana" defaultChecked={Boolean(event?.services?.food)} />
            <CheckField name="serviceDrinks" label="Piće" defaultChecked={Boolean(event?.services?.drinks)} />
            <CheckField name="serviceWaiters" label="Konobari" defaultChecked={Boolean(event?.services?.waiters)} />
            <CheckField name="serviceEquipment" label="Oprema" defaultChecked={Boolean(event?.services?.equipment)} />
            <CheckField name="serviceDelivery" label="Dostava" defaultChecked={Boolean(event?.services?.delivery)} />
          </div>
        </Section>

        <Section title="Napomene">
          <Field label="Operativne napomene" wide>
            <Textarea name="notes" rows={8} defaultValue={event?.notes ?? ""} />
            <FieldError errors={eventState.fieldErrors} name="notes" />
          </Field>
        </Section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => router.back()}>
            Otkaži
          </Button>
          <SubmitButton className="w-full sm:w-auto">
            <Save className="size-4" />
            {event ? "Sačuvaj izmjene" : "Sačuvaj događaj"}
          </SubmitButton>
        </div>
      </form>

      <Dialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Brzi unos klijenta</DialogTitle>
            <DialogDescription>Unesite osnovne podatke i sačuvajte novog klijenta.</DialogDescription>
          </DialogHeader>

          <form action={clientAction} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Naziv klijenta" required>
                <Input name="name" required />
                <FieldError errors={clientState.fieldErrors} name="name" />
              </Field>
              <Field label="Kontakt osoba">
                <Input name="contactPerson" />
                <FieldError errors={clientState.fieldErrors} name="contactPerson" />
              </Field>
              <Field label="Telefon">
                <Input name="phone" />
                <FieldError errors={clientState.fieldErrors} name="phone" />
              </Field>
              <Field label="Email">
                <Input name="email" type="email" />
                <FieldError errors={clientState.fieldErrors} name="email" />
              </Field>
              <Field label="Adresa">
                <Input name="address" />
                <FieldError errors={clientState.fieldErrors} name="address" />
              </Field>
              <Field label="Grad">
                <Input name="city" />
                <FieldError errors={clientState.fieldErrors} name="city" />
              </Field>
              <Field label="JIB/PIB">
                <Input name="jibPib" />
                <FieldError errors={clientState.fieldErrors} name="jibPib" />
              </Field>
              <Field label="Napomena" wide>
                <Textarea rows={3} name="notes" />
                <FieldError errors={clientState.fieldErrors} name="notes" />
              </Field>
            </div>

            {clientState.message && !clientState.ok ? (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{clientState.message}</p>
            ) : null}

            <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <SubmitButton className="w-full sm:w-auto">Sačuvaj klijenta</SubmitButton>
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="rounded-xl border bg-white py-0 shadow-sm">
      <CardContent className="space-y-4 p-6">
        <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
        {children}
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  children,
  required,
  wide,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
  wide?: boolean;
}) {
  return (
    <div className={`space-y-2 ${wide ? "md:col-span-2" : ""}`}>
      <Label>
        {label}
        {required ? <span className="text-rose-600"> *</span> : null}
      </Label>
      {children}
    </div>
  );
}

function FieldError({
  errors,
  name,
}: {
  errors?: Record<string, string[]>;
  name: string;
}) {
  const message = errors?.[name]?.[0];
  if (!message) return null;
  return <p className="text-xs text-rose-700">{message}</p>;
}

function CheckField({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700">
      <input name={name} type="checkbox" defaultChecked={defaultChecked} />
      {label}
    </label>
  );
}

function SubmitButton({ children, className }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className={className} disabled={pending}>
      {children}
      {pending ? " Čuvanje..." : null}
    </Button>
  );
}

function pushToast(
  setToasts: React.Dispatch<React.SetStateAction<ToastMessage[]>>,
  input: Omit<ToastMessage, "id">,
) {
  const id = `${Date.now()}-${Math.random()}`;
  setToasts((current) => [...current, { id, ...input }]);
  setTimeout(() => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, 3800);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("sr-Latn-RS", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

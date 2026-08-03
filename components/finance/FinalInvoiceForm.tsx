"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  createFinalInvoiceAction,
  updateFinalInvoiceAction,
} from "@/app/finance/reports/actions";
import type {
  FinalInvoiceCreateOptions,
  FinalInvoiceRecord,
  FinalInvoiceSource,
} from "@/lib/db/repositories/final-invoices-repository";
import { formatCurrency } from "@/lib/format-currency";

type FormMode = "create" | "edit";

type Props = {
  mode: FormMode;
  options: FinalInvoiceCreateOptions;
  initial?: FinalInvoiceRecord;
};

type FormState = {
  sourceType: FinalInvoiceSource;
  clientId: string;
  eventId: string;
  offerId: string;
  advanceInvoiceId: string;
  issueDate: string;
  dueDate: string;
  serviceDescription: string;
  totalAmount: string;
  advancePaid: string;
  notes: string;
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function plusDaysIso(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function inferInitialSource(initial?: FinalInvoiceRecord): FinalInvoiceSource {
  if (!initial) return "client";
  if (initial.advanceInvoiceId) return "advance";
  if (initial.offerId) return "offer";
  if (initial.eventId) return "event";
  return "client";
}

export function FinalInvoiceForm({ mode, options, initial }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [state, setState] = useState<FormState>({
    sourceType: inferInitialSource(initial),
    clientId: initial?.clientId ?? "",
    eventId: initial?.eventId ?? "",
    offerId: initial?.offerId ?? "",
    advanceInvoiceId: initial?.advanceInvoiceId ?? "",
    issueDate: initial?.issueDate ?? todayIso(),
    dueDate: initial?.dueDate ?? plusDaysIso(7),
    serviceDescription: initial?.serviceDescription ?? "",
    totalAmount: String(initial?.totalAmount ?? 0),
    advancePaid: String(initial?.advancePaid ?? 0),
    notes: initial?.notes ?? "",
  });

  const selectedClient = useMemo(
    () => options.clients.find((client) => client.id === state.clientId),
    [options.clients, state.clientId],
  );

  const remainingAmount = useMemo(() => {
    const total = Number(state.totalAmount) || 0;
    const advance = Number(state.advancePaid) || 0;
    return Math.max(0, total - advance);
  }, [state.totalAmount, state.advancePaid]);

  function setSourceType(sourceType: FinalInvoiceSource) {
    setState((prev) => ({
      ...prev,
      sourceType,
      eventId: "",
      offerId: "",
      advanceInvoiceId: "",
      serviceDescription: prev.serviceDescription,
      totalAmount: prev.totalAmount,
      advancePaid: prev.advancePaid,
    }));
    setFieldErrors({});
  }

  function applyEvent(eventId: string) {
    const selected = options.events.find((event) => event.id === eventId);
    setState((prev) => ({
      ...prev,
      eventId,
      clientId: selected?.clientId ?? prev.clientId,
      totalAmount: selected ? String(selected.totalAmount) : prev.totalAmount,
      advancePaid: selected ? String(selected.advancePaid) : prev.advancePaid,
      serviceDescription: selected ? `Usluga za događaj ${selected.name}` : prev.serviceDescription,
    }));
  }

  function applyOffer(offerId: string) {
    const selected = options.offers.find((offer) => offer.id === offerId);
    setState((prev) => ({
      ...prev,
      offerId,
      eventId: selected?.eventId ?? prev.eventId,
      clientId: selected?.clientId ?? prev.clientId,
      totalAmount: selected ? String(selected.totalAmount) : prev.totalAmount,
      advancePaid: "0",
      serviceDescription: selected?.serviceDescription ?? prev.serviceDescription,
    }));
  }

  function applyAdvance(advanceInvoiceId: string) {
    const selected = options.advances.find((advance) => advance.id === advanceInvoiceId);
    setState((prev) => ({
      ...prev,
      advanceInvoiceId,
      offerId: selected?.offerId ?? prev.offerId,
      eventId: selected?.eventId ?? prev.eventId,
      clientId: selected?.clientId ?? prev.clientId,
      totalAmount: selected ? String(selected.totalAmount) : prev.totalAmount,
      advancePaid: selected ? String(selected.advancePaid) : prev.advancePaid,
      serviceDescription: selected
        ? `Konačna faktura po predračunu ${selected.number}`
        : prev.serviceDescription,
    }));
  }

  function submit() {
    setFieldErrors({});

    const payload = {
      id: initial?.id,
      sourceType: state.sourceType,
      clientId: state.clientId,
      eventId: state.eventId,
      offerId: state.offerId,
      advanceInvoiceId: state.advanceInvoiceId,
      issueDate: state.issueDate,
      dueDate: state.dueDate,
      serviceDescription: state.serviceDescription,
      totalAmount: Number(state.totalAmount) || 0,
      advancePaid: Number(state.advancePaid) || 0,
      notes: state.notes,
      status: initial?.status,
    };

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createFinalInvoiceAction(payload)
          : await updateFinalInvoiceAction(payload);

      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        pushToast(setToasts, {
          tone: "error",
          title: "Čuvanje nije uspjelo",
          description: result.message,
        });
        return;
      }

      pushToast(setToasts, {
        tone: "success",
        title: mode === "create" ? "Faktura je kreirana" : "Faktura je ažurirana",
        description: result.message,
      });
      router.push(`/finance/reports/${result.data.id}`);
      router.refresh();
    });
  }

  return (
    <>
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {mode === "create" ? "Nova faktura" : "Izmjena fakture"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Kreiranje i uređivanje faktura sa više izvora (događaj, ponuda, predračun, ručno).
          </p>
        </div>

      <Card>
        <CardHeader>
          <CardTitle>Podaci fakture</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            <Label>Izvor</Label>
            <Select
              value={state.sourceType}
              onValueChange={(value) => setSourceType((value ?? "client") as FinalInvoiceSource)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="client">Ručno</SelectItem>
                <SelectItem value="event">Događaj</SelectItem>
                <SelectItem value="offer">Ponuda</SelectItem>
                <SelectItem value="advance">Predračun</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 lg:col-span-4">
            <Label htmlFor="issueDate">Datum izdavanja</Label>
            <Input
              id="issueDate"
              type="date"
              value={state.issueDate}
              onChange={(event) => setState((prev) => ({ ...prev, issueDate: event.target.value }))}
            />
            {fieldErrors.issueDate ? <p className="text-xs text-destructive">{fieldErrors.issueDate}</p> : null}
          </div>

          <div className="space-y-2 lg:col-span-4">
            <Label htmlFor="dueDate">Datum dospijeća</Label>
            <Input
              id="dueDate"
              type="date"
              value={state.dueDate}
              onChange={(event) => setState((prev) => ({ ...prev, dueDate: event.target.value }))}
            />
            {fieldErrors.dueDate ? <p className="text-xs text-destructive">{fieldErrors.dueDate}</p> : null}
          </div>

          <div className="space-y-2 lg:col-span-6">
            <Label>Klijent</Label>
            <Select
              value={state.clientId}
              onValueChange={(clientId) =>
                setState((prev) => ({ ...prev, clientId: clientId ?? "" }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Izaberite klijenta" />
              </SelectTrigger>
              <SelectContent>
                {options.clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedClient ? (
              <p className="text-xs text-muted-foreground">Firma: {selectedClient.company || "Nije uneseno"}</p>
            ) : null}
            {fieldErrors.clientId ? <p className="text-xs text-destructive">{fieldErrors.clientId}</p> : null}
          </div>

          {state.sourceType === "event" ? (
            <div className="space-y-2 lg:col-span-6">
              <Label>Događaj</Label>
              <Select value={state.eventId} onValueChange={(value) => applyEvent(value ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Izaberite događaj" />
                </SelectTrigger>
                <SelectContent>
                  {options.events.map((event) => (
                    <SelectItem key={event.id} value={event.id}>
                      {event.name} ({event.clientName})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          {state.sourceType === "offer" ? (
            <div className="space-y-2 lg:col-span-6">
              <Label>Ponuda</Label>
              <Select value={state.offerId} onValueChange={(value) => applyOffer(value ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Izaberite ponudu" />
                </SelectTrigger>
                <SelectContent>
                  {options.offers.map((offer) => (
                    <SelectItem key={offer.id} value={offer.id}>
                      {offer.number} ({offer.clientName})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          {state.sourceType === "advance" ? (
            <div className="space-y-2 lg:col-span-6">
              <Label>Predračun</Label>
              <Select
                value={state.advanceInvoiceId}
                onValueChange={(value) => applyAdvance(value ?? "")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Izaberite predračun" />
                </SelectTrigger>
                <SelectContent>
                  {options.advances.map((advance) => (
                    <SelectItem key={advance.id} value={advance.id}>
                      {advance.number} ({advance.clientName})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          <div className="space-y-2 lg:col-span-12">
            <Label htmlFor="serviceDescription">Opis usluge</Label>
            <Textarea
              id="serviceDescription"
              rows={3}
              value={state.serviceDescription}
              onChange={(event) =>
                setState((prev) => ({ ...prev, serviceDescription: event.target.value }))
              }
              placeholder="Kratak opis usluge koja se fakturiše"
            />
            {fieldErrors.serviceDescription ? (
              <p className="text-xs text-destructive">{fieldErrors.serviceDescription}</p>
            ) : null}
          </div>

          <div className="space-y-2 lg:col-span-4">
            <Label htmlFor="totalAmount">Ukupan iznos</Label>
            <Input
              id="totalAmount"
              type="number"
              min="0"
              step="0.01"
              value={state.totalAmount}
              onChange={(event) => setState((prev) => ({ ...prev, totalAmount: event.target.value }))}
            />
            {fieldErrors.totalAmount ? <p className="text-xs text-destructive">{fieldErrors.totalAmount}</p> : null}
          </div>

          <div className="space-y-2 lg:col-span-4">
            <Label htmlFor="advancePaid">Uplaćen avans</Label>
            <Input
              id="advancePaid"
              type="number"
              min="0"
              step="0.01"
              value={state.advancePaid}
              onChange={(event) => setState((prev) => ({ ...prev, advancePaid: event.target.value }))}
            />
            {fieldErrors.advancePaid ? <p className="text-xs text-destructive">{fieldErrors.advancePaid}</p> : null}
          </div>

          <div className="space-y-2 lg:col-span-4">
            <Label>Preostalo za naplatu</Label>
            <div className="rounded-md border bg-muted px-3 py-2 text-sm font-medium">
              {formatCurrency(remainingAmount)}
            </div>
          </div>

          <div className="space-y-2 lg:col-span-12">
            <Label htmlFor="notes">Napomena</Label>
            <Textarea
              id="notes"
              rows={4}
              value={state.notes}
              onChange={(event) => setState((prev) => ({ ...prev, notes: event.target.value }))}
              placeholder="Dodatne napomene za klijenta ili internu evidenciju"
            />
            {fieldErrors.notes ? <p className="text-xs text-destructive">{fieldErrors.notes}</p> : null}
          </div>
        </CardContent>
      </Card>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap">
          <Button onClick={submit} className="w-full sm:w-auto" disabled={isPending}>
            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {mode === "create" ? "Sačuvaj fakturu" : "Sačuvaj izmjene"}
          </Button>
          <Button
            nativeButton={false}
            render={<Link href={initial ? `/finance/reports/${initial.id}` : "/finance/reports"} />}
            variant="outline"
            className="w-full sm:w-auto"
          >
            Otkaži
          </Button>
        </div>
      </div>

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

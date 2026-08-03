"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Save } from "lucide-react";
import { initialAdvanceInvoiceActionState } from "@/app/finance/payments/action-state";
import { createAdvanceInvoiceAction, updateAdvanceInvoiceAction } from "@/app/finance/payments/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/format-currency";
import type {
  AdvanceInvoiceOfferOption,
  AdvanceInvoiceRecord,
} from "@/lib/db/repositories/advance-invoices-repository";

function todayInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

type AdvanceInvoiceFormProps = {
  offers: AdvanceInvoiceOfferOption[];
  mode?: "create" | "edit";
  initialInvoice?: AdvanceInvoiceRecord;
};

export function AdvanceInvoiceForm({ offers, mode = "create", initialInvoice }: AdvanceInvoiceFormProps) {
  const router = useRouter();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [selectedOfferId, setSelectedOfferId] = useState(initialInvoice?.offerId ?? offers[0]?.offerId ?? "");
  const [issueDate, setIssueDate] = useState(initialInvoice?.date ?? todayInputValue);
  const [dueDate, setDueDate] = useState(initialInvoice?.dueDate ?? todayInputValue);
  const [advanceAmount, setAdvanceAmount] = useState(initialInvoice?.advanceAmount ?? 0);
  const [notes, setNotes] = useState(initialInvoice?.notes ?? "");

  const [state, formAction] = useActionState(
    mode === "edit" ? updateAdvanceInvoiceAction : createAdvanceInvoiceAction,
    initialAdvanceInvoiceActionState,
  );

  const selectedOffer = useMemo(() => {
    if (mode === "edit" && initialInvoice) {
      return {
        offerId: initialInvoice.offerId,
        offerNumber: initialInvoice.offerNumber,
        clientId: initialInvoice.clientId,
        clientName: initialInvoice.clientName,
        eventId: initialInvoice.eventId,
        eventName: initialInvoice.eventName,
        totalAmount: initialInvoice.totalAmount,
        items: initialInvoice.items,
      };
    }

    return offers.find((offer) => offer.offerId === selectedOfferId) ?? null;
  }, [initialInvoice, mode, offers, selectedOfferId]);

  const remainingAmount = useMemo(() => {
    const total = selectedOffer?.totalAmount ?? 0;
    return Math.max(0, total - (Number(advanceAmount) || 0));
  }, [advanceAmount, selectedOffer?.totalAmount]);

  useEffect(() => {
    if (!state.message) return;

    pushToast(setToasts, {
      tone: state.ok ? "success" : "error",
      title: state.ok
        ? mode === "edit"
          ? "Predračun je ažuriran"
          : "Predračun je kreiran"
        : "Čuvanje nije uspjelo",
      description: state.message,
    });

    if (state.ok && state.invoiceId) {
      router.push(`/finance/payments/${state.invoiceId}`);
      router.refresh();
    }
  }, [mode, router, state]);

  return (
    <>
      <form action={formAction} className="space-y-4 sm:space-y-6">
        {mode === "edit" && initialInvoice ? <input type="hidden" name="id" value={initialInvoice.id} /> : null}

        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-slate-950">Ponuda</h2>
            {mode === "create" ? (
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Odaberite ponudu *</span>
                <select
                  name="offerId"
                  value={selectedOfferId}
                  onChange={(event) => setSelectedOfferId(event.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  required
                >
                  <option value="" disabled>Odaberite ponudu</option>
                  {offers.map((offer) => (
                    <option key={offer.offerId} value={offer.offerId}>
                      {offer.offerNumber} • {offer.clientName} • {offer.eventName}
                    </option>
                  ))}
                </select>
                <FieldError errors={state.fieldErrors} name="offerId" />
              </label>
            ) : (
              <>
                <input type="hidden" name="offerId" value={selectedOffer?.offerId ?? ""} />
                <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                  Ponuda: <strong>{selectedOffer?.offerNumber}</strong>
                </div>
              </>
            )}

            {selectedOffer ? (
              <div className="grid gap-4 md:grid-cols-3">
                <Info label="Klijent" value={selectedOffer.clientName} />
                <Info label="Događaj" value={selectedOffer.eventName} />
                <Info label="Ukupan iznos ponude" value={formatCurrency(selectedOffer.totalAmount)} />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-slate-950">Podaci predračuna</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Field label="Datum" required>
                <Input type="date" name="issueDate" value={issueDate} onChange={(event) => setIssueDate(event.target.value)} required disabled={mode === "edit"} />
                <FieldError errors={state.fieldErrors} name="issueDate" />
              </Field>
              <Field label="Rok dospijeća" required>
                <Input type="date" name="dueDate" value={dueDate} onChange={(event) => setDueDate(event.target.value)} required />
                <FieldError errors={state.fieldErrors} name="dueDate" />
              </Field>
              <Field label="Iznos avansa (KM)" required>
                <Input type="number" min="0.01" step="0.01" name="advanceAmount" value={String(advanceAmount)} onChange={(event) => setAdvanceAmount(Math.max(0, Number(event.target.value) || 0))} required />
                <FieldError errors={state.fieldErrors} name="advanceAmount" />
              </Field>
              <Info label="Preostali iznos" value={formatCurrency(remainingAmount)} />
            </div>
            <Field label="Napomene">
              <Textarea name="notes" rows={5} value={notes} onChange={(event) => setNotes(event.target.value)} />
              <FieldError errors={state.fieldErrors} name="notes" />
            </Field>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => router.push(mode === "edit" && initialInvoice ? `/finance/payments/${initialInvoice.id}` : "/finance/payments")}>Otkaži</Button>
          <SubmitButton className="w-full sm:w-auto">
            <Save className="size-4" />
            {mode === "edit" ? "Sačuvaj izmjene" : "Kreiraj predračun"}
          </SubmitButton>
        </div>
      </form>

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

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label className="space-y-2 text-sm font-medium text-slate-700">
      <span>{label}{required ? " *" : ""}</span>
      {children}
    </label>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function FieldError({ errors, name }: { errors: Record<string, string[]> | undefined; name: string }) {
  const message = errors?.[name]?.[0];
  if (!message) return null;
  return <p className="text-xs font-medium text-rose-600">{message}</p>;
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

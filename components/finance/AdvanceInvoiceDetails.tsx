"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { Download, PencilLine } from "lucide-react";
import { initialAdvanceInvoiceActionState } from "@/app/finance/payments/action-state";
import { updateAdvanceInvoiceStatusAction } from "@/app/finance/payments/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import { downloadAdvanceInvoicePdf } from "@/components/finance/pdf/download-advance-invoice-pdf";
import { getCompanySettings } from "@/lib/company-settings-store";
import { formatCurrency } from "@/lib/format-currency";
import type { AdvanceInvoiceRecord, AdvanceInvoiceStatus } from "@/lib/db/repositories/advance-invoices-repository";

const statuses: AdvanceInvoiceStatus[] = ["Nacrt", "Poslano", "Plaćeno", "Otkazano"];

export function AdvanceInvoiceDetails({ invoice }: { invoice: AdvanceInvoiceRecord }) {
  const router = useRouter();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [state, action] = useActionState(updateAdvanceInvoiceStatusAction, initialAdvanceInvoiceActionState);

  useEffect(() => {
    if (!state.message) return;

    pushToast(setToasts, {
      tone: state.ok ? "success" : "error",
      title: state.ok ? "Status je ažuriran" : "Ažuriranje nije uspjelo",
      description: state.message,
    });

    if (state.ok) {
      router.refresh();
    }
  }, [router, state]);

  async function exportPdf() {
    await downloadAdvanceInvoicePdf({
      number: invoice.number,
      issueDate: formatDate(invoice.date),
      dueDate: formatDate(invoice.dueDate),
      clientName: invoice.clientName,
      eventName: invoice.eventName,
      offerNumber: invoice.offerNumber,
      totalAmount: invoice.totalAmount,
      advanceAmount: invoice.advanceAmount,
      remainingAmount: invoice.remainingAmount,
      notes: invoice.notes,
      items: invoice.items,
      company: getCompanySettings(),
    });
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-slate-950">{invoice.number}</h1>
            <p className="mt-1 text-sm text-slate-500">{invoice.clientName} • {invoice.eventName}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button nativeButton={false} render={<Link href={`/finance/payments/${invoice.id}/edit`} />} variant="outline">
              <PencilLine className="size-4" />
              Izmijeni
            </Button>
            <Button type="button" onClick={exportPdf} variant="outline">
              <Download className="size-4" />
              PDF
            </Button>
          </div>
        </div>

        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="grid gap-4 p-6 md:grid-cols-3 lg:grid-cols-6">
            <Info label="Datum" value={formatDate(invoice.date)} />
            <Info label="Dospijeće" value={formatDate(invoice.dueDate)} />
            <Info label="Ponuda" value={invoice.offerNumber} />
            <Info label="Ukupan iznos" value={formatCurrency(invoice.totalAmount)} />
            <Info label="Avans" value={formatCurrency(invoice.advanceAmount)} />
            <Info label="Preostalo" value={formatCurrency(invoice.remainingAmount)} />
          </CardContent>
        </Card>

        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-slate-950">Stavke ponude</h2>
            {invoice.items.length === 0 ? (
              <p className="text-sm text-slate-500">Nema stavki.</p>
            ) : (
              <div className="space-y-2">
                {invoice.items.map((item) => (
                  <div key={item.id} className="grid gap-2 rounded-xl bg-slate-50 p-3 md:grid-cols-[1fr_90px_90px_120px_120px]">
                    <p className="text-sm text-slate-700">{item.name}{item.description ? ` • ${item.description}` : ""}</p>
                    <p className="text-sm text-slate-600">{item.quantity}</p>
                    <p className="text-sm text-slate-600">{item.unit}</p>
                    <p className="text-sm text-slate-600">{formatCurrency(item.unitPrice)}</p>
                    <p className="text-sm font-semibold text-slate-900">{formatCurrency(item.total)}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-slate-950">Status</h2>
            <form action={action} className="flex flex-wrap items-end gap-3">
              <input type="hidden" name="id" value={invoice.id} />
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Status</span>
                <select
                  name="status"
                  defaultValue={invoice.status}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </label>
              <SaveStatusButton />
            </form>
            <p className="text-sm text-slate-500">Napomene: {invoice.notes || "Nema napomena."}</p>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button nativeButton={false} render={<Link href="/finance/payments" />} variant="ghost">Nazad na predračune</Button>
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

function SaveStatusButton() {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending}>{pending ? "Čuvanje..." : "Sačuvaj status"}</Button>;
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-900">{value}</p>
    </div>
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

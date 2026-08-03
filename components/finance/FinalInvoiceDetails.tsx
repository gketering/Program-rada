"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, PencilLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  registerFinalInvoicePaymentAction,
  updateFinalInvoiceStatusAction,
} from "@/app/finance/reports/actions";
import { downloadClientInvoicePdf } from "@/components/offers/pdf/download-client-invoice-pdf";
import { getCompanySettings } from "@/lib/company-settings-store";
import { formatCurrency } from "@/lib/format-currency";
import type {
  FinalInvoiceRecord,
  FinalInvoiceStatus,
} from "@/lib/db/repositories/final-invoices-repository";

const statuses: FinalInvoiceStatus[] = [
  "Nacrt",
  "Poslata",
  "Djelimično plaćena",
  "Plaćena",
  "Otkazana",
];

function toDisplayDate(value: string) {
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${day}.${month}.${year}`;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function FinalInvoiceDetails({ invoice }: { invoice: FinalInvoiceRecord }) {
  const router = useRouter();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isStatusPending, startStatusTransition] = useTransition();
  const [isPaymentPending, startPaymentTransition] = useTransition();
  const [isPdfPending, startPdfTransition] = useTransition();

  const [status, setStatus] = useState<FinalInvoiceStatus>(invoice.status);
  const [paymentDate, setPaymentDate] = useState(todayIso());
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Transakcijski račun");

  const canRegisterPayment = useMemo(() => {
    const amount = Number(paymentAmount);
    return amount > 0 && paymentDate.length > 0 && paymentMethod.length > 0;
  }, [paymentAmount, paymentDate, paymentMethod]);

  function updateStatus() {
    startStatusTransition(async () => {
      const result = await updateFinalInvoiceStatusAction({
        id: invoice.id,
        status,
      });

      if (!result.ok) {
        pushToast(setToasts, {
          tone: "error",
          title: "Ažuriranje nije uspjelo",
          description: result.message,
        });
        return;
      }

      pushToast(setToasts, {
        tone: "success",
        title: "Status je ažuriran",
        description: result.message,
      });
      router.refresh();
    });
  }

  function registerPayment() {
    startPaymentTransition(async () => {
      const result = await registerFinalInvoicePaymentAction({
        id: invoice.id,
        date: paymentDate,
        amount: Number(paymentAmount),
        method: paymentMethod,
      });

      if (!result.ok) {
        pushToast(setToasts, {
          tone: "error",
          title: "Evidencija nije uspjela",
          description: result.message,
        });
        return;
      }

      pushToast(setToasts, {
        tone: "success",
        title: "Uplata je evidentirana",
        description: result.message,
      });
      setPaymentAmount("");
      router.refresh();
    });
  }

  function exportPdf() {
    startPdfTransition(async () => {
      try {
        await downloadClientInvoicePdf({
          client: invoice.clientName,
          eventDate: toDisplayDate(invoice.issueDate),
          finalAmount: invoice.totalAmount,
          serviceTotal: invoice.totalAmount,
          advanceAmount: invoice.advancePaid,
          issuedAt: toDisplayDate(invoice.issueDate),
          dueDate: toDisplayDate(invoice.dueDate),
          documentNumber: invoice.number,
          description: invoice.serviceDescription || "Usluga prema fakturi",
          company: getCompanySettings(),
          notes: invoice.notes,
        });
      } catch (error) {
        pushToast(setToasts, {
          tone: "error",
          title: "PDF nije moguće generisati",
          description: error instanceof Error ? error.message : "Pokušajte ponovo.",
        });
      }
    });
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{invoice.number}</h1>
          <p className="text-sm text-muted-foreground">
            {invoice.clientName} • {invoice.eventName || "Bez događaja"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            nativeButton={false}
            render={<Link href={`/finance/reports/${invoice.id}/edit`} />}
            variant="outline"
          >
            <PencilLine className="size-4" />
            Izmijeni
          </Button>
          <Button type="button" variant="outline" onClick={exportPdf} disabled={isPdfPending}>
            <Download className="size-4" />
            PDF
          </Button>
        </div>
      </div>

        <Card>
          <CardHeader>
            <CardTitle>Sažetak</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
            <Info label="Datum izdavanja" value={toDisplayDate(invoice.issueDate)} />
            <Info label="Datum dospijeća" value={toDisplayDate(invoice.dueDate)} />
            <Info label="Ukupno" value={formatCurrency(invoice.totalAmount)} />
            <Info label="Avans" value={formatCurrency(invoice.advancePaid)} />
            <Info label="Uplaćeno" value={formatCurrency(invoice.paidAmount)} />
            <Info label="Preostalo" value={formatCurrency(invoice.remainingAmount)} />
          </CardContent>
        </Card>

        <Card>
        <CardHeader>
          <CardTitle>Opis usluge</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-foreground">{invoice.serviceDescription || "Nije uneseno"}</p>
          <p className="text-sm text-muted-foreground">Napomena: {invoice.notes || "Nema napomene"}</p>
          {invoice.offerNumber ? (
            <p className="text-sm text-muted-foreground">Povezana ponuda: {invoice.offerNumber}</p>
          ) : null}
          {invoice.advanceInvoiceNumber ? (
            <p className="text-sm text-muted-foreground">Povezan predračun: {invoice.advanceInvoiceNumber}</p>
          ) : null}
        </CardContent>
        </Card>

        <Card>
        <CardHeader>
          <CardTitle>Status fakture</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="w-full max-w-sm space-y-2">
            <Label>Status</Label>
            <Select
              value={status}
              onValueChange={(value) => setStatus((value ?? "Nacrt") as FinalInvoiceStatus)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statuses.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="button" onClick={updateStatus} disabled={isStatusPending}>
            Sačuvaj status
          </Button>
        </CardContent>
        </Card>

        <Card>
        <CardHeader>
          <CardTitle>Evidentiranje uplate</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="paymentDate">Datum uplate</Label>
            <Input
              id="paymentDate"
              type="date"
              value={paymentDate}
              onChange={(event) => setPaymentDate(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentAmount">Iznos</Label>
            <Input
              id="paymentAmount"
              type="number"
              min="0"
              step="0.01"
              value={paymentAmount}
              onChange={(event) => setPaymentAmount(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="paymentMethod">Način plaćanja</Label>
            <Input
              id="paymentMethod"
              value={paymentMethod}
              onChange={(event) => setPaymentMethod(event.target.value)}
            />
          </div>

          <div className="flex items-end">
            <Button
              type="button"
              className="w-full"
              disabled={!canRegisterPayment || isPaymentPending}
              onClick={registerPayment}
            >
              Evidentiraj uplatu
            </Button>
          </div>
        </CardContent>
        </Card>

        <Card>
        <CardHeader>
          <CardTitle>Historija uplata</CardTitle>
        </CardHeader>
        <CardContent>
          {invoice.payments.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nema evidentiranih uplata.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="px-3 py-2 font-medium">Datum</th>
                    <th className="px-3 py-2 font-medium">Način</th>
                    <th className="px-3 py-2 font-medium">Iznos</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.payments.map((payment) => (
                    <tr key={payment.id} className="border-b">
                      <td className="px-3 py-2">{toDisplayDate(payment.date)}</td>
                      <td className="px-3 py-2">{payment.method}</td>
                      <td className="px-3 py-2">{formatCurrency(payment.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
        </Card>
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

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-xs uppercase text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}

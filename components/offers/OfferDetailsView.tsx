"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { ArrowRight, CalendarDays, ReceiptText } from "lucide-react";
import { initialOfferActionState } from "@/app/offers/action-state";
import { updateOfferStatusAction } from "@/app/offers/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import { OfferPdfMenu } from "@/components/offers/pdf/OfferPdfMenu";
import { ProformaPdfButton } from "@/components/offers/pdf/ProformaPdfButton";
import { formatCurrency } from "@/lib/format-currency";
import type { OfferRecord, OfferUiStatus } from "@/lib/db/repositories/offers-repository";
import type { CateringMenu, Dish } from "@/types/menu";
import type { Offer } from "@/types/offer";

const statuses: Array<Exclude<OfferUiStatus, "Isteklo">> = ["Nacrt", "Poslano", "Prihvaćeno", "Odbijeno"];

export function OfferDetailsView({
  offer,
  pdfOffer,
  pdfSummary,
  menus,
  recipes,
}: {
  offer: OfferRecord;
  pdfOffer: Offer;
  pdfSummary: {
    foodTotal: number;
    beverageTotal: number;
    serviceTotal: number;
    subtotal: number;
    discount: number;
    total: number;
    advance: number;
    remaining: number;
  };
  menus: CateringMenu[];
  recipes: Dish[];
}) {
  const router = useRouter();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [state, action] = useActionState(updateOfferStatusAction, initialOfferActionState);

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

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-slate-950">{offer.number}</h1>
          <p className="mt-1 text-sm text-slate-500">{offer.clientName} • {offer.eventName}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button nativeButton={false} render={<Link href={`/offers/${offer.id}/edit`} />} variant="outline">
            Izmijeni
          </Button>
          <OfferPdfMenu offer={pdfOffer} menus={menus} recipes={recipes} summary={pdfSummary} />
          <ProformaPdfButton offer={pdfOffer} finalAmount={offer.total} serviceTotal={pdfOffer.services.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)} />
        </div>
      </div>

      <Card className="rounded-xl border bg-white py-0 shadow-sm">
        <CardContent className="grid gap-4 p-6 md:grid-cols-2 lg:grid-cols-4">
          <Metric label="Datum" value={formatDate(offer.date)} />
          <Metric label="Važi do" value={formatDate(offer.validUntil)} />
          <Metric label="Broj osoba" value={String(offer.guestCount)} />
          <Metric label="Status" value={offer.status} />
        </CardContent>
      </Card>

      <Card className="rounded-xl border bg-white py-0 shadow-sm">
        <CardContent className="space-y-4 p-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Metric label="Subtotal" value={formatCurrency(offer.subtotal)} />
            <Metric label="Popust" value={formatCurrency(offer.discount)} />
            <Metric label="Ukupno" value={formatCurrency(offer.total)} />
            <Metric label="Predlog avansa" value={formatCurrency(offer.advanceSuggestion)} />
            <Metric label="Preostalo" value={formatCurrency(offer.remaining)} />
          </div>
          <p className="text-sm text-slate-500">Napomene: {offer.notes || "Nema napomena."}</p>
        </CardContent>
      </Card>

      <Card className="rounded-xl border bg-white py-0 shadow-sm">
        <CardContent className="space-y-4 p-6">
          <h2 className="text-lg font-semibold text-slate-950">Stavke ponude</h2>
          {offer.items.length === 0 ? (
            <p className="text-sm text-slate-500">Nema stavki.</p>
          ) : (
            <div className="space-y-2">
              {offer.items.map((item) => (
                <div key={item.id} className="grid gap-2 rounded-xl bg-slate-50 p-3 md:grid-cols-[130px_1fr_120px_120px_120px]">
                  <p className="text-sm font-medium text-slate-700">{sectionLabel(item.section)}</p>
                  <p className="text-sm text-slate-700">{item.name}{item.description ? ` • ${item.description}` : ""}</p>
                  <p className="text-sm text-slate-600">{item.quantity} {item.unit}</p>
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
          <h2 className="text-lg font-semibold text-slate-950">Status i konverzija</h2>
          <form action={action} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="id" value={offer.id} />
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Status</span>
              <select name="status" defaultValue={offer.status === "Isteklo" ? "Poslano" : offer.status} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm">
                {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <SaveStatusButton />
          </form>

          <div className="grid gap-3 md:grid-cols-3">
            <Button variant="outline" disabled>
              <CalendarDays className="size-4" />
              Kreiraj događaj
            </Button>
            <Button variant="outline" disabled>
              <ReceiptText className="size-4" />
              Kreiraj predračun
            </Button>
            <Button variant="outline" disabled>
              <ArrowRight className="size-4" />
              Kreiraj fakturu
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button nativeButton={false} render={<Link href="/offers" />} variant="ghost">Nazad na listu</Button>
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
    </div>
  );
}

function SaveStatusButton() {
  const { pending } = useFormStatus();
  return <Button type="submit" disabled={pending}>{pending ? "Čuvanje..." : "Sačuvaj status"}</Button>;
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 text-base font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function sectionLabel(section: string) {
  if (section === "FOOD") return "Hrana";
  if (section === "DRINKS") return "Piće";
  if (section === "WAITERS") return "Konobari";
  if (section === "EQUIPMENT") return "Oprema";
  if (section === "TRANSPORT") return "Transport";
  return "Opšte";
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

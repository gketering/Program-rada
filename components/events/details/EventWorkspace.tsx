"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  Pencil,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";
import { initialEventActionState } from "@/app/events/action-state";
import { deleteEventAction } from "@/app/events/actions";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import type { EventActionState } from "@/app/events/action-state";
import type { CateringEvent } from "@/types/event";

const placeholderSections = [
  "Ponude",
  "Avansne fakture",
  "Fakture",
  "Recepture",
  "Proizvodnja",
  "Inventar",
  "Raspored zaposlenih",
];

export function EventWorkspace({
  event,
  toast,
}: {
  event: CateringEvent;
  toast?: "created" | "updated" | "deleted";
}) {
  const router = useRouter();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [deleteState, setDeleteState] = useState<EventActionState>(initialEventActionState);
  const [confirmText, setConfirmText] = useState("");
  const [isDeleting, startDeleting] = useTransition();

  useEffect(() => {
    if (toast === "created") {
      pushToast(setToasts, {
        tone: "success",
        title: "Događaj je kreiran",
        description: "Novi događaj je uspješno evidentiran.",
      });
    }

    if (toast === "updated") {
      pushToast(setToasts, {
        tone: "success",
        title: "Događaj je ažuriran",
        description: "Izmjene su uspješno sačuvane.",
      });
    }
  }, [toast]);

  async function handleDeleteSubmit(eventValue: React.FormEvent<HTMLFormElement>) {
    eventValue.preventDefault();

    const formData = new FormData();
    formData.set("id", event.id);
    formData.set("confirmText", confirmText);

    startDeleting(async () => {
      const result = await deleteEventAction(initialEventActionState, formData);

      if (result.ok) {
        router.replace("/events?toast=deleted");
        router.refresh();
        return;
      }

      setDeleteState(result);
      pushToast(setToasts, {
        tone: "error",
        title: "Brisanje nije uspjelo",
        description: result.message,
      });
    });
  }

  return (
    <div className="space-y-6">
      <header>
        <Button nativeButton={false} render={<Link href="/events" />} variant="ghost" className="-ml-2 mb-4 text-slate-500">
          <ArrowLeft className="size-4" />
          Događaji
        </Button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{event.name}</h1>
              <StatusBadge status={event.status} />
            </div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
              <Meta icon={CalendarDays}>{formatDate(event.date)}</Meta>
              <Meta icon={Clock3}>{event.startTime || "Vrijeme nije uneseno"}</Meta>
              <Meta icon={MapPin}>{event.venueName || event.location}</Meta>
              <Meta icon={Users}>{event.guestCount} gostiju</Meta>
            </div>
          </div>

          <div className="flex gap-2">
            <Button nativeButton={false} render={<Link href={`/events/${event.id}/edit`} />} variant="outline" className="h-10 rounded-xl border-slate-200">
              <Pencil className="size-4" />
              Izmijeni
            </Button>
            <Button variant="destructive" className="h-10 rounded-xl" onClick={() => setIsDeleteOpen(true)}>
              <Trash2 className="size-4" />
              Obriši
            </Button>
          </div>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-3">
        <InfoCard title="Klijent" icon={UserRound}>
          <p className="text-lg font-semibold text-slate-950">{event.clientName}</p>
          <p className="text-sm text-slate-500">Tip: {event.type}</p>
        </InfoCard>

        <InfoCard title="Lokacija" icon={MapPin}>
          <p className="text-sm text-slate-700">{event.venueName || event.location}</p>
          <p className="text-sm text-slate-500">{event.address}</p>
          <p className="text-sm text-slate-500">{event.city}</p>
        </InfoCard>

        <InfoCard title="Finansije" icon={CalendarDays}>
          <p className="text-sm text-slate-700">Ukupno: <strong>{formatAmount(event.totalValue)}</strong></p>
          <p className="text-sm text-slate-700">Food cost: <strong>{formatAmount(event.foodCost)}</strong></p>
          <p className="text-sm text-slate-700">Očekivana dobit: <strong>{formatAmount(event.expectedGrossProfit ?? Math.max(0, event.totalValue - event.foodCost))}</strong></p>
          <p className="text-sm text-slate-700">Food cost %: <strong>{(event.foodCostPercent ?? 0).toFixed(1)}%</strong></p>
          <p className="text-sm text-slate-700">Avans: <strong>{formatAmount(event.advancePaid)}</strong></p>
          <p className="text-sm text-slate-700">Preostalo: <strong>{formatAmount(event.remainingAmount ?? Math.max(0, event.totalValue - event.advancePaid))}</strong></p>
        </InfoCard>

        <InfoCard title="Meniji" icon={Users} className="lg:col-span-3">
          <div className="space-y-3">
            {event.menus.length > 0 ? event.menus.map((menu) => (
              <div key={menu.id} className="rounded-xl bg-slate-50 p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{menu.menuCode} · {menu.menuName}</p>
                    <p className="text-sm text-slate-500">{menu.menuType} · {menu.guestCount} gostiju</p>
                  </div>
                  <Badge variant="secondary">{formatAmount(menu.totalSellingValue)}</Badge>
                </div>
                <div className="mt-3 grid gap-3 md:grid-cols-3">
                  <p className="text-sm text-slate-700">Prodajna vrijednost: <strong>{formatAmount(menu.totalSellingValue)}</strong></p>
                  <p className="text-sm text-slate-700">Food cost: <strong>{formatAmount(menu.totalFoodCost)}</strong></p>
                  <p className="text-sm text-slate-700">Očekivana dobit: <strong>{formatAmount(menu.expectedGrossProfit)}</strong></p>
                </div>
              </div>
            )) : <p className="text-sm text-slate-500">Događaj još nema dodijeljene menije.</p>}
          </div>
        </InfoCard>

        <InfoCard title="Usluge" icon={Users} className="lg:col-span-3">
          <div className="flex flex-wrap gap-2">
            <ServiceBadge enabled={Boolean(event.services?.food)} label="Hrana" />
            <ServiceBadge enabled={Boolean(event.services?.drinks)} label="Piće" />
            <ServiceBadge enabled={Boolean(event.services?.waiters)} label="Konobari" />
            <ServiceBadge enabled={Boolean(event.services?.equipment)} label="Oprema" />
            <ServiceBadge enabled={Boolean(event.services?.delivery)} label="Dostava" />
          </div>
        </InfoCard>

        <InfoCard title="Napomene" icon={CalendarDays} className="lg:col-span-3">
          <p className="text-sm leading-6 text-slate-700">{event.notes || "Nema dodatnih napomena."}</p>
        </InfoCard>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-950">Povezane cjeline</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {placeholderSections.map((section) => (
            <Card key={section} className="rounded-xl border bg-white py-0 shadow-sm">
              <CardContent className="space-y-2 p-5">
                <h3 className="text-base font-semibold text-slate-900">{section}</h3>
                <p className="text-sm text-slate-500">Sekcija je pripremljena za narednu fazu implementacije.</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Potvrdite brisanje događaja</AlertDialogTitle>
            <AlertDialogDescription>
              Brisanje je trajno. Za potvrdu unesite riječ OBRISI.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <form onSubmit={handleDeleteSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="confirmDelete">Potvrda</Label>
              <Input
                id="confirmDelete"
                name="confirmText"
                placeholder="OBRISI"
                autoComplete="off"
                value={confirmText}
                onChange={(eventValue) => setConfirmText(eventValue.target.value)}
              />
              <ErrorText message={deleteState.fieldErrors?.confirmText?.[0]} />
            </div>

            {deleteState.message && !deleteState.ok ? (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{deleteState.message}</p>
            ) : null}

            <AlertDialogFooter>
              <AlertDialogCancel render={<Button type="button" variant="outline" />}>Otkaži</AlertDialogCancel>
              <DeleteSubmitButton pending={isDeleting} />
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>

      <ToastViewport>
        {toasts.map((toastItem) => (
          <Toast
            key={toastItem.id}
            message={toastItem}
            onClose={() => setToasts((current) => current.filter((item) => item.id !== toastItem.id))}
          />
        ))}
      </ToastViewport>
    </div>
  );
}

function DeleteSubmitButton({ pending }: { pending: boolean }) {
  return (
    <Button type="submit" variant="destructive" disabled={pending}>
      <Trash2 className="size-4" />
      {pending ? "Brisanje..." : "Obriši događaj"}
    </Button>
  );
}

function ServiceBadge({ enabled, label }: { enabled: boolean; label: string }) {
  return (
    <Badge className={enabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}>
      {label}
    </Badge>
  );
}

function InfoCard({
  title,
  icon: Icon,
  children,
  className,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={`rounded-xl border bg-white py-0 shadow-sm ${className ?? ""}`}>
      <CardContent className="space-y-3 p-5">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Icon className="size-4" />
          <span>{title}</span>
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

function Meta({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1.5"><Icon className="size-4" />{children}</span>;
}

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-rose-700">{message}</p>;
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

function formatDate(date: string) {
  return new Intl.DateTimeFormat("sr-Latn-RS", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function formatAmount(value: number) {
  return new Intl.NumberFormat("sr-Latn-RS", {
    style: "currency",
    currency: "BAM",
    minimumFractionDigits: 2,
  }).format(value);
}

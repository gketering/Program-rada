"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowLeft, CalendarDays, FileText, Pencil, Trash2, UserRound } from "lucide-react";
import {
  deleteClientAction,
  updateClientAction,
} from "@/app/clients/actions";
import { initialClientActionState } from "@/app/clients/action-state";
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
import type { CateringClient } from "@/types/client";

export function ClientProfile({ client }: { client: CateringClient }) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [updateState, updateAction] = useActionState(updateClientAction, initialClientActionState);
  const [deleteState, deleteAction] = useActionState(deleteClientAction, initialClientActionState);

  useEffect(() => {
    if (!updateState.message) return;

    pushToast(setToasts, {
      tone: updateState.ok ? "success" : "error",
      title: updateState.ok ? "Podaci su sačuvani" : "Izmjena nije uspjela",
      description: updateState.message,
    });

    if (updateState.ok) {
      queueMicrotask(() => setIsEditOpen(false));
    }
  }, [updateState]);

  useEffect(() => {
    if (!deleteState.message || deleteState.ok) return;
    pushToast(setToasts, {
      tone: "error",
      title: "Brisanje nije uspjelo",
      description: deleteState.message,
    });
  }, [deleteState]);

  return (
    <div className="space-y-6">
      <header>
        <Button nativeButton={false} render={<Link href="/clients" />} variant="ghost" className="-ml-2 mb-4 text-slate-500">
          <ArrowLeft className="size-4" />
          Klijenti
        </Button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{client.name}</h1>
            <p className="mt-2 text-sm text-slate-500">Detaljni profil klijenta i pregled saradnje.</p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Button variant="outline" className="h-10 w-full rounded-xl border-slate-200 sm:w-auto" onClick={() => setIsEditOpen(true)}>
              <Pencil className="size-4" />
              Uredi
            </Button>
            <Button variant="destructive" className="h-10 w-full rounded-xl sm:w-auto" onClick={() => setIsDeleteOpen(true)}>
              <Trash2 className="size-4" />
              Obriši
            </Button>
          </div>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-slate-950">Osnovne informacije</h2>
            <InfoRow label="Naziv klijenta" value={client.name} />
            <InfoRow label="Kontakt osoba" value={client.contactPerson || "Nije uneseno"} />
            <InfoRow label="JIB/PIB" value={client.jibPib || "Nije uneseno"} />
            <InfoRow label="Status" value={client.status === "Lead" ? "Potencijalni" : client.status} />
            <InfoRow label="Kompanija" value={client.company || "Nije uneseno"} />
          </CardContent>
        </Card>

        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-slate-950">Kontakt podaci</h2>
            <InfoRow label="Telefon" value={client.phone || "Nije uneseno"} />
            <InfoRow label="Email" value={client.email || "Nije uneseno"} />
            <InfoRow label="Adresa" value={client.address || "Nije uneseno"} />
            <InfoRow label="Grad" value={client.city || "Nije uneseno"} />
          </CardContent>
        </Card>

        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200 lg:col-span-2">
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-slate-950">Napomene</h2>
            <p className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
              {client.notes || "Nema dodatnih napomena."}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="space-y-4 p-6">
            <h2 className="text-lg font-semibold text-slate-950">Vremenski podaci</h2>
            <InfoRow label="Kreiran" value={dateLabel(client.createdAt)} />
            <InfoRow label="Posljednja izmjena" value={dateLabel(client.updatedAt)} />
          </CardContent>
        </Card>

        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="space-y-3 p-6">
            <h2 className="text-lg font-semibold text-slate-950">Buduće povezane cjeline</h2>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="bg-slate-100 text-slate-700">Događaji</Badge>
              <Badge variant="secondary" className="bg-slate-100 text-slate-700">Ponude</Badge>
              <Badge variant="secondary" className="bg-slate-100 text-slate-700">Fakture</Badge>
              <Badge variant="secondary" className="bg-slate-100 text-slate-700">Istorija kupca</Badge>
            </div>
            <p className="text-sm text-slate-500">
              Ovaj profil je pripremljen da bez refaktora prima povezane podatke iz modula Događaji, Ponude i Fakture.
            </p>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Uredi klijenta</DialogTitle>
            <DialogDescription>Izmijenite podatke i sačuvajte promjene.</DialogDescription>
          </DialogHeader>

          <form action={updateAction} className="space-y-4" key={client.id}>
            <input type="hidden" name="id" value={client.id} />

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Ime i prezime / Naziv kompanije" name="name" defaultValue={client.name} required error={updateState.fieldErrors?.name?.[0]} />
              <Field label="Kontakt osoba" name="contactPerson" defaultValue={client.contactPerson} error={updateState.fieldErrors?.contactPerson?.[0]} />
              <Field label="Telefon" name="phone" defaultValue={client.phone} required error={updateState.fieldErrors?.phone?.[0]} />
              <Field label="Email" name="email" type="email" defaultValue={client.email} required error={updateState.fieldErrors?.email?.[0]} />
              <Field label="Adresa" name="address" defaultValue={client.address} required error={updateState.fieldErrors?.address?.[0]} />
              <Field label="Grad" name="city" defaultValue={client.city} required error={updateState.fieldErrors?.city?.[0]} />
              <Field label="JIB/PIB" name="jibPib" defaultValue={client.jibPib} error={updateState.fieldErrors?.jibPib?.[0]} />
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="notes">Napomene</Label>
                <Textarea id="notes" name="notes" rows={4} defaultValue={client.notes} />
                <ErrorText message={updateState.fieldErrors?.notes?.[0]} />
              </div>
            </div>

            {updateState.message && !updateState.ok ? (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{updateState.message}</p>
            ) : null}

            <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <SubmitButton className="w-full sm:w-auto" text="Sačuvaj izmjene" pendingText="Čuvanje..." />
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Potvrdite brisanje klijenta</AlertDialogTitle>
            <AlertDialogDescription>
              Brisanje je trajno. Za potvrdu unesite riječ OBRISI i nastavite.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <form action={deleteAction} className="space-y-4">
            <input type="hidden" name="id" value={client.id} />
            <input type="hidden" name="redirectToList" value="1" />

            <div className="space-y-2">
              <Label htmlFor="confirmDelete">Potvrda</Label>
              <Input id="confirmDelete" name="confirmText" placeholder="OBRISI" autoComplete="off" />
              <ErrorText message={deleteState.fieldErrors?.confirmText?.[0]} />
            </div>

            {deleteState.message && !deleteState.ok ? (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{deleteState.message}</p>
            ) : null}

            <AlertDialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialogCancel render={<Button type="button" variant="outline" className="w-full sm:w-auto" />}>Otkaži</AlertDialogCancel>
              <SubmitButton
                className="w-full sm:w-auto"
                text="Obriši klijenta"
                pendingText="Brisanje..."
                variant="destructive"
                icon={<Trash2 className="size-4" />}
              />
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>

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

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2 text-sm last:border-0">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-900">{value}</span>
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  required,
  error,
  type = "text",
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  error?: string;
  type?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} defaultValue={defaultValue ?? ""} required={required} type={type} />
      <ErrorText message={error} />
    </div>
  );
}

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-rose-700">{message}</p>;
}

function SubmitButton({
  className,
  text,
  pendingText,
  icon,
  variant,
}: {
  className?: string;
  text: string;
  pendingText: string;
  icon?: React.ReactNode;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className={className} disabled={pending} variant={variant}>
      {icon}
      {pending ? pendingText : text}
    </Button>
  );
}

function dateLabel(value?: string) {
  if (!value) return "Nije dostupno";
  const date = new Date(value);
  return date.toLocaleDateString("sr-Latn-RS", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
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

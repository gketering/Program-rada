"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { MoreHorizontal, Search, Trash2, UserPlus, Users } from "lucide-react";
import {
  createClientAction,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import type { ClientsListResult } from "@/lib/db/repositories/clients-repository";
import type { CateringClient } from "@/types/client";

type ClientsDirectoryProps = {
  result: ClientsListResult;
  search: string;
  initialToast?: "deleted" | "created" | "updated";
};

export function ClientsDirectory({ result, search, initialToast }: ClientsDirectoryProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<CateringClient | null>(null);
  const [deletingClient, setDeletingClient] = useState<CateringClient | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [createState, createAction] = useActionState(createClientAction, initialClientActionState);
  const [updateState, updateAction] = useActionState(updateClientAction, initialClientActionState);
  const [deleteState, deleteAction] = useActionState(deleteClientAction, initialClientActionState);

  useEffect(() => {
    if (initialToast === "deleted") {
      pushToast(setToasts, {
        tone: "success",
        title: "Klijent je obrisan",
        description: "Promjena je trajno sačuvana u bazi.",
      });
    }
  }, [initialToast]);

  useEffect(() => {
    if (!createState.message) return;

    pushToast(setToasts, {
      tone: createState.ok ? "success" : "error",
      title: createState.ok ? "Klijent je kreiran" : "Kreiranje nije uspjelo",
      description: createState.message,
    });

    if (createState.ok) {
      queueMicrotask(() => setIsCreateOpen(false));
    }
  }, [createState]);

  useEffect(() => {
    if (!updateState.message) return;

    pushToast(setToasts, {
      tone: updateState.ok ? "success" : "error",
      title: updateState.ok ? "Podaci su sačuvani" : "Izmjena nije uspjela",
      description: updateState.message,
    });

    if (updateState.ok) {
      queueMicrotask(() => setEditingClient(null));
    }
  }, [updateState]);

  useEffect(() => {
    if (!deleteState.message) return;

    pushToast(setToasts, {
      tone: deleteState.ok ? "success" : "error",
      title: deleteState.ok ? "Klijent je obrisan" : "Brisanje nije uspjelo",
      description: deleteState.message,
    });

    if (deleteState.ok) {
      queueMicrotask(() => setDeletingClient(null));
    }
  }, [deleteState]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Klijenti</h1>
          <p className="mt-2 text-sm text-slate-500">Imenik klijenata, kontakti i istorija saradnje.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="h-11 w-full rounded-xl bg-slate-950 px-5 text-white sm:w-auto">
          <UserPlus className="size-4" />
          Novi klijent
        </Button>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Ukupno klijenata" value={String(result.total)} />
        <SummaryCard label="Stranica" value={`${result.page} / ${result.totalPages}`} />
        <SummaryCard label="Rezultata po stranici" value={String(result.pageSize)} />
      </div>

      <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
        <CardContent className="space-y-4 p-4">
          <form action="/clients" className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <input type="hidden" name="page" value="1" />
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                name="q"
                defaultValue={search}
                className="h-11 rounded-xl border-slate-200 bg-white pl-10 shadow-none"
                placeholder="Pretraži po nazivu, kompaniji, telefonu ili emailu"
              />
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button type="submit" variant="outline" className="h-11 w-full rounded-xl border-slate-200 sm:w-auto">
                Pretraži
              </Button>
              <Button nativeButton={false} render={<Link href="/clients" />} variant="ghost" className="h-11 w-full rounded-xl sm:w-auto">
                Očisti
              </Button>
            </div>
          </form>

          {result.clients.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-16 text-center">
              <Users className="mx-auto size-9 text-slate-400" />
              <h2 className="mt-4 text-base font-semibold text-slate-900">Nema pronađenih klijenata</h2>
              <p className="mt-1 text-sm text-slate-500">Pokušajte sa drugim pojmom pretrage ili dodajte novog klijenta.</p>
            </div>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {result.clients.map((client) => (
                  <div key={client.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="space-y-1">
                      <Link href={`/clients/${client.id}`} className="font-semibold text-slate-900 hover:underline">
                        {client.name}
                      </Link>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <Badge variant="secondary" className="bg-slate-100 text-slate-700">
                          {client.status === "Lead" ? "Potencijalni" : client.status}
                        </Badge>
                        {client.jibPib ? <span>JIB/PIB: {client.jibPib}</span> : null}
                      </div>
                    </div>
                    <div className="mt-3 space-y-1 text-sm text-slate-700">
                      <p>Kontakt: {client.phone || "Nije unesen"}</p>
                      <p>Email: {client.email || "Nije unesen"}</p>
                      <p>Lokacija: {client.city || "Grad nije unesen"}</p>
                      <p>Kreiran: {dateLabel(client.createdAt)}</p>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <Button nativeButton={false} render={<Link href={`/clients/${client.id}`} />} variant="outline" className="h-10">Detalji</Button>
                      <Button type="button" variant="outline" className="h-10" onClick={() => setEditingClient(client)}>Izmijeni</Button>
                      <Button type="button" variant="outline" className="h-10" onClick={() => setDeletingClient(client)}>Obriši</Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Naziv klijenta</TableHead>
                      <TableHead>Kontakt</TableHead>
                      <TableHead>Lokacija</TableHead>
                      <TableHead>Kreiran</TableHead>
                      <TableHead>Ažuriran</TableHead>
                      <TableHead className="w-[70px] text-right">Akcije</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.clients.map((client) => (
                      <TableRow key={client.id}>
                        <TableCell>
                          <div className="space-y-1">
                            <Link href={`/clients/${client.id}`} className="font-semibold text-slate-900 hover:underline">
                              {client.name}
                            </Link>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <Badge variant="secondary" className="bg-slate-100 text-slate-700">
                                {client.status === "Lead" ? "Potencijalni" : client.status}
                              </Badge>
                              {client.jibPib ? <span>JIB/PIB: {client.jibPib}</span> : null}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm text-slate-800">{client.phone || "Nije unesen"}</p>
                          <p className="text-xs text-slate-500">{client.email || "Nije unesen"}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm text-slate-800">{client.address || "Adresa nije unesena"}</p>
                          <p className="text-xs text-slate-500">{client.city || "Grad nije unesen"}</p>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">{dateLabel(client.createdAt)}</TableCell>
                        <TableCell className="text-sm text-slate-600">{dateLabel(client.updatedAt)}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={<Button variant="ghost" size="icon-sm" aria-label="Akcije" />}
                            >
                              <MoreHorizontal className="size-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44">
                              <DropdownMenuItem onClick={() => setEditingClient(client)}>
                                Izmijeni
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setDeletingClient(client)}>
                                Obriši
                              </DropdownMenuItem>
                              <DropdownMenuItem render={<Link href={`/clients/${client.id}`} />}>
                                Detalji
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Pagination search={search} page={result.page} totalPages={result.totalPages} />
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Novi klijent</DialogTitle>
            <DialogDescription>Unesite osnovne podatke za novog klijenta.</DialogDescription>
          </DialogHeader>
          <form action={createAction} className="space-y-4">
            <ClientFormFields errors={createState.fieldErrors} />
            {createState.message && !createState.ok ? (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{createState.message}</p>
            ) : null}
            <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <SubmitButton className="w-full sm:w-auto" text="Sačuvaj klijenta" pendingText="Čuvanje..." />
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editingClient)} onOpenChange={(open) => !open && setEditingClient(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Uredi klijenta</DialogTitle>
            <DialogDescription>Izmijenite podatke i sačuvajte promjene.</DialogDescription>
          </DialogHeader>

          {editingClient ? (
            <form action={updateAction} className="space-y-4" key={editingClient.id}>
              <input type="hidden" name="id" value={editingClient.id} />
              <ClientFormFields
                initialValues={editingClient}
                errors={updateState.fieldErrors}
              />
              {updateState.message && !updateState.ok ? (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{updateState.message}</p>
              ) : null}
              <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <SubmitButton className="w-full sm:w-auto" text="Sačuvaj izmjene" pendingText="Čuvanje..." />
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deletingClient)} onOpenChange={(open) => !open && setDeletingClient(null)}>
        <AlertDialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Obriši klijenta</AlertDialogTitle>
            <AlertDialogDescription>
              Ova akcija je trajna. Da biste potvrdili brisanje, unesite riječ OBRISI.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deletingClient ? (
            <form action={deleteAction} className="space-y-4">
              <input type="hidden" name="id" value={deletingClient.id} />
              <input type="hidden" name="redirectToList" value="0" />
              <div className="space-y-2">
                <Label htmlFor="confirmText">Potvrda</Label>
                <Input id="confirmText" name="confirmText" placeholder="OBRISI" autoComplete="off" />
                <FieldError errors={deleteState.fieldErrors} name="confirmText" />
              </div>

              {deleteState.message && !deleteState.ok ? (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{deleteState.message}</p>
              ) : null}

              <AlertDialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <AlertDialogCancel render={<Button variant="outline" className="w-full sm:w-auto" type="button" />}>Otkaži</AlertDialogCancel>
                <SubmitButton
                  className="w-full sm:w-auto"
                  text="Obriši klijenta"
                  pendingText="Brisanje..."
                  variant="destructive"
                  icon={<Trash2 className="size-4" />}
                />
              </AlertDialogFooter>
            </form>
          ) : null}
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

function ClientFormFields({
  initialValues,
  errors,
}: {
  initialValues?: CateringClient;
  errors?: Record<string, string[]>;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="name">Ime i prezime / Naziv kompanije</Label>
        <Input id="name" name="name" required defaultValue={initialValues?.name ?? ""} />
        <FieldError errors={errors} name="name" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contactPerson">Kontakt osoba</Label>
        <Input id="contactPerson" name="contactPerson" defaultValue={initialValues?.contactPerson ?? ""} />
        <FieldError errors={errors} name="contactPerson" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="jibPib">JIB/PIB</Label>
        <Input id="jibPib" name="jibPib" defaultValue={initialValues?.jibPib ?? ""} />
        <FieldError errors={errors} name="jibPib" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Telefon</Label>
        <Input id="phone" name="phone" required defaultValue={initialValues?.phone ?? ""} />
        <FieldError errors={errors} name="phone" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required defaultValue={initialValues?.email ?? ""} />
        <FieldError errors={errors} name="email" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Adresa</Label>
        <Input id="address" name="address" required defaultValue={initialValues?.address ?? ""} />
        <FieldError errors={errors} name="address" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="city">Grad</Label>
        <Input id="city" name="city" required defaultValue={initialValues?.city ?? ""} />
        <FieldError errors={errors} name="city" />
      </div>

      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="notes">Napomene</Label>
        <Textarea id="notes" name="notes" rows={4} defaultValue={initialValues?.notes ?? ""} />
        <FieldError errors={errors} name="notes" />
      </div>
    </div>
  );
}

function FieldError({ errors, name }: { errors?: Record<string, string[]>; name: string }) {
  const message = errors?.[name]?.[0];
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
    <Button type="submit" className={className} variant={variant} disabled={pending}>
      {icon}
      {pending ? pendingText : text}
    </Button>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
      <CardContent className="p-5">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">{value}</p>
      </CardContent>
    </Card>
  );
}

function Pagination({ search, page, totalPages }: { search: string; page: number; totalPages: number }) {
  const previous = Math.max(1, page - 1);
  const next = Math.min(totalPages, page + 1);

  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
      <Button
        nativeButton={false}
        render={<Link href={buildPageHref(search, previous)} />}
        variant="outline"
        className="w-full rounded-xl border-slate-200 sm:w-auto"
        disabled={page <= 1}
      >
        Prethodna
      </Button>

      <p className="text-center text-sm text-slate-500">
        Stranica {page} od {totalPages}
      </p>

      <Button
        nativeButton={false}
        render={<Link href={buildPageHref(search, next)} />}
        variant="outline"
        className="w-full rounded-xl border-slate-200 sm:w-auto"
        disabled={page >= totalPages}
      >
        Sljedeća
      </Button>
    </div>
  );
}

function buildPageHref(search: string, page: number) {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  params.set("page", String(page));
  return `/clients?${params.toString()}`;
}

function dateLabel(value?: string) {
  if (!value) return "Nije dostupno";
  const date = new Date(value);
  return date.toLocaleDateString("sr-Latn-RS", {
    day: "2-digit",
    month: "2-digit",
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

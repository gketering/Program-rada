"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Building2, Plus, Search, Trash2, Users } from "lucide-react";
import { createMealCompanyAction, deleteMealCompanyAction } from "@/app/meals/companies/actions";
import { initialMealCompanyActionState } from "@/app/meals/companies/action-state";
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
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/format-currency";
import type { MealCompany, MealCompanyStatus } from "@/types/meals";

const filters: Array<"Svi" | MealCompanyStatus> = ["Svi", "Aktivan", "Neaktivan", "Na čekanju"];

const emptyForm = {
  name: "",
  address: "",
  city: "",
  postalCode: "",
  jib: "",
  contactPerson: "",
  phone: "",
  email: "",
  notes: "",
};

export function MealCompanyDirectory({
  companies,
  toast,
}: {
  companies: MealCompany[];
  toast?: "deleted";
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>("Svi");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<MealCompany | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isSubmitting, startSubmitting] = useTransition();
  const [isDeleting, startDeleting] = useTransition();

  useEffect(() => {
    if (toast !== "deleted") return;
    pushToast(setToasts, {
      tone: "success",
      title: "Firma je obrisana",
      description: "Firma je uspješno obrisana.",
    });
  }, [toast]);

  const visible = useMemo(() => companies.filter((company) => {
    const matchesSearch = `${company.name} ${company.contactPerson} ${company.phone} ${company.city}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "Svi" || company.status === filter;
    return matchesSearch && matchesFilter;
  }), [companies, filter, search]);

  const activeEmployees = companies.reduce((sum, company) => sum + company.activeEmployees, 0);
  const outstanding = companies.reduce((sum, company) => sum + company.outstandingBalance, 0);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData();
    formData.set("name", form.name);
    formData.set("address", form.address);
    formData.set("city", form.city);
    formData.set("postalCode", form.postalCode);
    formData.set("jib", form.jib);
    formData.set("contactPerson", form.contactPerson);
    formData.set("phone", form.phone);
    formData.set("email", form.email);
    formData.set("notes", form.notes);

    startSubmitting(async () => {
      const result = await createMealCompanyAction(initialMealCompanyActionState, formData);

      if (!result.ok) {
        pushToast(setToasts, {
          tone: "error",
          title: "Kreiranje nije uspjelo",
          description: result.message,
        });
        return;
      }

      pushToast(setToasts, {
        tone: "success",
        title: "Firma je sačuvana",
        description: result.message,
      });
      setForm(emptyForm);
      setIsFormOpen(false);
      router.refresh();
    });
  }

  function confirmDelete(company: MealCompany) {
    setDeleteError(null);
    setDeleteTarget(company);
  }

  function handleDelete() {
    if (!deleteTarget) return;

    const formData = new FormData();
    formData.set("id", deleteTarget.id);

    startDeleting(async () => {
      const result = await deleteMealCompanyAction(initialMealCompanyActionState, formData);

      if (!result.ok) {
        setDeleteError(result.message ?? "Brisanje firme nije uspjelo.");
        pushToast(setToasts, {
          tone: "error",
          title: "Brisanje nije uspjelo",
          description: result.message,
        });
        return;
      }

      pushToast(setToasts, {
        tone: "success",
        title: "Firma je obrisana",
        description: result.message,
      });
      setDeleteTarget(null);
      router.replace("/meals/companies?toast=deleted");
      router.refresh();
    });
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Firme</h1>
          <p className="mt-2 text-sm text-slate-500">Poslovni partneri za ishranu zaposlenih, stanje narudžbi i operativni pregled.</p>
        </div>
        <Button type="button" onClick={() => setIsFormOpen((value) => !value)} className="h-11 w-full rounded-xl bg-slate-950 px-5 text-white sm:w-auto"><Plus className="size-4" /> Dodaj firmu</Button>
      </header>

      {isFormOpen ? (
        <form onSubmit={handleSubmit} className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-none">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Naziv firme *</span>
              <Input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Adresa *</span>
              <Input value={form.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Grad *</span>
              <Input value={form.city} onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Poštanski broj *</span>
              <Input value={form.postalCode} onChange={(event) => setForm((current) => ({ ...current, postalCode: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>JIB *</span>
              <Input value={form.jib} onChange={(event) => setForm((current) => ({ ...current, jib: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Kontakt osoba</span>
              <Input value={form.contactPerson} onChange={(event) => setForm((current) => ({ ...current, contactPerson: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Telefon</span>
              <Input value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>E-mail</span>
              <Input value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700 md:col-span-2">
              <span>Napomena</span>
              <Input value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
            </label>
          </div>
          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row">
            <Button type="submit" disabled={isSubmitting} className="h-10 w-full rounded-xl bg-slate-950 px-4 text-white sm:w-auto">{isSubmitting ? "Čuvanje..." : "Sačuvaj firmu"}</Button>
            <Button type="button" variant="outline" className="h-10 w-full rounded-xl border-slate-200 bg-white shadow-none sm:w-auto" onClick={() => setIsFormOpen(false)}>Otkaži</Button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Summary label="Broj firmi" value={String(companies.length)} />
        <Summary label="Aktivnih zaposlenih" value={String(activeEmployees)} />
        <Summary label="Neizmiren saldo" value={formatCurrency(outstanding)} />
      </div>

      <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
        <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} className="h-11 rounded-xl border-slate-200 bg-white pl-10 shadow-none" placeholder="Pretraži firme, kontakt osobe ili grad..." />
          </div>
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => <button key={item} type="button" onClick={() => setFilter(item)} className={`rounded-xl px-3.5 py-2 text-sm font-medium ${filter === item ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-500 hover:text-slate-950"}`}>{item}</button>)}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3 md:hidden">
        {visible.map((company) => (
          <div key={company.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <Link href={`/meals/companies/${company.id}`} className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-violet-100 text-violet-700"><Building2 className="size-5" /></span>
              <div>
                <p className="font-semibold text-slate-900">{company.name}</p>
                <p className="mt-1 text-xs text-slate-500">{company.city}</p>
              </div>
            </Link>
            <div className="mt-3 space-y-1 text-sm text-slate-700">
              <p>Kontakt: {company.contactPerson}</p>
              <p>Telefon: {company.phone}</p>
              <p>Aktivni zaposlenici: {company.activeEmployees}</p>
              <p>Cijena obroka: {formatCurrency(company.mealPrice)}</p>
              <p>Neizmiren saldo: {formatCurrency(company.outstandingBalance)}</p>
            </div>
            <div className="mt-3"><StatusBadge status={company.status} /></div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button nativeButton={false} render={<Link href={`/meals/companies/${company.id}`} />} variant="outline" className="h-10">Detalji</Button>
              <Button type="button" variant="outline" className="h-10" onClick={() => confirmDelete(company)}>
                <Trash2 className="size-4" />
                Obriši
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-[24px] border border-slate-200 bg-white md:block">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            <tr>
              <th className="px-5 py-4">Firma</th>
              <th className="px-5 py-4">Kontakt osoba</th>
              <th className="px-5 py-4">Telefon</th>
              <th className="px-5 py-4">Aktivni zaposlenici</th>
              <th className="px-5 py-4">Cena obroka</th>
              <th className="px-5 py-4">Neizmiren saldo</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Akcije</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((company) => (
              <tr key={company.id} className="transition hover:bg-slate-50">
                <td className="px-5 py-4">
                  <Link href={`/meals/companies/${company.id}`} className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-2xl bg-violet-100 text-violet-700"><Building2 className="size-5" /></span>
                    <div>
                      <p className="font-semibold text-slate-900">{company.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{company.city}</p>
                    </div>
                  </Link>
                </td>
                <td className="px-5 py-4 text-slate-600">{company.contactPerson}</td>
                <td className="px-5 py-4 text-slate-600">{company.phone}</td>
                <td className="px-5 py-4 text-slate-600">{company.activeEmployees}</td>
                <td className="px-5 py-4 text-slate-600">{formatCurrency(company.mealPrice)}</td>
                <td className="px-5 py-4 text-slate-600">{formatCurrency(company.outstandingBalance)}</td>
                <td className="px-5 py-4"><StatusBadge status={company.status} /></td>
                <td className="px-5 py-4 text-right">
                  <Button type="button" variant="outline" className="h-9 rounded-xl border-slate-200" onClick={() => confirmDelete(company)}>
                    <Trash2 className="size-4" />
                    Obriši
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!visible.length && <div className="rounded-[20px] bg-white py-16 text-center ring-1 ring-slate-200"><Users className="mx-auto size-8 text-slate-300" /><p className="mt-4 font-medium text-slate-700">Nema pronađenih firmi</p></div>}

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Potvrdite brisanje firme</AlertDialogTitle>
            <AlertDialogDescription>
              Da li ste sigurni da želite obrisati ovu firmu?
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deleteError ? (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{deleteError}</p>
          ) : null}

          <AlertDialogFooter>
            <AlertDialogCancel render={<Button type="button" variant="outline" />}>Otkaži</AlertDialogCancel>
            <Button type="button" variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              <Trash2 className="size-4" />
              {isDeleting ? "Brisanje..." : "Obriši"}
            </Button>
          </AlertDialogFooter>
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

function Summary({ label, value }: { label: string; value: string }) {
  return <Card className="rounded-[18px] py-0 shadow-none ring-slate-200"><CardContent className="p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">{value}</p></CardContent></Card>;
}

function StatusBadge({ status }: { status: MealCompanyStatus }) {
  const styles = {
    Aktivan: "bg-green-100 text-green-700",
    Neaktivan: "bg-slate-100 text-slate-600",
    "Na čekanju": "bg-amber-100 text-amber-700",
  } as const;

  return <Badge className={styles[status]}>{status}</Badge>;
}

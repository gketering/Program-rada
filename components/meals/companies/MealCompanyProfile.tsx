"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Building2, CalendarDays, CircleDollarSign, Clock3,
  FileText, Mail, MapPin, Phone, Receipt, StickyNote, Truck,
  Trash2, UserRound, Users,
} from "lucide-react";
import { deleteMealCompanyAction } from "@/app/meals/companies/actions";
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
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/format-currency";
import type { MealCompany } from "@/types/meals";

const tabs = ["General", "Commercial", "Delivery", "Orders", "Statistics", "Invoices", "Payments", "Notes"] as const;
type Tab = (typeof tabs)[number];
const tabLabels: Record<Tab, string> = {
  General: "Opšti podaci",
  Commercial: "Komercijalno",
  Delivery: "Dostava",
  Orders: "Podešavanja narudžbi",
  Statistics: "Statistika",
  Invoices: "Fakture",
  Payments: "Plaćanja",
  Notes: "Napomene",
};

export function MealCompanyProfile({ company }: { company: MealCompany }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("General");
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isDeleting, startDeleting] = useTransition();

  function handleDelete() {
    const formData = new FormData();
    formData.set("id", company.id);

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
      router.replace("/meals/companies?toast=deleted");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <header>
        <Button nativeButton={false} render={<Link href="/meals/companies" />} variant="ghost" className="-ml-2 mb-4 text-slate-500"><ArrowLeft className="size-4" /> Firme</Button>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{company.name}</h1>
              <Badge className={company.status === "Aktivan" ? "bg-green-100 text-green-700" : company.status === "Na čekanju" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"}>{company.status}</Badge>
            </div>
            <p className="mt-3 text-sm text-slate-500">{company.address} · {company.city}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="h-10 rounded-xl border-slate-200 shadow-none">Izmijeni firmu</Button>
            <Button variant="destructive" className="h-10 rounded-xl" onClick={() => { setDeleteError(null); setIsDeleteOpen(true); }}>
              <Trash2 className="size-4" />
              Obriši
            </Button>
          </div>
        </div>
      </header>

      <nav className="overflow-x-auto rounded-2xl bg-white p-1.5 ring-1 ring-slate-200">
        <div className="flex min-w-max gap-1">{tabs.map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={`rounded-xl px-5 py-2.5 text-sm font-medium ${tab === item ? "bg-slate-950 text-white" : "text-slate-500 hover:bg-slate-50 hover:text-slate-950"}`}>{tabLabels[item]}</button>)}</div>
      </nav>

      {tab === "General" && <General company={company} />}
      {tab === "Commercial" && <Commercial company={company} />}
      {tab === "Delivery" && <Delivery company={company} />}
      {tab === "Orders" && <Orders company={company} />}
      {tab === "Statistics" && <Statistics company={company} />}
      {tab === "Invoices" && <Invoices company={company} />}
      {tab === "Payments" && <Payments company={company} />}
      {tab === "Notes" && <Notes company={company} />}

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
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

function General({ company }: { company: MealCompany }) {
  return <div className="grid gap-5 lg:grid-cols-3">
    <Info title="Osnovni podaci" icon={Building2} tone="violet"><Strong>{company.name}</Strong><Muted>{company.address}</Muted></Info>
    <Info title="Kontakt" icon={UserRound} tone="blue"><Strong>{company.contactPerson}</Strong><Muted>{company.phone}</Muted></Info>
    <Info title="Elektronska pošta" icon={Mail} tone="green"><Strong>{company.email}</Strong><Muted>Za obaveštenja i dokumenta</Muted></Info>
    <Info title="Identifikacija" icon={FileText} tone="orange"><Muted>JIB: {company.jib}</Muted><Muted>PIB: {company.pib}</Muted></Info>
    <Info title="Grad i lokacija" icon={MapPin} tone="violet"><Strong>{company.city}</Strong><Muted>{company.deliveryAddress}</Muted></Info>
    <Info title="Dostava" icon={Truck} tone="blue"><Strong>{company.deliveryTime}</Strong><Muted>{company.deliveryNotes}</Muted></Info>
  </div>;
}

function Commercial({ company }: { company: MealCompany }) {
  return <div className="grid gap-5 md:grid-cols-3">
    <Info title="Cena obroka" icon={CircleDollarSign} tone="green"><Metric>{formatCurrency(company.mealPrice)}</Metric><Muted>Po obroku</Muted></Info>
    <Info title="Uslovi plaćanja" icon={Receipt} tone="violet"><Strong>{company.paymentTerms}</Strong><Muted>{company.paymentMethod}</Muted></Info>
    <Info title="PDV uključen" icon={FileText} tone="blue"><Strong>{company.vatIncluded ? "Da" : "Ne"}</Strong><Muted>Status komercijalne saradnje</Muted></Info>
    <Info title="Status saradnje" icon={Users} tone="orange"><Strong>{company.cooperationStatus}</Strong><Muted>Operativni status</Muted></Info>
  </div>;
}

function Delivery({ company }: { company: MealCompany }) {
  return <div className="grid gap-5 lg:grid-cols-2">
    <Info title="Adresa isporuke" icon={MapPin} tone="violet"><Strong>{company.deliveryAddress}</Strong><Muted>{company.city}</Muted></Info>
    <Info title="Vreme dostave" icon={Clock3} tone="blue"><Strong>{company.deliveryTime}</Strong><Muted>Planirani termin isporuke</Muted></Info>
    <Info title="Napomene za dostavu" icon={Truck} tone="green"><Muted>{company.deliveryNotes}</Muted></Info>
  </div>;
}

function Orders({ company }: { company: MealCompany }) {
  return <div className="grid gap-5 lg:grid-cols-2">
    <Info title="Tip narudžbe" icon={CalendarDays} tone="violet"><Strong>{company.orderMode}</Strong><Muted>Ovo je trenutni model potvrde dnevnih količina.</Muted></Info>
    <Info title="Radni dani" icon={CalendarDays} tone="blue"><Strong>{company.workingDays.join(", ")}</Strong><Muted>Izabrani dani u nedelji</Muted></Info>
  </div>;
}

function Statistics({ company }: { company: MealCompany }) {
  return <div className="grid gap-5 md:grid-cols-5">
    <Info title="Isporučeno obroka" icon={Users} tone="green"><Metric>{company.totalDeliveredMeals}</Metric><Muted>Ukupno</Muted></Info>
    <Info title="Prihodi" icon={CircleDollarSign} tone="violet"><Metric>{formatCurrency(company.totalRevenue)}</Metric><Muted>Ukupno</Muted></Info>
    <Info title="Prosečno dnevno" icon={CalendarDays} tone="blue"><Metric>{company.averageDailyMeals}</Metric><Muted>Po danu</Muted></Info>
    <Info title="Prva isporuka" icon={Truck} tone="orange"><Strong>{company.firstDelivery}</Strong></Info>
    <Info title="Poslednja isporuka" icon={Truck} tone="slate"><Strong>{company.lastDelivery}</Strong></Info>
  </div>;
}

function Invoices({ company }: { company: MealCompany }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-7"><h2 className="text-lg font-semibold text-slate-950">Fakture</h2><p className="mt-2 text-sm text-slate-500">Lista faktura za {company.name} će biti prikazana ovde.</p></CardContent></Card>;
}

function Payments({ company }: { company: MealCompany }) {
  return <div className="grid gap-5 md:grid-cols-3">
    <Info title="Neizmiren saldo" icon={CircleDollarSign} tone="green"><Metric>{formatCurrency(company.outstandingBalance)}</Metric><Muted>Trenutno stanje</Muted></Info>
    <Info title="Dospela potraživanja" icon={Receipt} tone="orange"><Strong>{company.overdueInvoices}</Strong><Muted>Broj neplaćenih faktura</Muted></Info>
    <Info title="Poslednja uplata" icon={Receipt} tone="violet"><Strong>{company.lastPayment}</Strong></Info>
  </div>;
}

function Notes({ company }: { company: MealCompany }) {
  return <Card className="rounded-[20px] py-0 shadow-none ring-slate-200"><CardContent className="p-7"><div className="flex items-center gap-3"><StickyNote className="size-5 text-violet-600" /><h2 className="text-lg font-semibold text-slate-950">Interni komentar</h2></div><p className="mt-5 text-sm leading-7 text-slate-600">{company.notes}</p></CardContent></Card>;
}

function Info({ title, icon: Icon, tone, children, className = "" }: { title: string; icon: React.ElementType; tone: "violet" | "blue" | "green" | "orange" | "slate"; children: React.ReactNode; className?: string }) {
  const colors = { violet: "bg-violet-100 text-violet-700", blue: "bg-blue-100 text-blue-700", green: "bg-green-100 text-green-700", orange: "bg-orange-100 text-orange-700", slate: "bg-slate-100 text-slate-700" };
  return <Card className={`rounded-[20px] py-0 shadow-none ring-slate-200 ${className}`}><CardContent className="p-6"><div className="mb-6 flex items-center gap-3"><span className={`flex size-10 items-center justify-center rounded-xl ${colors[tone]}`}><Icon className="size-5" /></span><p className="text-sm font-medium text-slate-500">{title}</p></div><div className="space-y-2">{children}</div></CardContent></Card>;
}
function Strong({ children }: { children: React.ReactNode }) { return <p className="text-xl font-semibold text-slate-950">{children}</p>; }
function Metric({ children }: { children: React.ReactNode }) { return <p className="text-3xl font-semibold tracking-[-0.04em] text-slate-950">{children}</p>; }
function Muted({ children }: { children: React.ReactNode }) { return <p className="text-sm text-slate-500">{children}</p>; }

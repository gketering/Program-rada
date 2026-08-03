"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp, Send } from "lucide-react";
import { reserveDocumentNumber } from "@/lib/document-numbering";
import { formatCurrency } from "@/lib/format-currency";
import { getMealCompanies } from "@/lib/meals-companies-store";
import { downloadClientInvoicePdf } from "@/components/offers/pdf/download-client-invoice-pdf";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { MealCompany, MealInvoice, MealInvoiceStatus } from "@/types/meals";
import type { CompanySettings } from "@/types/company";

const STORAGE_KEY = "gataric-meal-invoices";
const monthLabels = [
  "Januar",
  "Februar",
  "Mart",
  "April",
  "Maj",
  "Juni",
  "Juli",
  "Avgust",
  "Septembar",
  "Oktobar",
  "Novembar",
  "Decembar",
] as const;

const statusOptions: Array<{ value: MealInvoiceStatus | "All"; label: string }> = [
  { value: "All", label: "Svi statusi" },
  { value: "Neplaćena", label: "Neplaćena" },
  { value: "Plaćena", label: "Plaćena" },
];

function normalizeInvoiceStatus(status: unknown): MealInvoiceStatus {
  return status === "Plaćena" ? "Plaćena" : "Neplaćena";
}

function readStoredInvoices(): MealInvoice[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const parsed = JSON.parse(stored) as MealInvoice[];
    return parsed.map((invoice) => ({ ...invoice, status: normalizeInvoiceStatus(invoice.status) }));
  } catch {
    return [];
  }
}

type CreateInvoiceFormState = {
  companyId: string;
  month: number;
  meals: string;
  price: string;
};

function createInvoice(company: MealCompany, month: number, year: number, invoiceNumber: string): MealInvoice {
  const billingPeriod = `${monthLabels[month - 1]} ${year}`;
  const totalMeals = Math.max(20, Math.round(company.activeEmployees * 0.65));
  const totalAmount = totalMeals * company.mealPrice;
  const normalizedNumber = invoiceNumber.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "");

  return {
    id: `invoice-${normalizedNumber}`,
    invoiceNumber,
    companyId: company.id,
    companyName: company.name,
    billingPeriod,
    month,
    year,
    issueDate: `${String(dayFromMonth(month, year)).padStart(2, "0")}.${String(month).padStart(2, "0")}.${year}`,
    dueDate: `${String(dayFromMonth(month, year) + 14).padStart(2, "0")}.${String(month).padStart(2, "0")}.${year}`,
    totalMeals,
    unitPrice: company.mealPrice,
    totalAmount,
    status: "Neplaćena",
    createdAt: new Date().toISOString(),
    items: [
      {
        description: totalMeals === 1 ? "OBROK" : "OBROCI",
        quantity: totalMeals,
        unitPrice: company.mealPrice,
        total: totalAmount,
      },
    ],
  };
}

function dayFromMonth(month: number, year: number) {
  return new Date(year, month, 0).getDate();
}

export function MealInvoicingWorkspace() {
  const [month, setMonth] = useState(1);
  const [year, setYear] = useState(1);
  const [companyFilter, setCompanyFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<MealInvoiceStatus | "All">("All");
  const [invoices, setInvoices] = useState<MealInvoice[]>([]);
  const [mealCompanies, setMealCompanies] = useState<MealCompany[]>([]);
  const [createForm, setCreateForm] = useState<CreateInvoiceFormState>({ companyId: "", month: 1, meals: "", price: "" });
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const now = new Date();
    const nextMonth = now.getMonth() + 1;
    const nextYear = now.getFullYear();

    const timer = window.setTimeout(() => {
      setMonth(nextMonth);
      setYear(nextYear);
      setCreateForm((current) => ({ ...current, month: nextMonth }));

      setInvoices(readStoredInvoices());

      const companies = getMealCompanies();
      setMealCompanies(companies);
      if (companies[0]) {
        setCreateForm((current) => ({ ...current, companyId: companies[0].id }));
      }

      setMounted(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!mounted || typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
  }, [invoices, mounted]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const matchesMonth = invoice.month === month;
      const matchesYear = invoice.year === year;
      const matchesCompany = companyFilter === "All" || invoice.companyId === companyFilter;
      const matchesStatus = statusFilter === "All" || invoice.status === statusFilter;
      return matchesMonth && matchesYear && matchesCompany && matchesStatus;
    });
  }, [companyFilter, invoices, month, statusFilter, year]);

  const calculatedTotal = useMemo(() => {
    const mealsValue = Number.parseInt(createForm.meals, 10);
    const priceValue = Number.parseFloat(createForm.price);
    if (!Number.isFinite(mealsValue) || !Number.isFinite(priceValue) || mealsValue <= 0 || priceValue <= 0) {
      return null;
    }
    return mealsValue * priceValue;
  }, [createForm.meals, createForm.price]);

  function handleCreateInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const companyId = createForm.companyId.trim();
    const mealsValue = Number.parseInt(createForm.meals, 10);
    const priceValue = Number.parseFloat(createForm.price);

    if (!companyId) {
      setFormError("Odaberite firmu.");
      return;
    }

    if (!Number.isFinite(mealsValue) || mealsValue <= 0) {
      setFormError("Unesite važeći broj obroka.");
      return;
    }

    if (!Number.isFinite(priceValue) || priceValue <= 0) {
      setFormError("Unesite važeću cijenu po obroku.");
      return;
    }

    const company = mealCompanies.find((item) => item.id === companyId);
    if (!company) {
      setFormError("Odabrana firma nije pronađena.");
      return;
    }

    const invoiceNumber = reserveDocumentNumber("invoice", new Date(year, month - 1, 1));
    const totalAmount = mealsValue * priceValue;
    const newInvoice: MealInvoice = {
      ...createInvoice(company, month, year, invoiceNumber),
      totalMeals: mealsValue,
      unitPrice: priceValue,
      totalAmount,
      items: [
        {
          description: `Obroci za zaposlene – ${monthLabels[month - 1]} ${year}`,
          quantity: mealsValue,
          unitPrice: priceValue,
          total: totalAmount,
        },
      ],
    };

    const nextInvoices = [...invoices, newInvoice];
    setInvoices(nextInvoices);
    setCompanyFilter(company.id);
    setCreateForm({ companyId, month, meals: "", price: "" });
    setFormSuccess(`Faktura ${newInvoice.invoiceNumber} je uspješno kreirana.`);
  }

  function openInvoiceDetails(invoiceId: string) {
    router.push(`/meals/invoicing/${invoiceId}`);
  }

  async function exportInvoice(invoice: MealInvoice) {
    const mealCompany = mealCompanies.find((item) => item.id === invoice.companyId);
    const companySettings: CompanySettings = {
      companyName: invoice.companyName,
      address: mealCompany?.address ?? "",
      city: mealCompany?.city ?? "",
      postalCode: mealCompany?.postalCode ?? "",
      jib: mealCompany?.jib ?? "",
      vatNumber: "",
      logoUrl: "/brand/logo.png",
      bankName: "NLB Banka Banja Luka",
      bankAccount: "5621508222483034",
      phone: "+381 11 000 0000",
      email: "office@gataric-os.local",
      website: "gataric-os.local",
      instagram: "@gataric.os",
    };

    await downloadClientInvoicePdf({
      client: invoice.companyName,
      clientDetails: {
        companyName: invoice.companyName,
        address: mealCompany?.address ?? "",
        postalCode: mealCompany?.postalCode ?? "",
        city: mealCompany?.city ?? "",
        jib: mealCompany?.jib ?? "",
        contactPerson: mealCompany?.contactPerson ?? "",
        phone: mealCompany?.phone ?? "",
      },
      eventDate: `${invoice.year}-${String(invoice.month).padStart(2, "0")}-${String(new Date(invoice.year, invoice.month, 0).getDate()).padStart(2, "0")}`,
      finalAmount: invoice.totalAmount,
      serviceTotal: invoice.totalAmount,
      advanceAmount: 0,
      issuedAt: invoice.issueDate,
      documentNumber: invoice.invoiceNumber,
      description: invoice.items[0]?.description ?? (invoice.items.length > 1 ? "OBROCI" : "OBROK"),
      invoiceItems: [
        {
          description: invoice.items[0]?.description ?? (invoice.items.length > 1 ? "OBROCI" : "OBROK"),
          quantity: invoice.totalMeals,
          unitPrice: invoice.unitPrice,
          total: invoice.totalAmount,
        },
      ],
      company: companySettings,
    });
  }

  function markAsPaid(invoiceId: string) {
    setInvoices((current) =>
      current.map((invoice) => (invoice.id === invoiceId ? { ...invoice, status: "Plaćena" as MealInvoiceStatus } : invoice)),
    );
  }

  if (!mounted) {
    return <div className="rounded-[24px] bg-white p-10 text-sm text-slate-500 ring-1 ring-slate-200">Učitavanje fakturacija...</div>;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Fakturisanje</h1>
          <p className="mt-2 text-sm text-slate-500">Kreirajte novu fakturu za obroke u nekoliko koraka i odmah je dodajte u arhivu.</p>
        </div>
      </header>

      <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-5">
          <form onSubmit={handleCreateInvoice} className="space-y-4">
            <div className="grid gap-4 xl:grid-cols-[1.3fr_0.8fr_0.8fr_0.8fr_0.7fr]">
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Firma</span>
                <select value={createForm.companyId} onChange={(event) => setCreateForm((current) => ({ ...current, companyId: event.target.value }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  <option value="">Odaberite firmu</option>
                  {mealCompanies.map((company) => (
                    <option key={company.id} value={company.id}>{company.name}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Godina</span>
                <select value={year} onChange={(event) => setYear(Number(event.target.value))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  {[year - 1, year, year + 1].map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Mjesec obračuna</span>
                <select value={createForm.month} onChange={(event) => setCreateForm((current) => ({ ...current, month: Number(event.target.value) }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  {monthLabels.map((label, index) => (
                    <option key={label} value={index + 1}>{label}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Broj obroka</span>
                <Input type="number" min="1" value={createForm.meals} onChange={(event) => setCreateForm((current) => ({ ...current, meals: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Cijena po obroku (KM)</span>
                <Input type="number" min="0" step="0.01" value={createForm.price} onChange={(event) => setCreateForm((current) => ({ ...current, price: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
            </div>

            <div className="flex flex-col gap-4 rounded-[20px] bg-slate-50 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">Ukupno = Broj obroka × Cijena po obroku</p>
                <p className="mt-1 text-sm text-slate-500">Automatski će se popuniti iznos na novoj fakturi.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-white px-4 py-3 text-right shadow-sm">
                  <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Ukupno</p>
                  <p className="mt-1 text-lg font-semibold text-slate-950">{calculatedTotal === null ? "0,00 KM" : formatCurrency(calculatedTotal)}</p>
                </div>
                <Button type="submit" className="h-11 rounded-xl bg-slate-950 px-5 text-white">Generiši fakturu</Button>
              </div>
            </div>

            {formError ? <p className="text-sm font-medium text-rose-600">{formError}</p> : null}
            {formSuccess ? <p className="text-sm font-medium text-emerald-600">{formSuccess}</p> : null}
          </form>
        </CardContent>
      </Card>

      <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
        <CardContent className="grid gap-4 p-4 lg:grid-cols-4">
          <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>Mjesec</span>
            <select value={month} onChange={(event) => setMonth(Number(event.target.value))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
              {monthLabels.map((label, index) => (
                <option key={label} value={index + 1}>{label}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>Godina</span>
            <select value={year} onChange={(event) => setYear(Number(event.target.value))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
              {[year - 1, year, year + 1].map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>Firma</span>
            <select value={companyFilter} onChange={(event) => setCompanyFilter(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
              <option value="All">Sve firme</option>
              {mealCompanies.map((company) => (
                <option key={company.id} value={company.id}>{company.name}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm font-medium text-slate-700">
            <span>Status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as MealInvoiceStatus | "All")} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
              {statusOptions.map((status) => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </select>
          </label>
        </CardContent>
      </Card>

      <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-0">
          <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/70 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Arhiva faktura</h2>
              <p className="mt-1 text-sm text-slate-500">Sve generisane fakture ostaju ovdje do ručnog brisanja.</p>
            </div>
            <div className="text-sm text-slate-500">Kliknite na „Detalji“ da otvorite izabranu fakturu.</div>
          </div>

          <div className="overflow-hidden rounded-b-[24px]">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Broj fakture</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Firma</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Period</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Ukupno obroka</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Iznos</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Akcije</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{invoice.invoiceNumber}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{invoice.companyName}</td>
                    <td className="px-4 py-3 text-slate-600">{invoice.billingPeriod}</td>
                    <td className="px-4 py-3 text-slate-600">{invoice.totalMeals}</td>
                    <td className="px-4 py-3 text-slate-600">{formatCurrency(invoice.totalAmount)}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className={invoice.status === "Plaćena" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}>{invoice.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" onClick={() => openInvoiceDetails(invoice.id)} className="h-8 rounded-lg border-slate-200 bg-white shadow-none">Detalji</Button>
                        <Button variant="outline" size="sm" onClick={() => void exportInvoice(invoice)} className="h-8 rounded-lg border-slate-200 bg-white shadow-none"><FileUp className="mr-1 size-3" /> PDF</Button>
                        <Button variant="outline" size="sm" onClick={() => markAsPaid(invoice.id)} className="h-8 rounded-lg border-slate-200 bg-white shadow-none"><Send className="mr-1 size-3" />{invoice.status === "Plaćena" ? "Plaćena" : "Evidentiraj uplatu"}</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


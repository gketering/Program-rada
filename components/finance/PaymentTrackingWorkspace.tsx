"use client";

import { useMemo, useState } from "react";
import { FileDown, Search, Send, Wallet2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/format-currency";
import { downloadClientInvoicePdf } from "@/components/offers/pdf/download-client-invoice-pdf";
import type { CompanySettings } from "@/types/company";
import type { MealInvoice, MealInvoiceStatus } from "@/types/meals";
import type { PaymentCompanyInfo } from "@/lib/db/repositories/payment-tracking-repository";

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

type PaymentSummary = {
  totalToCollect: number;
  paidAmount: number;
  unpaidCount: number;
  paidCount: number;
};

function todayValue() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function recalculateSummary(invoices: MealInvoice[]): PaymentSummary {
  return invoices.reduce(
    (acc, invoice) => {
      acc.totalToCollect += invoice.totalAmount;
      if (invoice.status === "Plaćena") {
        acc.paidAmount += invoice.totalAmount;
        acc.paidCount += 1;
      } else {
        acc.unpaidCount += 1;
      }
      return acc;
    },
    {
      totalToCollect: 0,
      paidAmount: 0,
      unpaidCount: 0,
      paidCount: 0,
    },
  );
}

export function PaymentTrackingWorkspace({
  initialInvoices,
  initialSummary,
  companyInfoById,
}: {
  initialInvoices: MealInvoice[];
  initialSummary: PaymentSummary;
  companyInfoById: Record<string, PaymentCompanyInfo>;
}) {
  const [invoices, setInvoices] = useState<MealInvoice[]>(initialInvoices);
  const [summary, setSummary] = useState<PaymentSummary>(initialSummary);
  const [search, setSearch] = useState("");
  const [companyFilter, setCompanyFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<MealInvoiceStatus | "All">("All");
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [paymentInvoice, setPaymentInvoice] = useState<MealInvoice | null>(null);
  const [paymentDate, setPaymentDate] = useState(todayValue());
  const [paymentMethod, setPaymentMethod] = useState("Tekući račun");
  const [paymentNote, setPaymentNote] = useState("");

  const companies = useMemo(() => {
    const unique = Array.from(new Set(invoices.map((invoice) => invoice.companyName)));
    return unique.sort();
  }, [invoices]);

  const years = useMemo(() => {
    const unique = Array.from(new Set(invoices.map((invoice) => invoice.year))).sort((a, b) => b - a);
    return unique;
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return invoices.filter((invoice) => {
      const matchesSearch =
        searchTerm.length === 0 ||
        invoice.invoiceNumber.toLowerCase().includes(searchTerm) ||
        invoice.companyName.toLowerCase().includes(searchTerm) ||
        invoice.billingPeriod.toLowerCase().includes(searchTerm);

      const matchesCompany = companyFilter === "All" || invoice.companyName === companyFilter;
      const matchesYear = yearFilter === "All" || String(invoice.year) === yearFilter;
      const matchesMonth = monthFilter === "All" || invoice.month === Number(monthFilter);
      const matchesStatus = statusFilter === "All" || invoice.status === statusFilter;

      return matchesSearch && matchesCompany && matchesYear && matchesMonth && matchesStatus;
    });
  }, [companyFilter, invoices, monthFilter, search, statusFilter, yearFilter]);

  const selectedInvoice = useMemo(() => {
    if (!filteredInvoices.length) return null;
    return filteredInvoices.find((invoice) => invoice.id === selectedInvoiceId) ?? filteredInvoices[0] ?? null;
  }, [filteredInvoices, selectedInvoiceId]);

  async function exportInvoice(invoice: MealInvoice) {
    const mealCompany = companyInfoById[invoice.companyId];
    const companySettings: CompanySettings = {
      companyName: invoice.companyName,
      address: mealCompany?.address ?? "",
      city: mealCompany?.city ?? "",
      postalCode: mealCompany?.postalCode ?? "",
      jib: mealCompany?.jib ?? "",
      vatNumber: "",
      bankName: "NLB Banka Banja Luka",
      bankAccount: "5621508222483034",
      phone: mealCompany?.phone ?? "",
      email: mealCompany?.email ?? "",
      website: "",
      instagram: "",
      logoUrl: "/brand/logo.png",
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

  function handleConfirmPayment() {
    if (!paymentInvoice) return;

    const nextInvoices: MealInvoice[] = invoices.map((invoice) =>
      invoice.id === paymentInvoice.id
        ? {
            ...invoice,
            status: "Plaćena" as MealInvoiceStatus,
            paidAt: paymentDate,
            paymentMethod: paymentMethod.trim() || "Tekući račun",
            paymentNote: paymentNote.trim(),
            paymentAmount: invoice.totalAmount,
          }
        : invoice,
    );

    setInvoices(nextInvoices);
    setSummary(recalculateSummary(nextInvoices));
    setPaymentInvoice(null);
    setPaymentDate(todayValue());
    setPaymentMethod("Tekući račun");
    setPaymentNote("");
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Naplata</h1>
          <p className="mt-2 text-sm text-slate-500">Praćenje naplate faktura i evidencija uplata u jednom mjestu.</p>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Ukupno za naplatu</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{formatCurrency(summary.totalToCollect)}</p>
              </div>
              <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                <Wallet2 className="size-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Naplaćeno</p>
                <p className="mt-2 text-2xl font-semibold text-emerald-700">{formatCurrency(summary.paidAmount)}</p>
              </div>
              <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700">
                <Send className="size-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Neplaćene fakture</p>
                <p className="mt-2 text-2xl font-semibold text-amber-700">{summary.unpaidCount}</p>
              </div>
              <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                <Wallet2 className="size-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Plaćene fakture</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{summary.paidCount}</p>
              </div>
              <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                <FileDown className="size-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-4">
          <div className="grid gap-3 lg:grid-cols-5">
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Pretraga</span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Broj, firma, period" className="h-10 rounded-xl border-slate-200 bg-white pl-9" />
              </div>
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Firma</span>
              <select value={companyFilter} onChange={(event) => setCompanyFilter(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                <option value="All">Sve firme</option>
                {companies.map((company) => (
                  <option key={company} value={company}>{company}</option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Godina</span>
              <select value={yearFilter} onChange={(event) => setYearFilter(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                <option value="All">Sve godine</option>
                {years.map((year) => (
                  <option key={year} value={String(year)}>{year}</option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Mjesec</span>
              <select value={monthFilter} onChange={(event) => setMonthFilter(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                <option value="All">Svi mjeseci</option>
                {monthLabels.map((label, index) => (
                  <option key={label} value={String(index + 1)}>{label}</option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Status</span>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as MealInvoiceStatus | "All")} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                <option value="All">Svi statusi</option>
                <option value="Neplaćena">Neplaćena</option>
                <option value="Plaćena">Plaćena</option>
              </select>
            </label>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-0">
            <div className="overflow-hidden rounded-[24px]">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Broj fakture</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Firma</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Period</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Datum izdavanja</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Datum dospijeća</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Iznos</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Akcije</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">{invoice.invoiceNumber}</td>
                      <td className="px-4 py-3 text-slate-700">{invoice.companyName}</td>
                      <td className="px-4 py-3 text-slate-700">{invoice.billingPeriod}</td>
                      <td className="px-4 py-3 text-slate-700">{invoice.issueDate}</td>
                      <td className="px-4 py-3 text-slate-700">{invoice.dueDate}</td>
                      <td className="px-4 py-3 font-semibold text-slate-950">{formatCurrency(invoice.totalAmount)}</td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary" className={invoice.status === "Plaćena" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}>
                          {invoice.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline" size="sm" onClick={() => setSelectedInvoiceId(invoice.id)} className="h-8 rounded-lg border-slate-200 bg-white shadow-none">Pregled</Button>
                          <Button variant="outline" size="sm" onClick={() => void exportInvoice(invoice)} className="h-8 rounded-lg border-slate-200 bg-white shadow-none">PDF</Button>
                          <Button variant="outline" size="sm" onClick={() => setPaymentInvoice(invoice)} className="h-8 rounded-lg border-slate-200 bg-white shadow-none">Uplata</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
          <CardContent className="space-y-4 p-5">
            {selectedInvoice ? (
              <>
                <div>
                  <p className="text-sm font-semibold text-slate-950">Pregled fakture</p>
                  <p className="mt-1 text-sm text-slate-500">Detalji odabrane fakture i stanje naplate.</p>
                </div>
                <div className="rounded-[20px] bg-slate-50 p-4 text-sm text-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Broj fakture</span>
                    <span className="font-semibold text-slate-950">{selectedInvoice.invoiceNumber}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-slate-500">Firma</span>
                    <span className="font-semibold text-slate-950">{selectedInvoice.companyName}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-slate-500">Period</span>
                    <span className="font-semibold text-slate-950">{selectedInvoice.billingPeriod}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-slate-500">Iznos</span>
                    <span className="font-semibold text-slate-950">{formatCurrency(selectedInvoice.totalAmount)}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-slate-500">Status</span>
                    <Badge variant="secondary" className={selectedInvoice.status === "Plaćena" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}>{selectedInvoice.status}</Badge>
                  </div>
                  {selectedInvoice.paidAt ? (
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-slate-500">Datum uplate</span>
                      <span className="font-semibold text-slate-950">{selectedInvoice.paidAt}</span>
                    </div>
                  ) : null}
                </div>
              </>
            ) : (
              <div className="rounded-[20px] bg-slate-50 p-6 text-center text-sm text-slate-500">Nema faktura za trenutni filter.</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={Boolean(paymentInvoice)} onOpenChange={(value) => (!value ? setPaymentInvoice(null) : null)}>
        <DialogContent className="max-w-lg rounded-[24px] p-6">
          <DialogHeader>
            <DialogTitle>Evidentiraj uplatu</DialogTitle>
            <DialogDescription>Potvrdite uplatu u punom iznosu za odabranu fakturu.</DialogDescription>
          </DialogHeader>

          {paymentInvoice ? (
            <div className="space-y-4">
              <div className="rounded-[18px] bg-slate-50 p-4 text-sm text-slate-700">
                <div className="flex items-center justify-between">
                  <span>Faktura</span>
                  <span className="font-semibold text-slate-950">{paymentInvoice.invoiceNumber}</span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span>Iznos</span>
                  <span className="font-semibold text-slate-950">{formatCurrency(paymentInvoice.totalAmount)}</span>
                </div>
              </div>

              <label className="space-y-2 block text-sm text-slate-700">
                <span>Datum uplate</span>
                <Input type="date" value={paymentDate} onChange={(event) => setPaymentDate(event.target.value)} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>

              <label className="space-y-2 block text-sm text-slate-700">
                <span>Način plaćanja</span>
                <Input value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>

              <label className="space-y-2 block text-sm text-slate-700">
                <span>Napomena</span>
                <Textarea value={paymentNote} onChange={(event) => setPaymentNote(event.target.value)} rows={3} className="min-h-24 rounded-xl border-slate-200 bg-white" />
              </label>
            </div>
          ) : null}

          <DialogFooter className="mt-2">
            <Button variant="outline" onClick={() => setPaymentInvoice(null)} className="h-10 rounded-xl border-slate-200 bg-white shadow-none">Otkaži</Button>
            <Button onClick={handleConfirmPayment} className="h-10 rounded-xl bg-slate-950 px-4 text-white">Potvrdi uplatu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

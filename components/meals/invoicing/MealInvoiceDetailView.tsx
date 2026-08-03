"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Download, FileText, Printer, Trash2, Send, PencilLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { downloadClientInvoicePdf } from "@/components/offers/pdf/download-client-invoice-pdf";
import { formatCurrency } from "@/lib/format-currency";
import { getMealCompanies } from "@/lib/meals-companies-store";
import type { CompanySettings } from "@/types/company";
import type { MealInvoice, MealInvoiceStatus } from "@/types/meals";

const STORAGE_KEY = "gataric-meal-invoices";

function readInvoices(): MealInvoice[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const parsed = JSON.parse(stored) as MealInvoice[];
    return parsed.map((invoice) => ({ ...invoice, status: normalizeInvoiceStatus(invoice.status) }));
  } catch {
    return [];
  }
}

function persistInvoices(invoices: MealInvoice[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
}

function getInvoiceDescription(invoice: MealInvoice) {
  return invoice.items[0]?.description ?? (invoice.items.length > 1 ? "OBROCI" : "OBROK");
}

function normalizeInvoiceStatus(status: unknown): MealInvoiceStatus {
  return status === "Plaćena" ? "Plaćena" : "Neplaćena";
}

function getStatusLabel(status: MealInvoiceStatus) {
  return status;
}

export function MealInvoiceDetailView() {
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const invoiceId = params?.id;

  const [invoices, setInvoices] = useState<MealInvoice[]>(() => readInvoices());
  const [isEditing, setIsEditing] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [editedDescription, setEditedDescription] = useState("");
  const [editedIssueDate, setEditedIssueDate] = useState("");
  const [editedDueDate, setEditedDueDate] = useState("");

  const invoice = useMemo(() => {
    if (!invoiceId) return null;
    return invoices.find((item) => item.id === invoiceId) ?? null;
  }, [invoiceId, invoices]);

  const isLoaded = invoices.length > 0 || !invoiceId;

  async function handleExport() {
    if (!invoice) return;

    const mealCompany = getMealCompanies().find((item) => item.id === invoice.companyId);
    const companySettings: CompanySettings = {
      companyName: invoice.companyName,
      address: mealCompany?.address ?? "",
      city: mealCompany?.city ?? "",
      postalCode: mealCompany?.postalCode ?? "",
      jib: mealCompany?.jib ?? "",
      vatNumber: "",
      bankAccount: "5621508222483034",
      bankName: "NLB Banka Banja Luka",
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
      description: getInvoiceDescription(invoice),
      invoiceItems: [
        {
          description: getInvoiceDescription(invoice),
          quantity: invoice.totalMeals,
          unitPrice: invoice.unitPrice,
          total: invoice.totalAmount,
        },
      ],
      company: companySettings,
    });
  }

  function handleSaveEdit() {
    if (!invoice) return;

    const updatedInvoice: MealInvoice = {
      ...invoice,
      issueDate: editedIssueDate,
      dueDate: editedDueDate,
      items: invoice.items.map((item, index) =>
        index === 0 ? { ...item, description: editedDescription.trim() || getInvoiceDescription(invoice) } : item,
      ),
    };

    const nextInvoices = invoices.map((item) => (item.id === invoice.id ? updatedInvoice : item));
    setInvoices(nextInvoices);
    persistInvoices(nextInvoices);
    setIsEditing(false);
  }

  function handleDeleteRequest() {
    if (!invoice) return;
    setDeleteConfirmOpen(true);
  }

  function handleDeleteConfirm() {
    if (!invoice) return;
    const nextInvoices = invoices.filter((item) => item.id !== invoice.id);
    setInvoices(nextInvoices);
    persistInvoices(nextInvoices);
    setDeleteConfirmOpen(false);
    router.push("/meals/invoicing");
  }

  function handleMarkAsPaid() {
    if (!invoice) return;
    const nextInvoices: MealInvoice[] = invoices.map((item) =>
      item.id === invoice.id ? { ...item, status: "Plaćena" as MealInvoiceStatus } : item,
    );
    setInvoices(nextInvoices);
    persistInvoices(nextInvoices);
  }

  function handlePrint() {
    if (!invoice) return;

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;

    const html = `<!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>Faktura</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
            h1 { margin-bottom: 8px; }
            .meta { margin-bottom: 16px; color: #444; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { border-bottom: 1px solid #ddd; padding: 6px 0; text-align: left; }
            .total { font-weight: 700; margin-top: 12px; }
          </style>
        </head>
        <body>
          <h1>FAKTURA</h1>
          <div class="meta">Broj fakture: ${invoice.invoiceNumber}<br />Kupac: ${invoice.companyName}<br />Datum: ${invoice.issueDate}</div>
          <table>
            <thead>
              <tr><th>Opis</th><th>Količina</th><th>Iznos</th></tr>
            </thead>
            <tbody>
              ${invoice.items
                .map((item) => `<tr><td>${item.description}</td><td>${item.quantity}</td><td>${formatCurrency(item.total)}</td></tr>`)
                .join("")}
            </tbody>
          </table>
          <div class="total">UKUPNO: ${formatCurrency(invoice.totalAmount)}</div>
        </body>
      </html>`;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    setTimeout(() => printWindow.close(), 1200);
  }

  if (!isLoaded) {
    return <div className="rounded-[24px] bg-white p-8 text-sm text-slate-500 ring-1 ring-slate-200">Učitavanje fakture...</div>;
  }

  if (!invoice) {
    return (
      <div className="space-y-4 rounded-[24px] bg-white p-8 text-sm text-slate-600 ring-1 ring-slate-200">
        <p className="text-base font-semibold text-slate-900">Faktura nije pronađena.</p>
        <p>Izabrana faktura ne postoji ili je uklonjena.</p>
        <Button onClick={() => router.push("/meals/invoicing")} className="h-10 rounded-xl bg-slate-950 px-4 text-white">
          <ArrowLeft className="mr-2 size-4" /> Natrag na fakturisanje
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-[24px] bg-white p-6 shadow-none ring-1 ring-slate-200">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white shadow-none" onClick={() => router.push("/meals/invoicing")}>
            <ArrowLeft className="mr-2 size-4" /> Natrag
          </Button>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-slate-950">Faktura</h1>
          <p className="mt-2 text-sm text-slate-500">Detalji, izmjene i akcije za odabranu fakturu.</p>
        </div>
        <Badge className="bg-violet-50 text-violet-700">{invoice.invoiceNumber}</Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[20px] border border-slate-200 p-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white shadow-none" onClick={() => setIsEditing((value) => !value)}>
              <PencilLine className="mr-2 size-4" /> {isEditing ? "Otkaži" : "Uredi"}
            </Button>
            <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white shadow-none" onClick={handlePrint}>
              <Printer className="mr-2 size-4" /> Štampaj
            </Button>
            <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white shadow-none" onClick={() => void handleExport()}>
              <Download className="mr-2 size-4" /> Preuzmi PDF
            </Button>
            <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white shadow-none" onClick={handleDeleteRequest}>
              <Trash2 className="mr-2 size-4" /> Obriši
            </Button>
            <Button className="h-10 rounded-xl bg-slate-950 px-4 text-white" onClick={handleMarkAsPaid}>
              <Send className="mr-2 size-4" /> {invoice.status === "Plaćena" ? "Plaćena" : "Evidentiraj uplatu"}
            </Button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Firma</p>
              <p className="mt-1 font-semibold text-slate-900">{invoice.companyName}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Status</p>
              <p className="mt-1 font-semibold text-slate-900">{getStatusLabel(invoice.status)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Datum izdavanja</p>
              <p className="mt-1 font-semibold text-slate-900">{invoice.issueDate}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Datum dospijeća</p>
              <p className="mt-1 font-semibold text-slate-900">{invoice.dueDate}</p>
            </div>
          </div>

          {deleteConfirmOpen ? (
            <div className="mt-5 rounded-[18px] border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <p className="font-semibold">Potvrda brisanja</p>
              <p className="mt-1">Ova faktura će biti trajno uklonjena iz arhive. Nastaviti?</p>
              <div className="mt-3 flex gap-2">
                <Button onClick={handleDeleteConfirm} className="h-10 rounded-xl bg-slate-950 px-4 text-white">Obriši</Button>
                <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white shadow-none" onClick={() => setDeleteConfirmOpen(false)}>Otkaži</Button>
              </div>
            </div>
          ) : null}

          {isEditing ? (
            <div className="mt-5 space-y-4 rounded-[18px] bg-slate-50 p-4">
              <label className="space-y-2 block text-sm text-slate-700">
                <span>Opis</span>
                <Textarea value={editedDescription} onChange={(event) => setEditedDescription(event.target.value)} rows={3} className="min-h-24 rounded-xl border-slate-200 bg-white" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 block text-sm text-slate-700">
                  <span>Datum izdavanja</span>
                  <Input value={editedIssueDate} onChange={(event) => setEditedIssueDate(event.target.value)} className="h-10 rounded-xl border-slate-200 bg-white" />
                </label>
                <label className="space-y-2 block text-sm text-slate-700">
                  <span>Datum dospijeća</span>
                  <Input value={editedDueDate} onChange={(event) => setEditedDueDate(event.target.value)} className="h-10 rounded-xl border-slate-200 bg-white" />
                </label>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSaveEdit} className="h-10 rounded-xl bg-slate-950 px-4 text-white">Sačuvaj</Button>
                <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white shadow-none" onClick={() => setIsEditing(false)}>Otkaži</Button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="rounded-[20px] border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <FileText className="size-4 text-violet-600" /> Stavke fakture
          </div>
          <div className="mt-4 space-y-3">
            {invoice.items.map((item, index) => (
              <div key={`${item.description}-${index}`} className="rounded-[16px] bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-slate-900">{item.description}</p>
                  <p className="text-sm font-semibold text-slate-800">{formatCurrency(item.total)}</p>
                </div>
                <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500">
                  <span>Količina: {item.quantity}</span>
                  <span>Cijena: {formatCurrency(item.unitPrice)}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-[16px] bg-violet-50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">UKUPNO</span>
              <span className="text-lg font-semibold text-slate-950">{formatCurrency(invoice.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

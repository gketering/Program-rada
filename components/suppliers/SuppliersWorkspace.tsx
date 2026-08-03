"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Pencil, Plus, Search, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Supplier, SupplierStatus } from "@/types/suppliers";

const STORAGE_KEY = "gataric-suppliers";
const statusOptions: Array<SupplierStatus | "Svi"> = ["Svi", "Aktivan", "Neaktivan"];

function readSuppliers(): Supplier[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as Supplier[];
  } catch {
    return [];
  }
}

function persistSuppliers(suppliers: Supplier[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(suppliers));
}

function generateCode(items: Supplier[]) {
  const nextNumber = items.length + 1;
  return `DOB-${String(nextNumber).padStart(4, "0")}`;
}

function isValidEmail(value: string) {
  if (!value.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function SuppliersWorkspace() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => readSuppliers());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<SupplierStatus | "Svi">("Svi");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    city: "",
    contactPerson: "",
    phone: "",
    email: "",
    address: "",
    postalCode: "",
    jib: "",
    pdvNumber: "",
    accountNumber: "",
    bankName: "",
    website: "",
    note: "",
    status: "Aktivan" as SupplierStatus,
  });

  useEffect(() => {
    persistSuppliers(suppliers);
  }, [suppliers]);

  const filteredSuppliers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return suppliers.filter((supplier) => {
      const matchesSearch = term.length === 0 || supplier.name.toLowerCase().includes(term) || supplier.city.toLowerCase().includes(term) || supplier.jib.toLowerCase().includes(term) || supplier.pdvNumber.toLowerCase().includes(term);
      const matchesStatus = statusFilter === "Svi" || supplier.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter, suppliers]);

  const summary = useMemo(() => ({
    total: suppliers.length,
    active: suppliers.filter((supplier) => supplier.status === "Aktivan").length,
    inactive: suppliers.filter((supplier) => supplier.status === "Neaktivan").length,
    purchases: 0,
  }), [suppliers]);

  function resetForm() {
    setForm({
      name: "",
      city: "",
      contactPerson: "",
      phone: "",
      email: "",
      address: "",
      postalCode: "",
      jib: "",
      pdvNumber: "",
      accountNumber: "",
      bankName: "",
      website: "",
      note: "",
      status: "Aktivan",
    });
    setEditingId(null);
    setError(null);
  }

  function openCreate() {
    resetForm();
    setShowForm(true);
  }

  function openEdit(supplier: Supplier) {
    setEditingId(supplier.id);
    setForm({
      name: supplier.name,
      city: supplier.city,
      contactPerson: supplier.contactPerson,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      postalCode: supplier.postalCode,
      jib: supplier.jib,
      pdvNumber: supplier.pdvNumber,
      accountNumber: supplier.accountNumber,
      bankName: supplier.bankName,
      website: supplier.website,
      note: supplier.note,
      status: supplier.status,
    });
    setError(null);
    setShowForm(true);
  }

  function validateForm() {
    if (!form.name.trim()) return "Naziv je obavezan.";
    if (!form.city.trim()) return "Grad je obavezan.";
    if (!isValidEmail(form.email)) return "Email mora biti validan.";
    return null;
  }

  function saveSupplier() {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const now = new Date().toISOString();
    if (editingId) {
      setSuppliers((current) => current.map((supplier) => supplier.id === editingId ? {
        ...supplier,
        name: form.name.trim(),
        city: form.city.trim(),
        contactPerson: form.contactPerson.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        postalCode: form.postalCode.trim(),
        jib: form.jib.trim(),
        pdvNumber: form.pdvNumber.trim(),
        accountNumber: form.accountNumber.trim(),
        bankName: form.bankName.trim(),
        website: form.website.trim(),
        note: form.note.trim(),
        status: form.status,
        updatedAt: now,
      } : supplier));
    } else {
      const nextSupplier: Supplier = {
        id: crypto.randomUUID(),
        code: generateCode(suppliers),
        name: form.name.trim(),
        city: form.city.trim(),
        contactPerson: form.contactPerson.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        postalCode: form.postalCode.trim(),
        jib: form.jib.trim(),
        pdvNumber: form.pdvNumber.trim(),
        accountNumber: form.accountNumber.trim(),
        bankName: form.bankName.trim(),
        website: form.website.trim(),
        note: form.note.trim(),
        status: form.status,
        purchaseConnections: 0,
        createdAt: now,
        updatedAt: now,
      };
      setSuppliers((current) => [nextSupplier, ...current]);
    }

    setShowForm(false);
    resetForm();
  }

  function toggleStatus(supplier: Supplier) {
    setSuppliers((current) => current.map((entry) => entry.id === supplier.id ? { ...entry, status: entry.status === "Aktivan" ? "Neaktivan" : "Aktivan", updatedAt: new Date().toISOString() } : entry));
  }

  function deleteSupplier(supplier: Supplier) {
    if (supplier.purchaseConnections > 0) {
      setError("Dobavljač ne može biti obrisan jer postoji barem jedna nabavka povezana sa njim.");
      return;
    }
    setSuppliers((current) => current.filter((entry) => entry.id !== supplier.id));
    setError(null);
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Dobavljači</h1>
          <p className="mt-2 text-sm text-slate-500">Centralni registar svih pravnih i fizičkih lica od kojih kupujemo robu ili usluge.</p>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <p className="text-sm text-slate-500">Ukupan broj dobavljača</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{summary.total}</p>
          </CardContent>
        </Card>
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <p className="text-sm text-slate-500">Aktivni dobavljači</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{summary.active}</p>
          </CardContent>
        </Card>
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <p className="text-sm text-slate-500">Neaktivni dobavljači</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{summary.inactive}</p>
          </CardContent>
        </Card>
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <p className="text-sm text-slate-500">Broj nabavki</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{summary.purchases}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid gap-3 lg:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Pretraga po nazivu, gradu ili PIB/JIB</span>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pretraga" className="h-10 rounded-xl border-slate-200 bg-white pl-9" />
                </div>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Filter statusa</span>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as SupplierStatus | "Svi")} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  {statusOptions.map((status) => <option key={status} value={status}>{status === "Svi" ? "Svi statusi" : status}</option>)}
                </select>
              </label>
            </div>
            <Button onClick={openCreate} className="h-11 rounded-xl bg-slate-950 px-5 text-white">
              <Plus className="mr-2 size-4" /> Novi dobavljač
            </Button>
          </div>
        </CardContent>
      </Card>

      {error ? <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700"><AlertCircle className="mt-0.5 size-4" /> {error}</div> : null}

      <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-0">
          <div className="overflow-hidden rounded-[24px]">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Šifra</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Naziv</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Grad</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Kontakt osoba</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Telefon</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Email</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Akcije</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{supplier.code}</td>
                    <td className="px-4 py-3 text-slate-700">{supplier.name}</td>
                    <td className="px-4 py-3 text-slate-700">{supplier.city}</td>
                    <td className="px-4 py-3 text-slate-700">{supplier.contactPerson}</td>
                    <td className="px-4 py-3 text-slate-700">{supplier.phone}</td>
                    <td className="px-4 py-3 text-slate-700">{supplier.email}</td>
                    <td className="px-4 py-3"><Badge variant="secondary" className={supplier.status === "Aktivan" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"}>{supplier.status}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => openEdit(supplier)}><Pencil className="mr-2 size-3" /> Uredi</Button>
                        <Button variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => toggleStatus(supplier)}>{supplier.status === "Aktivan" ? <ToggleLeft className="mr-2 size-3" /> : <ToggleRight className="mr-2 size-3" />} {supplier.status === "Aktivan" ? "Deaktiviraj" : "Aktiviraj"}</Button>
                        <Button variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => deleteSupplier(supplier)}><Trash2 className="mr-2 size-3" /> Obriši</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {showForm ? (
        <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
          <CardContent className="space-y-5 p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">{editingId ? "Uredi dobavljača" : "Novi dobavljač"}</h2>
                <p className="mt-1 text-sm text-slate-500">Unesite osnovne informacije i dodatne podatke za dobavljača.</p>
              </div>
              <Button variant="outline" className="h-10 w-full rounded-xl border-slate-200 bg-white shadow-none sm:w-auto" onClick={() => { setShowForm(false); resetForm(); }}>Otkaži</Button>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Naziv</span>
                <Input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Grad</span>
                <Input value={form.city} onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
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
                <span>Email</span>
                <Input value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Adresa</span>
                <Input value={form.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Poštanski broj</span>
                <Input value={form.postalCode} onChange={(event) => setForm((current) => ({ ...current, postalCode: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>JIB</span>
                <Input value={form.jib} onChange={(event) => setForm((current) => ({ ...current, jib: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>PDV broj</span>
                <Input value={form.pdvNumber} onChange={(event) => setForm((current) => ({ ...current, pdvNumber: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Broj računa</span>
                <Input value={form.accountNumber} onChange={(event) => setForm((current) => ({ ...current, accountNumber: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Naziv banke</span>
                <Input value={form.bankName} onChange={(event) => setForm((current) => ({ ...current, bankName: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Web stranica</span>
                <Input value={form.website} onChange={(event) => setForm((current) => ({ ...current, website: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Status</span>
                <select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as SupplierStatus }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  <option value="Aktivan">Aktivan</option>
                  <option value="Neaktivan">Neaktivan</option>
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700 lg:col-span-2">
                <span>Napomena</span>
                <Textarea value={form.note} onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))} rows={3} className="min-h-24 rounded-xl border-slate-200 bg-white" />
              </label>
            </div>

            <div className="flex justify-end">
              <Button onClick={saveSupplier} className="h-11 w-full rounded-xl bg-slate-950 px-5 text-white sm:w-auto">Sačuvaj dobavljača</Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

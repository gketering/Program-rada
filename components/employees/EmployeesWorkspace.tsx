"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Eye, Pencil, Plus, Search, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/format-currency";
import type { Employee, EmployeePosition, EmployeeStatus, EmploymentType } from "@/types/employees";

const STORAGE_KEY = "gataric-employees";
const POSITIONS_STORAGE_KEY = "gataric-employee-positions";
const statusOptions: Array<EmployeeStatus | "Svi"> = ["Svi", "Aktivan", "Neaktivan"];
const employmentTypeOptions: Array<EmploymentType | "Svi"> = ["Svi", "Stalno zaposlen", "Honorarno", "Sezonski"];
const defaultPositions: EmployeePosition[] = [
  { id: "pos-kuvar", name: "Kuvar" },
  { id: "pos-pomocni-kuvar", name: "Pomoćni kuvar" },
  { id: "pos-konobar", name: "Konobar" },
  { id: "pos-vozac", name: "Vozač" },
  { id: "pos-magacioner", name: "Magacioner" },
  { id: "pos-administrator", name: "Administrator" },
  { id: "pos-menadzer", name: "Menadžer" },
  { id: "pos-ostalo", name: "Ostalo" },
];

function readEmployees(): Employee[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as Employee[];
  } catch {
    return [];
  }
}

function readPositions(): EmployeePosition[] {
  if (typeof window === "undefined") return defaultPositions;
  try {
    const stored = window.localStorage.getItem(POSITIONS_STORAGE_KEY);
    if (!stored) return defaultPositions;
    return JSON.parse(stored) as EmployeePosition[];
  } catch {
    return defaultPositions;
  }
}

function persistEmployees(employees: Employee[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
}

function persistPositions(positions: EmployeePosition[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(POSITIONS_STORAGE_KEY, JSON.stringify(positions));
}

function generateCode(items: Employee[]) {
  return `ZAP-${String(items.length + 1).padStart(4, "0")}`;
}

function isValidEmail(value: string) {
  if (!value.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function EmployeesWorkspace() {
  const [employees, setEmployees] = useState<Employee[]>(() => readEmployees());
  const [positions, setPositions] = useState<EmployeePosition[]>(() => readPositions());
  const [search, setSearch] = useState("");
  const [positionFilter, setPositionFilter] = useState("Svi");
  const [employmentFilter, setEmploymentFilter] = useState<EmploymentType | "Svi">("Svi");
  const [statusFilter, setStatusFilter] = useState<EmployeeStatus | "Svi">("Svi");
  const [showForm, setShowForm] = useState(false);
  const [showProfile, setShowProfile] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    position: "",
    employmentType: "Stalno zaposlen" as EmploymentType,
    phone: "",
    email: "",
    birthDate: "",
    address: "",
    city: "",
    jmbg: "",
    idCardNumber: "",
    accountNumber: "",
    bankName: "",
    hireDate: "",
    hourlyRate: "",
    dailyRate: "",
    monthlySalary: "",
    note: "",
    status: "Aktivan" as EmployeeStatus,
  });

  useEffect(() => {
    persistEmployees(employees);
  }, [employees]);

  useEffect(() => {
    persistPositions(positions);
  }, [positions]);

  const filteredEmployees = useMemo(() => {
    const term = search.trim().toLowerCase();
    return employees.filter((employee) => {
      const fullName = `${employee.firstName} ${employee.lastName}`.toLowerCase();
      const matchesSearch = term.length === 0 || fullName.includes(term);
      const matchesPosition = positionFilter === "Svi" || employee.position === positionFilter;
      const matchesEmployment = employmentFilter === "Svi" || employee.employmentType === employmentFilter;
      const matchesStatus = statusFilter === "Svi" || employee.status === statusFilter;
      return matchesSearch && matchesPosition && matchesEmployment && matchesStatus;
    });
  }, [employees, employmentFilter, positionFilter, search, statusFilter]);

  const summary = useMemo(() => ({
    total: employees.length,
    active: employees.filter((employee) => employee.status === "Aktivan").length,
    contractors: employees.filter((employee) => employee.employmentType === "Honorarno").length,
    assigned: 0,
  }), [employees]);

  function resetForm() {
    setForm({
      firstName: "",
      lastName: "",
      position: "",
      employmentType: "Stalno zaposlen",
      phone: "",
      email: "",
      birthDate: "",
      address: "",
      city: "",
      jmbg: "",
      idCardNumber: "",
      accountNumber: "",
      bankName: "",
      hireDate: "",
      hourlyRate: "",
      dailyRate: "",
      monthlySalary: "",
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

  function openEdit(employee: Employee) {
    setEditingId(employee.id);
    setForm({
      firstName: employee.firstName,
      lastName: employee.lastName,
      position: employee.position,
      employmentType: employee.employmentType,
      phone: employee.phone,
      email: employee.email,
      birthDate: employee.birthDate,
      address: employee.address,
      city: employee.city,
      jmbg: employee.jmbg,
      idCardNumber: employee.idCardNumber,
      accountNumber: employee.accountNumber,
      bankName: employee.bankName,
      hireDate: employee.hireDate,
      hourlyRate: String(employee.hourlyRate),
      dailyRate: String(employee.dailyRate),
      monthlySalary: String(employee.monthlySalary),
      note: employee.note,
      status: employee.status,
    });
    setError(null);
    setShowForm(true);
  }

  function validateForm() {
    if (!form.firstName.trim()) return "Ime je obavezno.";
    if (!form.lastName.trim()) return "Prezime je obavezno.";
    if (!form.position.trim()) return "Pozicija je obavezna.";
    if (!form.employmentType.trim()) return "Tip angažovanja je obavezan.";
    if (!isValidEmail(form.email)) return "Email mora biti validan.";
    return null;
  }

  function saveEmployee() {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const now = new Date().toISOString();
    const hourlyRate = Number(form.hourlyRate || 0);
    const dailyRate = Number(form.dailyRate || 0);
    const monthlySalary = Number(form.monthlySalary || 0);

    if (editingId) {
      setEmployees((current) => current.map((employee) => employee.id === editingId ? {
        ...employee,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        position: form.position.trim(),
        employmentType: form.employmentType,
        phone: form.phone.trim(),
        email: form.email.trim(),
        birthDate: form.birthDate,
        address: form.address.trim(),
        city: form.city.trim(),
        jmbg: form.jmbg.trim(),
        idCardNumber: form.idCardNumber.trim(),
        accountNumber: form.accountNumber.trim(),
        bankName: form.bankName.trim(),
        hireDate: form.hireDate,
        hourlyRate,
        dailyRate,
        monthlySalary,
        note: form.note.trim(),
        status: form.status,
        updatedAt: now,
      } : employee));
    } else {
      const nextEmployee: Employee = {
        id: crypto.randomUUID(),
        code: generateCode(employees),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        position: form.position.trim(),
        employmentType: form.employmentType,
        phone: form.phone.trim(),
        email: form.email.trim(),
        birthDate: form.birthDate,
        address: form.address.trim(),
        city: form.city.trim(),
        jmbg: form.jmbg.trim(),
        idCardNumber: form.idCardNumber.trim(),
        accountNumber: form.accountNumber.trim(),
        bankName: form.bankName.trim(),
        hireDate: form.hireDate,
        hourlyRate,
        dailyRate,
        monthlySalary,
        note: form.note.trim(),
        status: form.status,
        eventConnections: 0,
        createdAt: now,
        updatedAt: now,
      };
      setEmployees((current) => [nextEmployee, ...current]);
    }

    setShowForm(false);
    resetForm();
  }

  function toggleStatus(employee: Employee) {
    setEmployees((current) => current.map((entry) => entry.id === employee.id ? { ...entry, status: entry.status === "Aktivan" ? "Neaktivan" : "Aktivan", updatedAt: new Date().toISOString() } : entry));
  }

  function deleteEmployee(employee: Employee) {
    if (employee.eventConnections > 0) {
      setError("Zaposleni ne može biti obrisan jer je povezan sa događajem.");
      return;
    }
    setEmployees((current) => current.filter((entry) => entry.id !== employee.id));
    setError(null);
  }

  function openProfile(employee: Employee) {
    setShowProfile(employee.id);
  }

  function closeProfile() {
    setShowProfile(null);
  }

  const selectedEmployee = employees.find((employee) => employee.id === showProfile) ?? null;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Zaposleni</h1>
          <p className="mt-2 text-sm text-slate-500">Centralna evidencija svih zaposlenih i saradnika.</p>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <p className="text-sm text-slate-500">Ukupan broj zaposlenih</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{summary.total}</p>
          </CardContent>
        </Card>
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <p className="text-sm text-slate-500">Aktivni zaposleni</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{summary.active}</p>
          </CardContent>
        </Card>
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <p className="text-sm text-slate-500">Spoljni saradnici</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{summary.contractors}</p>
          </CardContent>
        </Card>
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-5">
            <p className="text-sm text-slate-500">Trenutno angažovani</p>
            <p className="mt-2 text-2xl font-semibold text-slate-950">{summary.assigned}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid gap-3 lg:grid-cols-4">
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Pretraga po imenu</span>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pretraga" className="h-10 rounded-xl border-slate-200 bg-white pl-9" />
                </div>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Filter pozicije</span>
                <select value={positionFilter} onChange={(event) => setPositionFilter(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  <option value="Svi">Sve pozicije</option>
                  {positions.map((position) => <option key={position.id} value={position.name}>{position.name}</option>)}
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Filter tipa angažovanja</span>
                <select value={employmentFilter} onChange={(event) => setEmploymentFilter(event.target.value as EmploymentType | "Svi")} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  {employmentTypeOptions.map((option) => <option key={option} value={option}>{option === "Svi" ? "Svi tipovi" : option}</option>)}
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Filter statusa</span>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as EmployeeStatus | "Svi")} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  {statusOptions.map((option) => <option key={option} value={option}>{option === "Svi" ? "Svi statusi" : option}</option>)}
                </select>
              </label>
            </div>
            <Button onClick={openCreate} className="h-11 w-full rounded-xl bg-slate-950 px-5 text-white lg:w-auto">
              <Plus className="mr-2 size-4" /> Novi zaposleni
            </Button>
          </div>
        </CardContent>
      </Card>

      {error ? <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700"><AlertCircle className="mt-0.5 size-4" /> {error}</div> : null}

      <>
        <Card className="rounded-[24px] py-0 shadow-none ring-slate-200 md:hidden">
          <CardContent className="space-y-3 p-3">
            {filteredEmployees.map((employee) => (
              <div key={employee.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-500">{employee.code}</p>
                    <button type="button" onClick={() => openProfile(employee)} className="font-semibold text-slate-900 transition hover:text-slate-700">{employee.firstName} {employee.lastName}</button>
                  </div>
                  <Badge variant="secondary" className={employee.status === "Aktivan" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"}>{employee.status}</Badge>
                </div>
                <div className="mt-3 space-y-1 text-sm text-slate-700">
                  <p>Pozicija: {employee.position}</p>
                  <p>Tip angažovanja: {employee.employmentType}</p>
                  <p>Telefon: {employee.phone}</p>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button variant="outline" className="h-10" onClick={() => openProfile(employee)}><Eye className="mr-2 size-3" /> Profil</Button>
                  <Button variant="outline" className="h-10" onClick={() => openEdit(employee)}><Pencil className="mr-2 size-3" /> Uredi</Button>
                  <Button variant="outline" className="h-10" onClick={() => toggleStatus(employee)}>{employee.status === "Aktivan" ? <ToggleLeft className="mr-2 size-3" /> : <ToggleRight className="mr-2 size-3" />} {employee.status === "Aktivan" ? "Deaktiviraj" : "Aktiviraj"}</Button>
                  <Button variant="outline" className="h-10" onClick={() => deleteEmployee(employee)}><Trash2 className="mr-2 size-3" /> Obriši</Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="hidden rounded-[24px] py-0 shadow-none ring-slate-200 md:block">
          <CardContent className="p-0">
            <div className="overflow-hidden rounded-[24px]">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Šifra</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Ime i prezime</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Pozicija</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Tip angažovanja</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Telefon</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Akcije</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">{employee.code}</td>
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => openProfile(employee)} className="font-semibold text-slate-900 transition hover:text-slate-700">{employee.firstName} {employee.lastName}</button>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{employee.position}</td>
                      <td className="px-4 py-3 text-slate-700">{employee.employmentType}</td>
                      <td className="px-4 py-3 text-slate-700">{employee.phone}</td>
                      <td className="px-4 py-3"><Badge variant="secondary" className={employee.status === "Aktivan" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"}>{employee.status}</Badge></td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => openProfile(employee)}><Eye className="mr-2 size-3" /> Profil</Button>
                          <Button variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => openEdit(employee)}><Pencil className="mr-2 size-3" /> Uredi</Button>
                          <Button variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => toggleStatus(employee)}>{employee.status === "Aktivan" ? <ToggleLeft className="mr-2 size-3" /> : <ToggleRight className="mr-2 size-3" />} {employee.status === "Aktivan" ? "Deaktiviraj" : "Aktiviraj"}</Button>
                          <Button variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => deleteEmployee(employee)}><Trash2 className="mr-2 size-3" /> Obriši</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </>

      {showForm ? (
        <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
          <CardContent className="space-y-5 p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">{editingId ? "Uredi zaposlenog" : "Novi zaposleni"}</h2>
                <p className="mt-1 text-sm text-slate-500">Unesite osnovne podatke i dodatne informacije o zaposlenom.</p>
              </div>
              <Button variant="outline" className="h-10 w-full rounded-xl border-slate-200 bg-white shadow-none sm:w-auto" onClick={() => { setShowForm(false); resetForm(); }}>Otkaži</Button>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Ime</span>
                <Input value={form.firstName} onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Prezime</span>
                <Input value={form.lastName} onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Pozicija</span>
                <select value={form.position} onChange={(event) => setForm((current) => ({ ...current, position: event.target.value }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  <option value="">Odaberite poziciju</option>
                  {positions.map((position) => <option key={position.id} value={position.name}>{position.name}</option>)}
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Tip angažovanja</span>
                <select value={form.employmentType} onChange={(event) => setForm((current) => ({ ...current, employmentType: event.target.value as EmploymentType }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  <option value="Stalno zaposlen">Stalno zaposlen</option>
                  <option value="Honorarno">Honorarno</option>
                  <option value="Sezonski">Sezonski</option>
                </select>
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
                <span>Datum rođenja</span>
                <Input type="date" value={form.birthDate} onChange={(event) => setForm((current) => ({ ...current, birthDate: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Adresa</span>
                <Input value={form.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Grad</span>
                <Input value={form.city} onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>JMBG</span>
                <Input value={form.jmbg} onChange={(event) => setForm((current) => ({ ...current, jmbg: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Broj lične karte</span>
                <Input value={form.idCardNumber} onChange={(event) => setForm((current) => ({ ...current, idCardNumber: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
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
                <span>Datum zaposlenja</span>
                <Input type="date" value={form.hireDate} onChange={(event) => setForm((current) => ({ ...current, hireDate: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Satnica (KM)</span>
                <Input type="number" min="0" step="0.01" value={form.hourlyRate} onChange={(event) => setForm((current) => ({ ...current, hourlyRate: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Dnevnica (KM)</span>
                <Input type="number" min="0" step="0.01" value={form.dailyRate} onChange={(event) => setForm((current) => ({ ...current, dailyRate: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Mjesečna plata (KM)</span>
                <Input type="number" min="0" step="0.01" value={form.monthlySalary} onChange={(event) => setForm((current) => ({ ...current, monthlySalary: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Status</span>
                <select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as EmployeeStatus }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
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
              <Button onClick={saveEmployee} className="h-11 w-full rounded-xl bg-slate-950 px-5 text-white sm:w-auto">Sačuvaj zaposlenog</Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {selectedEmployee ? (
        <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
          <CardContent className="space-y-6 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">Profil zaposlenog</p>
                <h2 className="mt-1 text-2xl font-semibold text-slate-950">{selectedEmployee.firstName} {selectedEmployee.lastName}</h2>
              </div>
              <Button variant="outline" className="h-10 rounded-xl border-slate-200 bg-white shadow-none" onClick={closeProfile}>Zatvori</Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3 rounded-[20px] bg-slate-50 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Lični podaci</h3>
                <div className="grid gap-2 text-sm text-slate-600">
                  <div><span className="font-medium text-slate-800">Šifra:</span> {selectedEmployee.code}</div>
                  <div><span className="font-medium text-slate-800">Ime i prezime:</span> {selectedEmployee.firstName} {selectedEmployee.lastName}</div>
                  <div><span className="font-medium text-slate-800">Pozicija:</span> {selectedEmployee.position}</div>
                  <div><span className="font-medium text-slate-800">Tip angažovanja:</span> {selectedEmployee.employmentType}</div>
                  <div><span className="font-medium text-slate-800">Status:</span> {selectedEmployee.status}</div>
                </div>
              </div>
              <div className="space-y-3 rounded-[20px] bg-slate-50 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Kontakt podaci</h3>
                <div className="grid gap-2 text-sm text-slate-600">
                  <div><span className="font-medium text-slate-800">Telefon:</span> {selectedEmployee.phone || "—"}</div>
                  <div><span className="font-medium text-slate-800">Email:</span> {selectedEmployee.email || "—"}</div>
                  <div><span className="font-medium text-slate-800">Adresa:</span> {selectedEmployee.address || "—"}</div>
                  <div><span className="font-medium text-slate-800">Grad:</span> {selectedEmployee.city || "—"}</div>
                </div>
              </div>
              <div className="space-y-3 rounded-[20px] bg-slate-50 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Podaci o zaposlenju</h3>
                <div className="grid gap-2 text-sm text-slate-600">
                  <div><span className="font-medium text-slate-800">Datum rođenja:</span> {selectedEmployee.birthDate || "—"}</div>
                  <div><span className="font-medium text-slate-800">JMBG:</span> {selectedEmployee.jmbg || "—"}</div>
                  <div><span className="font-medium text-slate-800">Datum zaposlenja:</span> {selectedEmployee.hireDate || "—"}</div>
                </div>
              </div>
              <div className="space-y-3 rounded-[20px] bg-slate-50 p-5">
                <h3 className="text-lg font-semibold text-slate-950">Finansijski podaci</h3>
                <div className="grid gap-2 text-sm text-slate-600">
                  <div><span className="font-medium text-slate-800">Satnica:</span> {formatCurrency(selectedEmployee.hourlyRate)}</div>
                  <div><span className="font-medium text-slate-800">Dnevnica:</span> {formatCurrency(selectedEmployee.dailyRate)}</div>
                  <div><span className="font-medium text-slate-800">Mjesečna plata:</span> {formatCurrency(selectedEmployee.monthlySalary)}</div>
                  <div><span className="font-medium text-slate-800">Broj računa:</span> {selectedEmployee.accountNumber || "—"}</div>
                  <div><span className="font-medium text-slate-800">Banka:</span> {selectedEmployee.bankName || "—"}</div>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-[20px] bg-slate-50 p-5">
              <h3 className="text-lg font-semibold text-slate-950">Napomena</h3>
              <p className="text-sm text-slate-600">{selectedEmployee.note || "—"}</p>
            </div>

            <div className="space-y-3 rounded-[20px] border border-slate-200 p-5">
              <h3 className="text-lg font-semibold text-slate-950">Buduće sekcije</h3>
              <div className="grid gap-2 text-sm text-slate-600">
                <div>• Dodijeljeni događaji</div>
                <div>• Isplate</div>
                <div>• Radni sati</div>
                <div>• Dokumenti</div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Pencil, Plus, Search, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { createItemAction, deleteItemAction, toggleItemStatusAction, updateItemAction } from "@/app/ingredients/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/format-currency";
import { BASE_UNITS, calculateItemPricing, formatUnitLabel } from "@/lib/item-packaging";
import type { Ingredient, IngredientGroup, IngredientStatus } from "@/types/ingredients";

type IngredientsWorkspaceProps = {
  items: Ingredient[];
  groups: IngredientGroup[];
};

type FormState = {
  name: string;
  groupId: string;
  unit: string;
  packageQuantity: string;
  packageUnit: string;
  packagePrice: string;
  netQuantity: string;
  netUnit: string;
  taxRate: string;
  minimumStock: string;
  preferredSupplier: string;
  note: string;
  status: IngredientStatus;
};

type ActionResult = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
};

const units = [...BASE_UNITS];
const statusOptions: Array<IngredientStatus | "Svi"> = ["Svi", "Aktivan", "Neaktivan"];

function formatUnitPrice(value: number, unit: string) {
  const safe = Number.isFinite(value) ? value : 0;
  const fixed = safe.toFixed(6).replace(/\.?0+$/, "");
  return `${fixed} KM/${formatUnitLabel(unit)}`;
}

function emptyForm(): FormState {
  return {
    name: "",
    groupId: "",
    unit: "",
    packageQuantity: "",
    packageUnit: "",
    packagePrice: "",
    netQuantity: "",
    netUnit: "",
    taxRate: "",
    minimumStock: "",
    preferredSupplier: "",
    note: "",
    status: "Aktivan",
  };
}

export function IngredientsWorkspace({ items, groups }: IngredientsWorkspaceProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("Svi");
  const [unitFilter, setUnitFilter] = useState("Svi");
  const [statusFilter, setStatusFilter] = useState<IngredientStatus | "Svi">("Svi");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(() => emptyForm());
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesSearch = term.length === 0 || item.code.toLowerCase().includes(term) || item.name.toLowerCase().includes(term);
      const matchesGroup = groupFilter === "Svi" || item.groupId === groupFilter;
      const matchesUnit = unitFilter === "Svi" || item.unit === unitFilter;
      const matchesStatus = statusFilter === "Svi" || item.status === statusFilter;
      return matchesSearch && matchesGroup && matchesUnit && matchesStatus;
    });
  }, [groupFilter, items, search, statusFilter, unitFilter]);

  const summary = useMemo(() => ({
    total: items.length,
    active: items.filter((item) => item.status === "Aktivan").length,
    inactive: items.filter((item) => item.status === "Neaktivan").length,
    groups: groups.length,
  }), [groups.length, items]);

  const calculatedPricing = useMemo(() => {
    const packageQuantity = Number(form.packageQuantity);
    const packagePrice = Number(form.packagePrice);
    const netQuantity = form.netQuantity.trim() ? Number(form.netQuantity) : null;

    return calculateItemPricing({
      baseUnit: form.unit,
      packageQuantity,
      packageUnit: form.packageUnit,
      packagePrice,
      netQuantity,
      netUnit: form.netUnit.trim() ? form.netUnit : null,
    });
  }, [form.netQuantity, form.netUnit, form.packagePrice, form.packageQuantity, form.packageUnit, form.unit]);

  function resetForm() {
    setForm(emptyForm());
    setEditingId(null);
    setError(null);
  }

  function openCreate() {
    resetForm();
    setShowForm(true);
  }

  function openEdit(item: Ingredient) {
    const normalizedUnit = item.unit === "kom" ? "pcs" : item.unit;
    const normalizedPackageUnit = item.packageUnit === "kom" ? "pcs" : item.packageUnit;
    const normalizedNetUnit = item.netUnit === "kom" ? "pcs" : item.netUnit;

    setEditingId(item.id);
    setForm({
      name: item.name,
      groupId: item.groupId ?? "",
      unit: normalizedUnit,
      packageQuantity: String(item.packageQuantity),
      packageUnit: normalizedPackageUnit,
      packagePrice: String(item.packagePrice),
      netQuantity: item.netQuantity == null ? "" : String(item.netQuantity),
      netUnit: normalizedNetUnit ?? "",
      taxRate: String(item.taxRate),
      minimumStock: String(item.minimumStock),
      preferredSupplier: item.preferredSupplier,
      note: item.note,
      status: item.status,
    });
    setShowForm(true);
    setError(null);
  }

  function validateForm() {
    if (!form.name.trim()) return "Naziv artikla je obavezan.";
    if (!form.groupId.trim()) return "Grupa artikla je obavezna.";
    if (!form.unit.trim()) return "Jedinica mjere je obavezna.";
    if (!form.packageUnit.trim()) return "Jedinica pakovanja je obavezna.";

    const packageQuantity = Number(form.packageQuantity);
    const packagePrice = Number(form.packagePrice);
    const netQuantity = form.netQuantity.trim() ? Number(form.netQuantity) : null;
    const taxRate = Number(form.taxRate);
    const minimumStock = Number(form.minimumStock);

    if (Number.isNaN(packageQuantity) || packageQuantity <= 0) return "Količina pakovanja mora biti veća od 0.";
    if (Number.isNaN(packagePrice) || packagePrice < 0) return "Nabavna cijena pakovanja ne smije biti negativna.";
    if (netQuantity != null && (Number.isNaN(netQuantity) || netQuantity <= 0)) return "Neto količina mora biti veća od 0.";
    if (netQuantity != null && !form.netUnit.trim()) return "Odaberite jedinicu za neto količinu.";
    if (Number.isNaN(taxRate) || taxRate < 0 || taxRate > 100) return "PDV mora biti broj između 0 i 100.";
    if (Number.isNaN(minimumStock) || minimumStock < 0) return "Minimalna zaliha ne smije biti negativna.";
    if (!calculatedPricing) return "Nije moguće izračunati cijenu po baznoj jedinici. Provjerite jedinice i količine.";

    return null;
  }

  function runAction(action: (payload: unknown) => Promise<ActionResult>, payload: unknown) {
    startTransition(async () => {
      const result = await action(payload);
      if (!result.ok) {
        setError(result.message);
        return;
      }

      setError(null);
      setShowForm(false);
      resetForm();
      router.refresh();
    });
  }

  function saveItem() {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      id: editingId ?? undefined,
      name: form.name.trim(),
      groupId: form.groupId.trim(),
      unit: form.unit.trim(),
      packageQuantity: Number(form.packageQuantity || 0),
      packageUnit: form.packageUnit.trim(),
      packagePrice: Number(form.packagePrice || 0),
      netQuantity: form.netQuantity.trim() ? Number(form.netQuantity) : null,
      netUnit: form.netQuantity.trim() ? form.netUnit.trim() : null,
      taxRate: Number(form.taxRate || 0),
      minimumStock: Number(form.minimumStock || 0),
      preferredSupplier: form.preferredSupplier.trim(),
      note: form.note.trim(),
      status: form.status,
    };

    runAction(editingId ? updateItemAction : createItemAction, payload);
  }

  function toggleStatus(item: Ingredient) {
    runAction(toggleItemStatusAction, {
      id: item.id,
      status: item.status === "Aktivan" ? "Neaktivan" : "Aktivan",
    });
  }

  function deleteItem(item: Ingredient) {
    runAction(deleteItemAction, { id: item.id });
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Artikli</h1>
          <p className="mt-2 text-sm text-slate-500">Centralni katalog artikala za nabavku, recepture i poslovne procese.</p>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200"><CardContent className="p-5"><p className="text-sm text-slate-500">Ukupan broj artikala</p><p className="mt-2 text-2xl font-semibold text-slate-950">{summary.total}</p></CardContent></Card>
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200"><CardContent className="p-5"><p className="text-sm text-slate-500">Aktivni artikli</p><p className="mt-2 text-2xl font-semibold text-slate-950">{summary.active}</p></CardContent></Card>
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200"><CardContent className="p-5"><p className="text-sm text-slate-500">Neaktivni artikli</p><p className="mt-2 text-2xl font-semibold text-slate-950">{summary.inactive}</p></CardContent></Card>
        <Card className="rounded-[22px] py-0 shadow-none ring-slate-200"><CardContent className="p-5"><p className="text-sm text-slate-500">Broj grupa artikala</p><p className="mt-2 text-2xl font-semibold text-slate-950">{summary.groups}</p></CardContent></Card>
      </div>

      <Card className="rounded-[24px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid gap-3 lg:grid-cols-4">
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Pretraga po nazivu ili šifri</span>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                  <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pretraga" className="h-10 rounded-xl border-slate-200 bg-white pl-9" />
                </div>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Filter grupe</span>
                <select value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  <option value="Svi">Sve grupe</option>
                  {groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Filter jedinice mjere</span>
                <select value={unitFilter} onChange={(event) => setUnitFilter(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  <option value="Svi">Sve jedinice</option>
                  {units.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                <span>Filter statusa</span>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as IngredientStatus | "Svi")} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  {statusOptions.map((status) => <option key={status} value={status}>{status === "Svi" ? "Svi statusi" : status}</option>)}
                </select>
              </label>
            </div>
            <Button onClick={openCreate} className="h-11 w-full rounded-xl bg-slate-950 px-5 text-white lg:w-auto" disabled={isPending}><Plus className="mr-2 size-4" /> Novi artikal</Button>
          </div>
        </CardContent>
      </Card>

      {error ? <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700"><AlertCircle className="mt-0.5 size-4" /> {error}</div> : null}

      <>
        <Card className="rounded-[24px] py-0 shadow-none ring-slate-200 md:hidden">
          <CardContent className="space-y-3 p-3">
            {filteredItems.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-500">{item.code}</p>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                  </div>
                  <Badge variant="secondary" className={item.status === "Aktivan" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"}>{item.status}</Badge>
                </div>
                <div className="mt-3 space-y-1 text-sm text-slate-700">
                  <p>Grupa: {item.group}</p>
                  <p>Bazna jedinica: {formatUnitLabel(item.unit)}</p>
                  <p>Pakovanje: {item.packageQuantity} {formatUnitLabel(item.packageUnit)}</p>
                  <p>Cijena pakovanja: {formatCurrency(item.packagePrice)}</p>
                  <p>Cijena po baznoj jedinici: {formatUnitPrice(item.purchasePrice, item.unit)}</p>
                  <p>PDV: {item.taxRate}%</p>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-2">
                  <Button variant="outline" className="h-10" onClick={() => openEdit(item)} disabled={isPending}><Pencil className="mr-2 size-3" /> Uredi</Button>
                  <Button variant="outline" className="h-10" onClick={() => toggleStatus(item)} disabled={isPending}>{item.status === "Aktivan" ? <ToggleLeft className="mr-2 size-3" /> : <ToggleRight className="mr-2 size-3" />} {item.status === "Aktivan" ? "Deaktiviraj" : "Aktiviraj"}</Button>
                  <Button variant="outline" className="h-10" onClick={() => deleteItem(item)} disabled={isPending}><Trash2 className="mr-2 size-3" /> Obriši</Button>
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
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Naziv artikla</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Grupa</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Bazna jedinica</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Pakovanje</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Cijena pakovanja</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Cijena po baznoj jedinici</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">PDV</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-slate-600">Akcije</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">{item.code}</td>
                      <td className="px-4 py-3 text-slate-700">{item.name}</td>
                      <td className="px-4 py-3 text-slate-700">{item.group}</td>
                      <td className="px-4 py-3 text-slate-700">{formatUnitLabel(item.unit)}</td>
                      <td className="px-4 py-3 text-slate-700">{item.packageQuantity} {formatUnitLabel(item.packageUnit)}</td>
                      <td className="px-4 py-3 text-slate-700">{formatCurrency(item.packagePrice)}</td>
                      <td className="px-4 py-3 text-slate-700">{formatUnitPrice(item.purchasePrice, item.unit)}</td>
                      <td className="px-4 py-3 text-slate-700">{item.taxRate}%</td>
                      <td className="px-4 py-3"><Badge variant="secondary" className={item.status === "Aktivan" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"}>{item.status}</Badge></td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => openEdit(item)} disabled={isPending}><Pencil className="mr-2 size-3" /> Uredi</Button>
                          <Button variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => toggleStatus(item)} disabled={isPending}>{item.status === "Aktivan" ? <ToggleLeft className="mr-2 size-3" /> : <ToggleRight className="mr-2 size-3" />} {item.status === "Aktivan" ? "Deaktiviraj" : "Aktiviraj"}</Button>
                          <Button variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => deleteItem(item)} disabled={isPending}><Trash2 className="mr-2 size-3" /> Obriši</Button>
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
                <h2 className="text-xl font-semibold text-slate-950">{editingId ? "Uredi artikal" : "Novi artikal"}</h2>
                <p className="mt-1 text-sm text-slate-500">Unesite osnovne podatke i po potrebi dodajte dodatne informacije.</p>
              </div>
              <Button variant="outline" className="h-10 w-full rounded-xl border-slate-200 bg-white shadow-none sm:w-auto" onClick={() => { setShowForm(false); resetForm(); }} disabled={isPending}>Otkaži</Button>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Naziv artikla</span><Input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" /></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Grupa</span><select value={form.groupId} onChange={(event) => setForm((current) => ({ ...current, groupId: event.target.value }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option value="">Odaberite grupu</option>{groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}</select></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Bazna jedinica</span><select value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option value="">Odaberite jedinicu</option>{units.map((unit) => <option key={unit} value={unit}>{formatUnitLabel(unit)}</option>)}</select></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Količina pakovanja</span><Input type="number" min="0" step="0.001" value={form.packageQuantity} onChange={(event) => setForm((current) => ({ ...current, packageQuantity: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" /></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Jedinica pakovanja</span><select value={form.packageUnit} onChange={(event) => setForm((current) => ({ ...current, packageUnit: event.target.value }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option value="">Odaberite jedinicu</option>{units.map((unit) => <option key={unit} value={unit}>{formatUnitLabel(unit)}</option>)}</select></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Cijena pakovanja (KM)</span><Input type="number" min="0" step="0.01" value={form.packagePrice} onChange={(event) => setForm((current) => ({ ...current, packagePrice: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" /></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Neto količina (opcionalno)</span><Input type="number" min="0" step="0.001" value={form.netQuantity} onChange={(event) => setForm((current) => ({ ...current, netQuantity: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" /></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Jedinica neto količine</span><select value={form.netUnit} onChange={(event) => setForm((current) => ({ ...current, netUnit: event.target.value }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option value="">Odaberite jedinicu</option>{units.map((unit) => <option key={unit} value={unit}>{formatUnitLabel(unit)}</option>)}</select></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Izračunata cijena po baznoj jedinici</span><Input readOnly value={calculatedPricing ? formatUnitPrice(calculatedPricing.purchasePricePerBaseUnit, calculatedPricing.baseUnit) : "Neispravan unos"} className="h-10 rounded-xl border-slate-200 bg-slate-50 text-slate-700" /></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>PDV (%)</span><Input type="number" min="0" max="100" step="0.01" value={form.taxRate} onChange={(event) => setForm((current) => ({ ...current, taxRate: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" /></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Minimalna zaliha</span><Input type="number" min="0" step="1" value={form.minimumStock} onChange={(event) => setForm((current) => ({ ...current, minimumStock: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" /></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Preferirani dobavljač</span><Input value={form.preferredSupplier} onChange={(event) => setForm((current) => ({ ...current, preferredSupplier: event.target.value }))} className="h-10 rounded-xl border-slate-200 bg-white" /></label>
              <label className="space-y-2 text-sm font-medium text-slate-700"><span>Status</span><select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as IngredientStatus }))} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option value="Aktivan">Aktivan</option><option value="Neaktivan">Neaktivan</option></select></label>
              <label className="space-y-2 text-sm font-medium text-slate-700 lg:col-span-2"><span>Napomena</span><Textarea value={form.note} onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))} rows={3} className="min-h-24 rounded-xl border-slate-200 bg-white" /></label>
            </div>

            <div className="flex justify-end">
              <Button onClick={saveItem} className="h-11 w-full rounded-xl bg-slate-950 px-5 text-white sm:w-auto" disabled={isPending}>Sačuvaj artikal</Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

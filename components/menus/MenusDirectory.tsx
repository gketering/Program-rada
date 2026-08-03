"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Search, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { deleteMenuAction, toggleMenuStatusAction } from "@/app/menus/actions";
import { MenuStatusBadge } from "./MenuStatusBadge";
import { menuStatusLabels, menuTypeLabels } from "./menu-labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format-currency";
import type { MenuListItem, MenuStatus, MenuType } from "@/types/menu-admin";

const menuTypes: Array<"Sve" | MenuType> = ["Sve", "Topli", "Hladni", "Hladno-topli", "Finger food", "Slavski", "Korporativni"];
const menuStatuses: Array<"Sve" | MenuStatus> = ["Sve", "Aktivan", "Neaktivan"];
const pageSize = 8;

type Props = {
  menus: MenuListItem[];
};

export function MenusDirectory({ menus }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<(typeof menuTypes)[number]>("Sve");
  const [statusFilter, setStatusFilter] = useState<(typeof menuStatuses)[number]>("Sve");
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredMenus = useMemo(() => {
    const term = search.trim().toLowerCase();
    return menus.filter((menu) => {
      const matchesSearch =
        !term ||
        menu.code.toLowerCase().includes(term) ||
        menu.name.toLowerCase().includes(term) ||
        menu.description.toLowerCase().includes(term) ||
        menuTypeLabels[menu.type].toLowerCase().includes(term);
      const matchesType = typeFilter === "Sve" || menu.type === typeFilter;
      const matchesStatus = statusFilter === "Sve" || menu.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [menus, search, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredMenus.length / pageSize));
  const visibleMenus = filteredMenus.slice((page - 1) * pageSize, page * pageSize);

  function runAction(action: (payload: unknown) => Promise<{ ok: boolean; message: string }>, payload: unknown) {
    startTransition(async () => {
      const result = await action(payload);
      if (!result.ok) {
        setError(result.message);
        return;
      }

      setError(null);
      router.refresh();
    });
  }

  function toggleStatus(menu: MenuListItem) {
    runAction(toggleMenuStatusAction, {
      id: menu.id,
      status: menu.status === "Aktivan" ? "Neaktivan" : "Aktivan",
    });
  }

  function deleteMenu(menu: MenuListItem) {
    runAction(deleteMenuAction, { id: menu.id });
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">Meniji</h1>
          <p className="mt-2 text-sm text-slate-500">Prodajni meniji sastavljeni od postojećih receptura iz baze.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button nativeButton={false} render={<Link href="/menus/builder" />} variant="outline" className="h-11 rounded-xl border-slate-200 bg-white px-4 shadow-none">
            Kreator menija
          </Button>
          <Button nativeButton={false} render={<Link href="/menus/new" />} className="h-11 rounded-xl bg-slate-950 px-5 text-white">
            Novi meni
          </Button>
        </div>
      </header>

      <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
        <CardContent className="grid gap-4 p-4 xl:grid-cols-[minmax(0,1.4fr)_repeat(2,minmax(200px,0.8fr))]">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Pretražite menije po šifri, nazivu ili opisu..."
              className="h-11 rounded-xl border-slate-200 pl-10 shadow-none"
            />
          </label>
          <select
            value={typeFilter}
            onChange={(event) => {
              setTypeFilter(event.target.value as (typeof menuTypes)[number]);
              setPage(1);
            }}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700"
          >
            {menuTypes.map((item) => <option key={item} value={item}>{item === "Sve" ? "Sve vrste" : menuTypeLabels[item]}</option>)}
          </select>
          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as (typeof menuStatuses)[number]);
              setPage(1);
            }}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700"
          >
            {menuStatuses.map((status) => <option key={status} value={status}>{status === "Sve" ? "Svi statusi" : menuStatusLabels[status]}</option>)}
          </select>
        </CardContent>
      </Card>

      {error ? <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">{error}</div> : null}

      {visibleMenus.length === 0 ? (
        <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-10 text-center text-sm text-slate-500">
            Nema menija za prikaz.
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="rounded-[20px] py-0 shadow-none ring-slate-200 md:hidden">
            <CardContent className="space-y-3 p-3">
              {visibleMenus.map((menu) => (
                <div key={menu.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-500">{menu.code}</p>
                      <p className="font-semibold text-slate-900">{menu.name}</p>
                    </div>
                    <MenuStatusBadge status={menu.status} />
                  </div>
                  <div className="mt-3 space-y-1 text-sm text-slate-700">
                    <p>Vrsta: {menuTypeLabels[menu.type]}</p>
                    <p>Cijena: {formatCurrency(menu.pricePerPerson)}</p>
                    <p>Recepture: {menu.recipeCount}</p>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Button nativeButton={false} render={<Link href={`/menus/${menu.id}`} />} variant="outline" className="h-10">Otvori</Button>
                    <Button nativeButton={false} render={<Link href={`/menus/${menu.id}?edit=1`} />} variant="outline" className="h-10">Uredi</Button>
                    <Button variant="outline" className="h-10" onClick={() => toggleStatus(menu)} disabled={isPending}>{menu.status === "Aktivan" ? "Deaktiviraj" : "Aktiviraj"}</Button>
                    <Button variant="outline" className="h-10" onClick={() => deleteMenu(menu)} disabled={isPending}><Trash2 className="mr-2 size-3" />Obriši</Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="hidden rounded-[20px] py-0 shadow-none ring-slate-200 md:block">
            <CardContent className="p-0">
              <div className="overflow-x-auto rounded-[20px]">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Šifra</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Naziv</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Vrsta menija</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Prodajna cijena</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Broj receptura</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-slate-600">Akcije</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {visibleMenus.map((menu) => (
                      <tr key={menu.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-900">{menu.code}</td>
                        <td className="px-4 py-3 text-slate-700">
                          <div>
                            <p className="font-medium text-slate-900">{menu.name}</p>
                            <p className="mt-1 text-xs text-slate-500 line-clamp-1">{menu.description || "Bez opisa"}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{menuTypeLabels[menu.type]}</td>
                        <td className="px-4 py-3 text-slate-700">{formatCurrency(menu.pricePerPerson)}</td>
                        <td className="px-4 py-3 text-slate-700">{menu.recipeCount}</td>
                        <td className="px-4 py-3"><MenuStatusBadge status={menu.status} /></td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <Button nativeButton={false} render={<Link href={`/menus/${menu.id}`} />} variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none">
                              Otvori
                              <ArrowRight className="ml-2 size-3" />
                            </Button>
                            <Button nativeButton={false} render={<Link href={`/menus/${menu.id}?edit=1`} />} variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none">
                              Uredi
                            </Button>
                            <Button variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => toggleStatus(menu)} disabled={isPending}>
                              {menu.status === "Aktivan" ? "Deaktiviraj" : "Aktiviraj"}
                            </Button>
                            <Button variant="outline" size="sm" className="h-8 rounded-lg border-slate-200 bg-white shadow-none" onClick={() => deleteMenu(menu)} disabled={isPending}>
                              <Trash2 className="mr-2 size-3" /> Obriši
                            </Button>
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
      )}

      {filteredMenus.length > 0 ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Prikazano {visibleMenus.length} od {filteredMenus.length} menija.
          </p>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Button variant="outline" size="sm" className="h-9 rounded-xl border-slate-200 bg-white shadow-none" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>
              <ChevronLeft className="size-4" />
            </Button>
            <span className="min-w-20 text-center text-sm text-slate-600">{page} / {totalPages}</span>
            <Button variant="outline" size="sm" className="h-9 rounded-xl border-slate-200 bg-white shadow-none" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

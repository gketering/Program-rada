"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileText, Plus, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FinalInvoiceRecord, FinalInvoiceStatus } from "@/lib/db/repositories/final-invoices-repository";
import { formatCurrency } from "@/lib/format-currency";

const statusOptions: Array<"Svi" | FinalInvoiceStatus> = [
  "Svi",
  "Nacrt",
  "Poslata",
  "Djelimično plaćena",
  "Plaćena",
  "Otkazana",
];

type Props = {
  invoices: FinalInvoiceRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  search: string;
  status: "Svi" | FinalInvoiceStatus;
};

function statusVariant(status: FinalInvoiceStatus): "default" | "secondary" | "destructive" | "outline" {
  if (status === "Plaćena") return "default";
  if (status === "Otkazana") return "destructive";
  if (status === "Djelimično plaćena") return "secondary";
  return "outline";
}

export function FinalInvoicesList(props: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(props.search);
  const [isPending, startTransition] = useTransition();

  const showingText = useMemo(() => {
    const from = (props.page - 1) * props.pageSize + 1;
    const to = Math.min(props.page * props.pageSize, props.total);
    if (props.total === 0) return "Nema rezultata";
    return `Prikazano ${from}-${to} od ${props.total}`;
  }, [props.page, props.pageSize, props.total]);

  function updateParams(next: Record<string, string | number | undefined>) {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(next)) {
      if (value === undefined || value === "") {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    }

    startTransition(() => {
      router.push(`/finance/reports?${params.toString()}`);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Fakture</h1>
          <p className="text-sm text-muted-foreground">Upravljanje izlaznim fakturama i naplatom.</p>
        </div>
        <Button nativeButton={false} render={<Link href="/finance/reports/new" />}>
            <Plus className="mr-2 h-4 w-4" />
            Nova faktura
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pretraga i filteri</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-8">
            <Label htmlFor="search">Pretraga</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="search"
                placeholder="Broj fakture, klijent, događaj..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    updateParams({ search: query.trim(), page: 1 });
                  }
                }}
              />
              <Button
                variant="secondary"
                onClick={() => updateParams({ search: query.trim(), page: 1 })}
                disabled={isPending}
                className="w-full sm:w-auto"
              >
                <Search className="mr-2 h-4 w-4" />
                Traži
              </Button>
            </div>
          </div>

          <div className="space-y-2 lg:col-span-4">
            <Label>Status</Label>
            <Select
              value={props.status}
              onValueChange={(value) =>
                updateParams({ status: value === "Svi" || !value ? undefined : value, page: 1 })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Lista faktura</CardTitle>
          <p className="text-sm text-muted-foreground">{showingText}</p>
        </CardHeader>
        <CardContent>
          {props.invoices.length === 0 ? (
            <div className="rounded-lg border border-dashed p-10 text-center">
              <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
              <h3 className="mt-4 text-base font-medium">Nema faktura za prikaz</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Promijenite filtere ili kreirajte novu fakturu.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {props.invoices.map((invoice) => (
                  <div key={invoice.id} className="rounded-xl border p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{invoice.number}</p>
                        <p className="text-xs text-muted-foreground">{invoice.clientName}</p>
                      </div>
                      <Badge variant={statusVariant(invoice.status)}>{invoice.status}</Badge>
                    </div>
                    <div className="mt-3 space-y-1 text-sm">
                      <p>Izdato: {invoice.issueDate}</p>
                      <p>Dospijeće: {invoice.dueDate}</p>
                      <p>Ukupno: {formatCurrency(invoice.totalAmount)}</p>
                      <p>Preostalo: {formatCurrency(invoice.remainingAmount)}</p>
                    </div>
                    <div className="mt-4">
                      <Button
                        nativeButton={false}
                        render={<Link href={`/finance/reports/${invoice.id}`} />}
                        variant="outline"
                        className="h-10 w-full"
                      >
                        Detalji
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="px-3 py-2 font-medium">Broj</th>
                      <th className="px-3 py-2 font-medium">Klijent</th>
                      <th className="px-3 py-2 font-medium">Izdato</th>
                      <th className="px-3 py-2 font-medium">Dospijeće</th>
                      <th className="px-3 py-2 font-medium">Ukupno</th>
                      <th className="px-3 py-2 font-medium">Preostalo</th>
                      <th className="px-3 py-2 font-medium">Status</th>
                      <th className="px-3 py-2 font-medium" />
                    </tr>
                  </thead>
                  <tbody>
                    {props.invoices.map((invoice) => (
                      <tr key={invoice.id} className="border-b">
                        <td className="px-3 py-3 font-medium">{invoice.number}</td>
                        <td className="px-3 py-3">{invoice.clientName}</td>
                        <td className="px-3 py-3">{invoice.issueDate}</td>
                        <td className="px-3 py-3">{invoice.dueDate}</td>
                        <td className="px-3 py-3">{formatCurrency(invoice.totalAmount)}</td>
                        <td className="px-3 py-3">{formatCurrency(invoice.remainingAmount)}</td>
                        <td className="px-3 py-3">
                          <Badge variant={statusVariant(invoice.status)}>{invoice.status}</Badge>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <Button
                            nativeButton={false}
                            render={<Link href={`/finance/reports/${invoice.id}`} />}
                            size="sm"
                            variant="outline"
                          >
                            Detalji
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {props.totalPages > 1 ? (
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
              <Button
                variant="outline"
                size="sm"
                disabled={props.page <= 1 || isPending}
                onClick={() => updateParams({ page: props.page - 1 })}
                className="w-full sm:w-auto"
              >
                Prethodna
              </Button>
              <span className="text-center text-sm text-muted-foreground">
                Stranica {props.page} / {props.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={props.page >= props.totalPages || isPending}
                onClick={() => updateParams({ page: props.page + 1 })}
                className="w-full sm:w-auto"
              >
                Sljedeća
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type {
  AdvanceInvoiceRecord,
  AdvanceInvoiceStatus,
} from "@/lib/db/repositories/advance-invoices-repository";
import { formatCurrency } from "@/lib/format-currency";

type AdvanceInvoicesTableProps = {
  result: {
    invoices: AdvanceInvoiceRecord[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  searchParams: {
    q?: string;
    status?: "Svi" | AdvanceInvoiceStatus;
    page?: string;
  };
};

const statuses: Array<"Svi" | AdvanceInvoiceStatus> = ["Svi", "Nacrt", "Poslano", "Plaćeno", "Otkazano"];

export function AdvanceInvoicesTable({ result, searchParams }: AdvanceInvoicesTableProps) {
  return (
    <div className="space-y-6">
      <Card className="rounded-xl border bg-white py-0 shadow-sm">
        <CardContent className="p-5">
          <form className="grid gap-3 md:grid-cols-4" method="get">
            <Input
              name="q"
              defaultValue={searchParams.q ?? ""}
              placeholder="Pretraga: broj, klijent, događaj, ponuda..."
              className="md:col-span-2"
            />
            <select
              name="status"
              defaultValue={searchParams.status ?? "Svi"}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button type="submit" variant="outline" className="w-full sm:w-auto">Primijeni</Button>
              <Button nativeButton={false} render={<Link href="/finance/payments" />} variant="ghost" className="w-full sm:w-auto">Očisti</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {result.invoices.length === 0 ? (
        <Card className="rounded-xl border border-dashed bg-white py-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <h2 className="text-lg font-semibold text-slate-900">Nema predračuna</h2>
            <p className="mt-2 text-sm text-slate-500">Kreirajte prvi predračun iz postojeće ponude.</p>
            <Button nativeButton={false} render={<Link href="/finance/payments/new" />} className="mt-4">Novi predračun</Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="rounded-xl border bg-white py-0 shadow-sm md:hidden">
            <CardContent className="space-y-3 p-3">
              {result.invoices.map((invoice) => (
                <div key={invoice.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{invoice.number}</p>
                      <p className="text-xs text-slate-500">{formatDate(invoice.date)}</p>
                    </div>
                    <AdvanceInvoiceStatusBadge status={invoice.status} />
                  </div>
                  <div className="mt-3 space-y-1 text-sm text-slate-700">
                    <p>Klijent: {invoice.clientName}</p>
                    <p>Događaj: {invoice.eventName}</p>
                    <p>Ponuda: {invoice.offerNumber}</p>
                    <p>Ukupno: {formatCurrency(invoice.totalAmount)}</p>
                    <p>Avans: {formatCurrency(invoice.advanceAmount)}</p>
                    <p>Preostalo: {formatCurrency(invoice.remainingAmount)}</p>
                  </div>
                  <div className="mt-4">
                    <Button nativeButton={false} render={<Link href={`/finance/payments/${invoice.id}`} />} variant="outline" className="h-10 w-full">
                      Otvori
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="hidden rounded-xl border bg-white py-0 shadow-sm md:block">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Broj predračuna</th>
                    <th className="px-4 py-3">Datum</th>
                    <th className="px-4 py-3">Klijent</th>
                    <th className="px-4 py-3">Događaj</th>
                    <th className="px-4 py-3">Ponuda</th>
                    <th className="px-4 py-3">Ukupno</th>
                    <th className="px-4 py-3">Avans</th>
                    <th className="px-4 py-3">Preostalo</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Akcije</th>
                  </tr>
                </thead>
                <tbody>
                  {result.invoices.map((invoice) => (
                    <tr key={invoice.id} className="border-t">
                      <td className="px-4 py-3 font-medium text-slate-900">{invoice.number}</td>
                      <td className="px-4 py-3">{formatDate(invoice.date)}</td>
                      <td className="px-4 py-3">{invoice.clientName}</td>
                      <td className="px-4 py-3">{invoice.eventName}</td>
                      <td className="px-4 py-3">{invoice.offerNumber}</td>
                      <td className="px-4 py-3 font-semibold">{formatCurrency(invoice.totalAmount)}</td>
                      <td className="px-4 py-3">{formatCurrency(invoice.advanceAmount)}</td>
                      <td className="px-4 py-3">{formatCurrency(invoice.remainingAmount)}</td>
                      <td className="px-4 py-3"><AdvanceInvoiceStatusBadge status={invoice.status} /></td>
                      <td className="px-4 py-3">
                        <Button nativeButton={false} render={<Link href={`/finance/payments/${invoice.id}`} />} variant="outline" size="sm">
                          Otvori
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          nativeButton={false}
          render={<Link href={buildPageHref(searchParams, Math.max(1, result.page - 1))} />}
          variant="outline"
          className="w-full sm:w-auto"
          disabled={result.page <= 1}
        >
          Prethodna
        </Button>
        <p className="text-center text-sm text-slate-500">Stranica {result.page} od {result.totalPages}</p>
        <Button
          nativeButton={false}
          render={<Link href={buildPageHref(searchParams, Math.min(result.totalPages, result.page + 1))} />}
          variant="outline"
          className="w-full sm:w-auto"
          disabled={result.page >= result.totalPages}
        >
          Sljedeća
        </Button>
      </div>
    </div>
  );
}

function AdvanceInvoiceStatusBadge({ status }: { status: AdvanceInvoiceStatus }) {
  const tone =
    status === "Plaćeno"
      ? "bg-emerald-100 text-emerald-700"
      : status === "Otkazano"
        ? "bg-rose-100 text-rose-700"
        : status === "Poslano"
          ? "bg-blue-100 text-blue-700"
          : "bg-slate-100 text-slate-700";

  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>{status}</span>;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("sr-Latn-RS", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function buildPageHref(
  params: { q?: string; status?: "Svi" | AdvanceInvoiceStatus; page?: string },
  page: number,
) {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.status) query.set("status", params.status);
  query.set("page", String(page));
  return `/finance/payments?${query.toString()}`;
}

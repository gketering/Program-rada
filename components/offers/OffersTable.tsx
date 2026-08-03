import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { OfferRecord, OfferUiStatus } from "@/lib/db/repositories/offers-repository";
import { formatCurrency } from "@/lib/format-currency";

type OffersTableProps = {
  result: {
    offers: OfferRecord[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  searchParams: {
    q?: string;
    status?: "Svi" | OfferUiStatus;
    page?: string;
  };
};

const statuses: Array<"Svi" | OfferUiStatus> = ["Svi", "Nacrt", "Poslano", "Prihvaćeno", "Odbijeno", "Isteklo"];

export function OffersTable({ result, searchParams }: OffersTableProps) {
  return (
    <div className="space-y-6">
      <Card className="rounded-xl border bg-white py-0 shadow-sm">
        <CardContent className="p-5">
          <form className="grid gap-3 md:grid-cols-4" method="get">
            <Input
              name="q"
              defaultValue={searchParams.q ?? ""}
              placeholder="Pretraga: broj, klijent, događaj..."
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
              <Button nativeButton={false} render={<Link href="/offers" />} variant="ghost" className="w-full sm:w-auto">Očisti</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {result.offers.length === 0 ? (
        <Card className="rounded-xl border border-dashed bg-white py-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <h2 className="text-lg font-semibold text-slate-900">Nema ponuda</h2>
            <p className="mt-2 text-sm text-slate-500">Dodajte novu ponudu ili promijenite filtere.</p>
            <Button nativeButton={false} render={<Link href="/offers/new" />} className="mt-4">Nova ponuda</Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="rounded-xl border bg-white py-0 shadow-sm md:hidden">
            <CardContent className="space-y-3 p-3">
              {result.offers.map((offer) => (
                <div key={offer.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{offer.number}</p>
                      <p className="text-xs text-slate-500">{formatDate(offer.date)}</p>
                    </div>
                    <OfferStatusPill status={offer.status} />
                  </div>
                  <div className="mt-3 space-y-1 text-sm text-slate-700">
                    <p>Klijent: {offer.clientName}</p>
                    <p>Događaj: {offer.eventName}</p>
                    <p>Broj osoba: {offer.guestCount}</p>
                    <p className="font-semibold">Ukupno: {formatCurrency(offer.total)}</p>
                  </div>
                  <div className="mt-4">
                    <Button nativeButton={false} render={<Link href={`/offers/${offer.id}`} />} variant="outline" className="h-10 w-full">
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
                    <th className="px-4 py-3">Broj ponude</th>
                    <th className="px-4 py-3">Datum</th>
                    <th className="px-4 py-3">Klijent</th>
                    <th className="px-4 py-3">Naziv događaja</th>
                    <th className="px-4 py-3">Broj osoba</th>
                    <th className="px-4 py-3">Ukupan iznos</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Akcije</th>
                  </tr>
                </thead>
                <tbody>
                  {result.offers.map((offer) => (
                    <tr key={offer.id} className="border-t">
                      <td className="px-4 py-3 font-medium text-slate-900">{offer.number}</td>
                      <td className="px-4 py-3">{formatDate(offer.date)}</td>
                      <td className="px-4 py-3">{offer.clientName}</td>
                      <td className="px-4 py-3">{offer.eventName}</td>
                      <td className="px-4 py-3">{offer.guestCount}</td>
                      <td className="px-4 py-3 font-semibold">{formatCurrency(offer.total)}</td>
                      <td className="px-4 py-3"><OfferStatusPill status={offer.status} /></td>
                      <td className="px-4 py-3">
                        <Button nativeButton={false} render={<Link href={`/offers/${offer.id}`} />} variant="outline" size="sm">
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

function OfferStatusPill({ status }: { status: OfferUiStatus }) {
  if (status === "Nacrt") return <StatusBadge status="Ponuda" />;
  if (status === "Poslano") return <StatusBadge status="Čeka avans" />;
  if (status === "Prihvaćeno") return <StatusBadge status="Potvrđeno" />;
  if (status === "Odbijeno") return <StatusBadge status="Otkazano" />;
  return <StatusBadge status="U toku" />;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("sr-Latn-RS", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function buildPageHref(
  params: { q?: string; status?: "Svi" | OfferUiStatus; page?: string },
  page: number,
) {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.status) query.set("status", params.status);
  query.set("page", String(page));
  return `/offers?${query.toString()}`;
}

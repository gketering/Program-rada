import Link from "next/link";
import {
  Banknote, CalendarClock, CircleDollarSign, HandCoins, ReceiptText,
  TrendingUp,
} from "lucide-react";
import { FinanceHeader } from "./FinanceHeader";
import { FinanceMetricCard } from "./FinanceMetricCard";
import { FinanceStatusBadge } from "./FinanceStatusBadge";
import { formatShortDate } from "./labels";
import { formatCurrency } from "@/lib/format-currency";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import type { FinanceEvent } from "@/types/finance";

export function FinanceOverview({ events }: { events: FinanceEvent[] }) {
  const revenue = events.reduce((sum, event) => sum + event.revenue, 0);
  const advances = events.reduce((sum, event) => sum + event.advancePaid, 0);
  const costs = events.reduce((sum, event) => sum + totalCosts(event), 0);
  const outstanding = events.reduce((sum, event) => sum + Math.max(0, event.revenue - event.advancePaid), 0);
  const paidRevenue = events.filter((event) => event.paymentStatus === "Paid").reduce((sum, event) => sum + event.revenue, 0);
  const average = events.length ? revenue / events.length : 0;

  const summaries = [
    { label: "Prihod ovog meseca", value: formatCurrency(paidRevenue), detail: "Realizovani događaji u julu", icon: Banknote, tone: "green" as const },
    { label: "Očekivani prihod", value: formatCurrency(revenue), detail: "Svi prikazani događaji", icon: TrendingUp, tone: "violet" as const },
    { label: "Uplaćeni avansi", value: formatCurrency(advances), detail: "Evidentirane početne uplate", icon: HandCoins, tone: "blue" as const },
    { label: "Nenaplaćena potraživanja", value: formatCurrency(outstanding), detail: "Preostalo prema probnim podacima", icon: ReceiptText, tone: "rose" as const },
    { label: "Procenjeni profit", value: formatCurrency(revenue - costs), detail: "Prihod umanjen za operativne troškove", icon: CircleDollarSign, tone: "orange" as const },
    { label: "Prosečna vrednost događaja", value: formatCurrency(average), detail: "Prosek prikazanih događaja", icon: CalendarClock, tone: "slate" as const },
  ];

  return (
    <div className="space-y-8">
      <FinanceHeader title="Finansije" description="Operativni pregled prihoda, troškova, avansa i naplate ketering događaja." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaries.map((summary) => <FinanceMetricCard key={summary.label} {...summary} />)}
      </div>
      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-6">
          <div className="mb-6"><h2 className="text-xl font-semibold text-slate-950">Finansije događaja</h2><p className="mt-1 text-sm text-slate-500">Brz pregled vrednosti i statusa naplate svih događaja.</p></div>
          <Table>
            <TableHeader><TableRow className="border-slate-100"><TableHead>Datum</TableHead><TableHead>Događaj</TableHead><TableHead>Klijent</TableHead><TableHead className="text-right">Prihod</TableHead><TableHead className="text-right">Trošak</TableHead><TableHead className="text-right">Profit</TableHead><TableHead>Status naplate</TableHead></TableRow></TableHeader>
            <TableBody>
              {events.map((event) => {
                const cost = totalCosts(event);
                return (
                  <TableRow key={event.id} className="border-slate-100">
                    <TableCell className="text-slate-500">{formatShortDate(event.date)}</TableCell>
                    <TableCell><Link href={`/finance/${event.id}`} className="font-semibold text-slate-950 hover:text-violet-700">{event.name}</Link></TableCell>
                    <TableCell className="text-slate-600">{event.client}</TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(event.revenue)}</TableCell>
                    <TableCell className="text-right text-slate-600">{formatCurrency(cost)}</TableCell>
                    <TableCell className="text-right font-semibold text-green-700">{formatCurrency(event.revenue - cost)}</TableCell>
                    <TableCell><FinanceStatusBadge status={event.paymentStatus} /></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export function totalCosts(event: FinanceEvent) {
  return event.foodCost + event.drinkCost + event.staffCost + event.otherCosts;
}

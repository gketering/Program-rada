import Link from "next/link";
import {
  ArrowLeft, Banknote, Beer, CircleDollarSign, HandCoins, ReceiptText,
  TrendingUp, Users,
} from "lucide-react";
import { FinanceMetricCard } from "./FinanceMetricCard";
import { FinanceStatusBadge } from "./FinanceStatusBadge";
import { formatShortDate } from "./labels";
import { formatCurrency } from "@/lib/format-currency";
import { totalCosts } from "./FinanceOverview";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { FinanceEvent } from "@/types/finance";

export function EventFinanceDetails({ event }: { event: FinanceEvent }) {
  const costs = totalCosts(event);
  const remaining = Math.max(0, event.revenue - event.advancePaid);
  const profit = event.revenue - costs;
  const cards = [
    { label: "Prihod", value: formatCurrency(event.revenue), detail: "Ugovorena vrednost događaja", icon: Banknote, tone: "violet" as const },
    { label: "Avans", value: formatCurrency(event.advancePaid), detail: "Do sada evidentirane uplate", icon: HandCoins, tone: "green" as const },
    { label: "Preostalo za naplatu", value: formatCurrency(remaining), detail: "Planirano za narednu naplatu", icon: ReceiptText, tone: "rose" as const },
    { label: "Troškovi hrane", value: formatCurrency(event.foodCost), detail: "Privremena procena namirnica", icon: CircleDollarSign, tone: "orange" as const },
    { label: "Troškovi pića", value: formatCurrency(event.drinkCost), detail: "Alkoholno i bezalkoholno piće", icon: Beer, tone: "blue" as const },
    { label: "Troškovi osoblja", value: formatCurrency(event.staffCost), detail: "Operativna ekipa događaja", icon: Users, tone: "slate" as const },
    { label: "Ostali troškovi", value: formatCurrency(event.otherCosts), detail: "Transport, najam i dodatne stavke", icon: ReceiptText, tone: "orange" as const },
    { label: "Procenjeni profit", value: formatCurrency(profit), detail: "Prihod umanjen za probne troškove", icon: TrendingUp, tone: "green" as const },
  ];

  return (
    <div className="space-y-7">
      <header>
        <Button nativeButton={false} render={<Link href="/finance" />} variant="ghost" className="-ml-2 mb-4 text-slate-500"><ArrowLeft className="size-4" /> Finansije</Button>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3"><h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{event.name}</h1><FinanceStatusBadge status={event.paymentStatus} /></div>
            <p className="mt-3 text-sm text-slate-500">{event.client} · {formatShortDate(event.date)}</p>
          </div>
          <Button nativeButton={false} render={<Link href="/finance/payments" />} variant="outline" className="h-11 rounded-xl border-slate-200 bg-white px-5 shadow-none"><HandCoins className="size-4" /> Pregled naplate</Button>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => <FinanceMetricCard key={card.label} {...card} />)}
      </div>

      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-7">
          <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><CircleDollarSign className="size-5" /></span><div><h2 className="font-semibold text-slate-950">Operativni finansijski pregled</h2><p className="mt-1 text-xs text-slate-500">Privremeni podaci bez računovodstvene obrade</p></div></div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <Breakdown label="Ukupni troškovi" value={formatCurrency(costs)} />
            <Breakdown label="Udeo troškova" value={`${Math.round((costs / event.revenue) * 100)}%`} />
            <Breakdown label="Procenjena marža" value={`${Math.round((profit / event.revenue) * 100)}%`} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Breakdown({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-slate-50 p-5"><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-xl font-semibold text-slate-950">{value}</p></div>;
}

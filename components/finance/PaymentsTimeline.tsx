import Link from "next/link";
import {
  Banknote, CalendarDays, CreditCard, FileText, Plus, UserRound,
} from "lucide-react";
import { FinanceHeader } from "./FinanceHeader";
import { FinanceStatusBadge } from "./FinanceStatusBadge";
import { formatShortDate, paymentMethodLabels } from "./labels";
import { formatCurrency } from "@/lib/format-currency";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { PaymentRecord } from "@/types/finance";

export function PaymentsTimeline({ payments }: { payments: PaymentRecord[] }) {
  const action = <Button disabled title="Funkcionalnost dolazi uskoro" className="h-11 rounded-xl bg-slate-950 px-5 text-white"><Plus className="size-4" /> Evidentiraj uplatu</Button>;
  return (
    <div className="space-y-8">
      <FinanceHeader title="Naplate" description="Hronološki pregled avansa, delimičnih uplata, završenih naplata i kašnjenja." action={action} />
      <Card className="rounded-[22px] py-0 shadow-none ring-slate-200">
        <CardContent className="p-7">
          <div className="space-y-0">
            {[...payments].sort((a, b) => b.date.localeCompare(a.date)).map((payment, index, ordered) => (
              <div key={payment.id} className="relative grid gap-4 pb-8 last:pb-0 md:grid-cols-[36px_minmax(0,1fr)_180px]">
                <div className="relative hidden md:block">
                  {index < ordered.length - 1 && <span className="absolute left-1/2 top-8 h-[calc(100%+4px)] w-px -translate-x-1/2 bg-slate-200" />}
                  <span className={`absolute left-1/2 top-1 flex size-7 -translate-x-1/2 items-center justify-center rounded-full ring-4 ring-white ${payment.status === "Paid" ? "bg-green-500 text-white" : payment.status === "Overdue" ? "bg-rose-500 text-white" : "bg-violet-500 text-white"}`}><Banknote className="size-3.5" /></span>
                </div>
                <div className="rounded-[18px] bg-slate-50 p-5 ring-1 ring-slate-100">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><Link href={`/finance/${payment.eventId}`} className="font-semibold text-slate-950 hover:text-violet-700">{payment.eventName}</Link><p className="mt-1 text-sm text-slate-500">{payment.client}</p></div>
                    <FinanceStatusBadge status={payment.status} />
                  </div>
                  <div className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
                    <Info icon={CalendarDays} label="Datum" value={formatShortDate(payment.date)} />
                    <Info icon={CreditCard} label="Način plaćanja" value={paymentMethodLabels[payment.method]} />
                    <Info icon={UserRound} label="Iznos" value={formatCurrency(payment.amount)} />
                  </div>
                  <p className="mt-5 flex items-start gap-2 border-t border-slate-200 pt-4 text-sm leading-6 text-slate-500"><FileText className="mt-0.5 size-4 shrink-0" />{payment.note}</p>
                </div>
                <div className="flex items-start justify-end"><p className="text-2xl font-semibold tracking-[-0.03em] text-slate-950">{formatCurrency(payment.amount)}</p></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Info({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return <div><p className="flex items-center gap-1.5 text-xs text-slate-400"><Icon className="size-3.5" />{label}</p><p className="mt-1.5 font-medium text-slate-700">{value}</p></div>;
}

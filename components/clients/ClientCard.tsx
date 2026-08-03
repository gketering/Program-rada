import Link from "next/link";
import { CalendarDays, ChevronRight, Crown, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format-currency";
import type { CateringClient } from "@/types/client";

export function ClientCard({ client }: { client: CateringClient }) {
  const sorted = [...client.events].sort((a, b) => a.date.localeCompare(b.date));
  const completed = sorted.filter((event) => event.status === "Završeno");
  const upcoming = sorted.find((event) => event.date >= "2026-07-24" && event.status !== "Otkazano");
  const last = completed.at(-1);

  return (
    <Link href={`/clients/${client.id}`} className="group">
      <Card className="h-full min-h-[300px] rounded-[20px] py-0 shadow-none ring-slate-200 transition duration-200 group-hover:-translate-y-0.5 group-hover:ring-slate-300">
        <CardContent className="flex h-full flex-col p-6">
          <div className="flex items-start justify-between gap-4">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-violet-50 text-sm font-semibold text-violet-700">
              {initials(client.name)}
            </span>
            <div className="flex items-center gap-2">
              {client.vip && <Badge className="bg-amber-100 text-amber-700"><Crown className="size-3" /> VIP</Badge>}
              <StatusBadge status={client.status} />
            </div>
          </div>
          <h2 className="mt-6 text-xl font-semibold tracking-[-0.025em] text-slate-950">{client.name}</h2>
          <p className="mt-1 text-sm text-slate-500">{client.company || "Privatni klijent"}</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Metric icon={TrendingUp} label="Prihod" value={money(client.revenue)} />
            <Metric icon={CalendarDays} label="Događaji" value={String(client.events.length)} />
          </div>
          <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <p className="flex justify-between gap-3"><span>Posljednji</span><strong className="truncate font-medium text-slate-700">{last ? shortDate(last.date) : "—"}</strong></p>
            <p className="flex justify-between gap-3"><span>Sljedeći</span><strong className="truncate font-medium text-slate-700">{upcoming ? shortDate(upcoming.date) : "—"}</strong></p>
          </div>
          <ChevronRight className="ml-auto mt-4 size-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
        </CardContent>
      </Card>
    </Link>
  );
}

function Metric({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return <div className="rounded-xl bg-slate-50 p-3"><Icon className="size-4 text-slate-400" /><p className="mt-3 text-xs text-slate-500">{label}</p><p className="mt-1 text-sm font-semibold text-slate-950">{value}</p></div>;
}

function StatusBadge({ status }: { status: CateringClient["status"] }) {
  const style = status === "Aktivan" ? "bg-green-100 text-green-700" : status === "Lead" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600";
  return <Badge className={style}>{status === "Lead" ? "Potencijalni" : status}</Badge>;
}

function initials(name: string) { return name.split(" ").map((part) => part[0]).slice(0, 2).join(""); }
function money(value: number) { return formatCurrency(value); }
function shortDate(value: string) { const [year, month, day] = value.split("-"); return `${day}.${month}.${year}`; }

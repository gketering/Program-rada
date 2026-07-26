import {
  BarChart3, CalendarRange, Crown, TrendingUp, Utensils,
} from "lucide-react";
import { FinanceHeader } from "./FinanceHeader";
import { Card, CardContent } from "@/components/ui/card";

const reports = [
  { title: "Prihod po mesecima", description: "Kretanje ugovorenog i realizovanog prihoda.", icon: CalendarRange, tone: "bg-violet-100 text-violet-700", values: [35, 48, 42, 64, 58, 78, 72, 88] },
  { title: "Profit po događajima", description: "Poređenje procenjenog profita po događaju.", icon: TrendingUp, tone: "bg-green-100 text-green-700", values: [52, 68, 46, 82, 61, 74] },
  { title: "Najprofitabilniji meniji", description: "Meniji sa najboljim odnosom troška i prodajne vrednosti.", icon: Utensils, tone: "bg-orange-100 text-orange-700", values: [84, 71, 66, 54] },
  { title: "Najbolji klijenti", description: "Klijenti rangirani prema vrednosti saradnje.", icon: Crown, tone: "bg-blue-100 text-blue-700", values: [90, 76, 64, 58, 42] },
];

export function FinanceReports() {
  return (
    <div className="space-y-8">
      <FinanceHeader title="Izveštaji" description="Privremeni vizuelni pregledi za buduće finansijske analize i operativno planiranje." />
      <div className="grid gap-5 xl:grid-cols-2">
        {reports.map((report) => (
          <Card key={report.title} className="min-h-[330px] rounded-[22px] py-0 shadow-none ring-slate-200">
            <CardContent className="flex h-full flex-col p-7">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4"><span className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${report.tone}`}><report.icon className="size-5" /></span><div><h2 className="text-lg font-semibold text-slate-950">{report.title}</h2><p className="mt-1 max-w-md text-sm leading-6 text-slate-500">{report.description}</p></div></div>
                <BarChart3 className="size-5 text-slate-300" />
              </div>
              <div className="mt-auto flex h-40 items-end gap-3 rounded-2xl bg-slate-50 p-5">
                {report.values.map((value, index) => <div key={`${report.title}-${index}`} className="flex h-full flex-1 items-end"><span className="w-full rounded-t-md bg-slate-300 transition-colors hover:bg-violet-400" style={{ height: `${value}%` }} /></div>)}
              </div>
              <p className="mt-4 text-xs text-slate-400">Prikaz koristi probne podatke · proračuni još nisu povezani</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

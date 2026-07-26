import { Card, CardContent } from "@/components/ui/card";

export function FinanceMetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  detail: string;
  icon: React.ElementType;
  tone: "violet" | "green" | "blue" | "orange" | "rose" | "slate";
}) {
  const colors = {
    violet: "bg-violet-100 text-violet-700",
    green: "bg-green-100 text-green-700",
    blue: "bg-blue-100 text-blue-700",
    orange: "bg-orange-100 text-orange-700",
    rose: "bg-rose-100 text-rose-700",
    slate: "bg-slate-100 text-slate-700",
  };
  return (
    <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
      <CardContent className="p-6">
        <span className={`flex size-11 items-center justify-center rounded-2xl ${colors[tone]}`}><Icon className="size-5" /></span>
        <p className="mt-6 text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950">{value}</p>
        <p className="mt-2 text-xs text-slate-400">{detail}</p>
      </CardContent>
    </Card>
  );
}

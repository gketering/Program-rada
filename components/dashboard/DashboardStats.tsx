import {
  CalendarDays,
  CheckCheck,
  ChevronRight,
  HandPlatter,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type Stat = {
  title: string;
  value: number;
  subtitle: string;
  icon: LucideIcon;
  colors: string;
};

export function DashboardStats({
  upcoming,
  meals,
  advances,
  tasks,
}: {
  upcoming: number;
  meals: number;
  advances: number;
  tasks: number;
}) {
  const stats: Stat[] = [
    { title: "Predstojeći događaji", value: upcoming, subtitle: "Narednih 30 dana", icon: CalendarDays, colors: "bg-violet-100 text-violet-700" },
    { title: "Obroci danas", value: meals, subtitle: "Planirano isporuka", icon: HandPlatter, colors: "bg-green-100 text-green-700" },
    { title: "Čeka avans", value: advances, subtitle: "Ukupno događaja", icon: WalletCards, colors: "bg-orange-100 text-orange-700" },
    { title: "Zadaci danas", value: tasks, subtitle: "Nezavršeni zadaci", icon: CheckCheck, colors: "bg-blue-100 text-blue-700" },
  ];

  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ title, value, subtitle, icon: Icon, colors }) => (
        <Card key={title} className="min-h-40 rounded-[18px] py-0 shadow-none ring-slate-200">
          <CardContent className="flex h-full items-center gap-5 p-5">
            <span className={`flex size-[72px] shrink-0 items-center justify-center rounded-full ${colors}`}>
              <Icon className="size-8" strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-700">{title}</p>
              <p className="mt-2 text-[34px] font-semibold leading-none tracking-[-0.045em] text-slate-950">{value}</p>
              <div className="mt-5 flex items-center justify-between gap-2">
                <p className="truncate text-xs text-slate-500">{subtitle}</p>
                <ChevronRight className={`size-4 ${colors.split(" ")[1]}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

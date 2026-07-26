import Link from "next/link";
import { CalendarPlus, ChefHat, FilePlus2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const actions = [
  { label: "Novi događaj", icon: CalendarPlus, href: "/events/new", color: "text-violet-700" },
  { label: "Novi klijent", icon: UserPlus, color: "text-blue-600" },
  { label: "Nova ponuda", icon: FilePlus2, href: "/offers/new", color: "text-green-600" },
  { label: "Novi meni", icon: ChefHat, color: "text-orange-600" },
];

export function QuickActions() {
  return (
    <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
      <h2 className="px-5 pt-5 text-base font-semibold text-slate-950">Brze akcije</h2>
      <CardContent className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map(({ label, icon: Icon, href, color }) =>
          href ? (
            <Button key={label} nativeButton={false} render={<Link href={href} />} variant="outline" className="h-[86px] justify-start gap-3 rounded-xl border-slate-200 px-5 shadow-none">
              <Icon className={`size-7 ${color}`} />
              {label}
            </Button>
          ) : (
            <Button key={label} variant="outline" disabled title="Funkcionalnost dolazi uskoro" className="h-[86px] justify-start gap-3 rounded-xl border-slate-200 px-5 shadow-none disabled:opacity-100">
              <Icon className={`size-7 ${color}`} />
              {label}
            </Button>
          ),
        )}
      </CardContent>
    </Card>
  );
}

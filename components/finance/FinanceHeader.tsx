import Link from "next/link";
import { BarChart3, CircleDollarSign, HandCoins } from "lucide-react";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/finance", label: "Finansije", icon: CircleDollarSign },
  { href: "/finance/payments", label: "Naplate", icon: HandCoins },
  { href: "/finance/reports", label: "Izveštaji", icon: BarChart3 },
];

export function FinanceHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.045em] text-slate-950">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>
        </div>
        {action}
      </header>
      <nav className="flex flex-wrap gap-2">
        {links.map(({ href, label, icon: Icon }) => (
          <Button
            key={href}
            nativeButton={false}
            render={<Link href={href} />}
            variant="outline"
            className="h-10 rounded-xl border-slate-200 bg-white px-4 shadow-none"
          >
            <Icon className="size-4" />
            {label}
          </Button>
        ))}
      </nav>
    </div>
  );
}

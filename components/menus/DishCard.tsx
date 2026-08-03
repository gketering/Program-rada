import Link from "next/link";
import { Boxes, CircleDollarSign } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format-currency";
import type { Dish } from "@/types/menu";

export function DishCard({ dish }: { dish: Dish }) {
  return (
    <Link href={`/menus/${dish.id}`} className="group">
      <Card className="h-full rounded-[20px] py-0 shadow-none ring-slate-200 transition duration-200 group-hover:-translate-y-0.5 group-hover:ring-slate-300">
        <div className={`flex h-44 items-center justify-center rounded-t-[20px] ${dish.imageTone}`}>
          <span className="text-6xl" aria-hidden>{dish.emoji}</span>
        </div>
        <CardContent className="p-5">
          <Badge variant="secondary" className="bg-slate-100 text-slate-600">{dish.category}</Badge>
          <h2 className="mt-4 text-lg font-semibold tracking-[-0.02em] text-slate-950">{dish.name}</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3"><CircleDollarSign className="size-4 text-slate-400" /><p className="mt-2 text-xs text-slate-500">Ukupni trošak</p><p className="mt-1 font-semibold text-slate-900">{formatCurrency(dish.foodCost)}</p></div>
            <div className="rounded-xl bg-slate-50 p-3"><Boxes className="size-4 text-slate-400" /><p className="mt-2 text-xs text-slate-500">Po porciji</p><p className="mt-1 font-semibold text-slate-900">{formatCurrency(dish.costPerPortion)}</p></div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><Boxes className="size-3.5" />{dish.yield} {dish.unit}</span>
            <span>{dish.ingredients.length} sastojaka</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

import Link from "next/link";
import { Clock3, Heart, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Dish } from "@/types/menu";

export function DishCard({ dish }: { dish: Dish }) {
  return (
    <Link href={`/menus/${dish.id}`} className="group">
      <Card className="h-full rounded-[20px] py-0 shadow-none ring-slate-200 transition duration-200 group-hover:-translate-y-0.5 group-hover:ring-slate-300">
        <div className={`relative flex h-44 items-center justify-center rounded-t-[20px] ${dish.imageTone}`}>
          <span className="text-6xl" aria-hidden>{dish.emoji}</span>
          <span className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full bg-white/90 text-slate-500">
            <Heart className={`size-4 ${dish.favorite ? "fill-rose-500 text-rose-500" : ""}`} />
          </span>
        </div>
        <CardContent className="p-5">
          <Badge variant="secondary" className="bg-slate-100 text-slate-600">{dish.category}</Badge>
          <h2 className="mt-4 text-lg font-semibold tracking-[-0.02em] text-slate-950">{dish.name}</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3"><Clock3 className="size-4 text-slate-400" /><p className="mt-2 text-xs text-slate-500">Priprema</p><p className="mt-1 font-semibold text-slate-900">{dish.preparationTime} min</p></div>
            <div className="rounded-xl bg-slate-50 p-3"><Tag className="size-4 text-slate-400" /><p className="mt-2 text-xs text-slate-500">Trošak namirnica</p><p className="mt-1 font-semibold text-slate-900">{dish.foodCost.toFixed(2)} KM</p></div>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">{dish.tags.slice(0, 3).map((tag) => <span key={tag} className="rounded-full bg-violet-50 px-2 py-1 text-[11px] font-medium text-violet-700">{tag}</span>)}</div>
        </CardContent>
      </Card>
    </Link>
  );
}

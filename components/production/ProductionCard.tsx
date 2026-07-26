import Link from "next/link";
import { CalendarDays, Clock3, Layers3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { ProductionPriority, ProductionStatus, ProductionTask } from "@/types/production";

export function ProductionCard({ task }: { task: ProductionTask }) {
  return (
    <Link href={`/production/${task.id}`} className="group">
      <Card className="h-full rounded-[20px] py-0 shadow-none ring-slate-200 transition duration-200 group-hover:-translate-y-0.5 group-hover:ring-slate-300">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <span className={`flex size-12 items-center justify-center rounded-2xl text-2xl ${task.tone}`}>{task.emoji}</span>
            <div className="flex gap-1.5"><PriorityBadge priority={task.priority} /><StatusBadge status={task.status} /></div>
          </div>
          <h3 className="mt-5 text-lg font-semibold tracking-[-0.02em] text-slate-950">{task.dishName}</h3>
          <p className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-slate-950">{task.totalQuantity}</p>
          <div className="mt-6 space-y-3 text-sm text-slate-500">
            <p className="flex items-center gap-2"><CalendarDays className="size-4" />{task.relatedEvents.length} povezana događaja</p>
            <p className="flex items-center gap-2"><Clock3 className="size-4" />{task.estimatedPrepTime}</p>
            <p className="flex items-start gap-2"><Layers3 className="mt-0.5 size-4 shrink-0" /><span className="line-clamp-2">{task.relatedEvents.join(", ")}</span></p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function StatusBadge({ status }: { status: ProductionStatus }) {
  const style = status === "Completed" ? "bg-green-100 text-green-700" : status === "In Progress" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600";
  return <Badge className={style}>{productionStatusLabels[status]}</Badge>;
}

export function PriorityBadge({ priority }: { priority: ProductionPriority }) {
  const style = priority === "High" ? "bg-rose-100 text-rose-700" : priority === "Medium" ? "bg-orange-100 text-orange-700" : "bg-violet-100 text-violet-700";
  return <Badge className={style}>{productionPriorityLabels[priority]}</Badge>;
}

export const productionStatusLabels: Record<ProductionStatus, string> = {
  "Not Started": "Nije započeto",
  "In Progress": "U toku",
  Completed: "Završeno",
};

export const productionPriorityLabels: Record<ProductionPriority, string> = {
  High: "Visok",
  Medium: "Srednji",
  Low: "Nizak",
};

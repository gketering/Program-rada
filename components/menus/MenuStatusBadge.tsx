import { Badge } from "@/components/ui/badge";
import { menuStatusLabels } from "./menu-labels";
import type { MenuStatus } from "@/types/menu";

export function MenuStatusBadge({ status }: { status: MenuStatus }) {
  const tone = status === "Active"
    ? "bg-green-100 text-green-700"
    : status === "Draft"
      ? "bg-orange-100 text-orange-700"
      : "bg-slate-100 text-slate-600";
  return <Badge className={tone}>{menuStatusLabels[status]}</Badge>;
}

import { Badge } from "@/components/ui/badge";
import { menuStatusLabels } from "./menu-labels";
import type { MenuStatus } from "@/types/menu-admin";

export function MenuStatusBadge({ status }: { status: MenuStatus }) {
  const tone = status === "Aktivan"
    ? "bg-green-100 text-green-700"
    : "bg-slate-100 text-slate-600";
  return <Badge className={tone}>{menuStatusLabels[status]}</Badge>;
}

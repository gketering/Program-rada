import { Badge } from "@/components/ui/badge";
import type { ProductionStatus } from "@/types/production";

export const productionStatusLabels: Record<ProductionStatus, string> = {
  Planirano: "Planirano",
  "U pripremi": "U pripremi",
  Završeno: "Završeno",
};

export function StatusBadge({ status }: { status: ProductionStatus }) {
  const style = status === "Završeno"
    ? "bg-green-100 text-green-700"
    : status === "U pripremi"
      ? "bg-blue-100 text-blue-700"
      : "bg-slate-100 text-slate-600";

  return <Badge className={style}>{productionStatusLabels[status]}</Badge>;
}

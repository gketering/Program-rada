import { Badge } from "@/components/ui/badge";
import { paymentStatusLabels } from "./labels";
import type { PaymentStatus } from "@/types/finance";

export function FinanceStatusBadge({ status }: { status: PaymentStatus }) {
  const tone = status === "Paid"
    ? "bg-green-100 text-green-700"
    : status === "PartiallyPaid"
      ? "bg-blue-100 text-blue-700"
      : status === "Overdue"
        ? "bg-rose-100 text-rose-700"
        : "bg-violet-100 text-violet-700";
  return <Badge className={tone}>{paymentStatusLabels[status]}</Badge>;
}

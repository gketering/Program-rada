import { Badge } from "@/components/ui/badge";
import { offerStatusLabels } from "./offer-labels";
import type { OfferStatus } from "@/types/offer";

export function OfferStatusBadge({ status }: { status: OfferStatus }) {
  const tone = status === "Accepted"
    ? "bg-emerald-100 text-emerald-700"
    : status === "Rejected" || status === "Cancelled"
      ? "bg-rose-100 text-rose-700"
      : status === "Sent"
        ? "bg-blue-100 text-blue-700"
        : status === "Negotiation"
          ? "bg-amber-100 text-amber-700"
          : "bg-slate-100 text-slate-600";
  return <Badge className={tone}>{offerStatusLabels[status]}</Badge>;
}

import { Badge } from "@/components/ui/badge";
import {
  inventoryStatusLabels,
  issueStatusLabels,
  reservationStatusLabels,
} from "./labels";
import type {
  InventoryStatus,
  IssueStatus,
  ReservationStatus,
} from "@/types/inventory";

const tones = {
  green: "bg-green-100 text-green-700",
  blue: "bg-blue-100 text-blue-700",
  violet: "bg-violet-100 text-violet-700",
  orange: "bg-orange-100 text-orange-700",
  rose: "bg-rose-100 text-rose-700",
  slate: "bg-slate-100 text-slate-600",
};

export function InventoryStatusBadge({ status }: { status: InventoryStatus }) {
  const tone = status === "Available" ? tones.green
    : status === "PartiallyAvailable" || status === "Washing" ? tones.blue
    : status === "Reserved" || status === "AtEvent" ? tones.violet
    : status === "Damaged" ? tones.orange
    : status === "Missing" ? tones.rose
    : tones.slate;
  return <Badge className={tone}>{inventoryStatusLabels[status]}</Badge>;
}

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  const tone = status === "Ready" || status === "Returned" ? tones.green
    : status === "PartiallyReady" || status === "Washing" ? tones.blue
    : status === "Loaded" || status === "AtEvent" ? tones.violet
    : tones.rose;
  return <Badge className={tone}>{reservationStatusLabels[status]}</Badge>;
}

export function IssueStatusBadge({ status }: { status: IssueStatus }) {
  const tone = status === "Repair" ? tones.orange
    : status === "Damaged" || status === "Replacement" ? tones.rose
    : status === "Missing" ? tones.violet
    : tones.slate;
  return <Badge className={tone}>{issueStatusLabels[status]}</Badge>;
}

import { AppShell } from "@/components/layout/app-shell";
import { PaymentsTimeline } from "@/components/finance/PaymentsTimeline";
import { paymentRecords } from "@/data/finance";

export default function PaymentsPage() {
  return <AppShell><PaymentsTimeline payments={paymentRecords} /></AppShell>;
}

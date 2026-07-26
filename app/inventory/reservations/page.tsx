import { AppShell } from "@/components/layout/app-shell";
import { EventReservations } from "@/components/inventory/EventReservations";
import { eventReservations } from "@/data/inventory";

export default function InventoryReservationsPage() {
  return <AppShell><EventReservations reservations={eventReservations} /></AppShell>;
}

import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { EventFinanceDetails } from "@/components/finance/EventFinanceDetails";
import { financeEvents } from "@/data/finance";

export default async function EventFinancePage({
  params,
}: PageProps<"/finance/[id]">) {
  const { id } = await params;
  const event = financeEvents.find((entry) => entry.id === id);
  if (!event) notFound();
  return <AppShell><EventFinanceDetails event={event} /></AppShell>;
}

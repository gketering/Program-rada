import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { MealInvoiceDetailView } from "@/components/meals/invoicing/MealInvoiceDetailView";

export default async function MealInvoiceDetailsPage({ params }: PageProps<"/meals/invoicing/[id]">) {
  const { id } = await params;

  if (!id) {
    notFound();
  }

  return (
    <AppShell>
      <MealInvoiceDetailView />
    </AppShell>
  );
}

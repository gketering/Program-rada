import { AppShell } from "@/components/layout/app-shell";
import { AdvanceInvoiceDetails } from "@/components/finance/AdvanceInvoiceDetails";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { advanceInvoicesRepository } from "@/lib/db/repositories";

export default async function AdvanceInvoiceDetailsPage({ params }: PageProps<"/finance/payments/[id]">) {
  const { id } = await params;
  const invoice = await advanceInvoicesRepository.getById(id);

  if (!invoice) {
    return (
      <AppShell>
        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="space-y-4 p-8">
            <h1 className="text-lg font-semibold text-slate-900">Predračun nije pronađen</h1>
            <p className="text-sm text-slate-500">Traženi dokument ne postoji ili je uklonjen.</p>
            <Button nativeButton={false} render={<Link href="/finance/payments" />} variant="outline">Nazad</Button>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <AdvanceInvoiceDetails invoice={invoice} />
    </AppShell>
  );
}

"use client";

import { AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function OfferDetailsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <AppShell>
      <Card className="rounded-xl border bg-white py-0 shadow-sm">
        <CardContent className="py-20 text-center">
          <AlertTriangle className="mx-auto size-9 text-amber-500" />
          <h1 className="mt-4 text-lg font-semibold text-slate-900">Greška pri učitavanju ponude</h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
            Detalji ponude trenutno nisu dostupni. Pokušajte ponovo.
          </p>
          <Button className="mt-5" onClick={reset}>
            Pokušaj ponovo
          </Button>
        </CardContent>
      </Card>
    </AppShell>
  );
}

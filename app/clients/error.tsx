"use client";

import { AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ClientsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <AppShell>
      <Card className="rounded-[20px] py-0 shadow-none ring-slate-200">
        <CardContent className="py-20 text-center">
          <AlertTriangle className="mx-auto size-10 text-amber-500" />
          <h1 className="mt-5 text-xl font-semibold text-slate-900">Greška pri učitavanju klijenata</h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
            Trenutno nije moguće učitati podatke. Pokušajte ponovo.
          </p>
          <Button className="mt-6" onClick={reset}>
            Pokušaj ponovo
          </Button>
        </CardContent>
      </Card>
    </AppShell>
  );
}

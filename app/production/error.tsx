"use client";

import { useEffect } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <AppShell>
      <div className="rounded-[24px] border border-red-200 bg-red-50 p-6 text-red-700">
        <h1 className="text-2xl font-semibold">Greška pri učitavanju proizvodnje</h1>
        <p className="mt-2 text-sm">Došlo je do problema sa generisanjem ili učitavanjem plana proizvodnje.</p>
        <Button className="mt-4 rounded-xl bg-slate-950 text-white" onClick={reset}>
          Pokušaj ponovo
        </Button>
      </div>
    </AppShell>
  );
}

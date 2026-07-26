import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function OfferNotFound() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center">
      <Card className="w-full max-w-lg rounded-[24px] py-0 text-center shadow-none ring-slate-200">
        <CardContent className="p-10">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
            <FileQuestion className="size-7" />
          </span>
          <h1 className="mt-6 text-3xl font-semibold tracking-[-0.04em] text-slate-950">Ponuda nije pronađena</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">Tražena ponuda ne postoji ili je njen identifikator neispravan.</p>
          <Button nativeButton={false} render={<Link href="/offers" />} className="mt-7 h-11 rounded-xl bg-slate-950 px-5 text-white">
            Vrati se na ponude
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

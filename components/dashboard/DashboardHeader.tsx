import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DashboardHeader({ currentDate }: { currentDate: string }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.035em] text-slate-950 sm:text-[32px]">
          Dobrodošao, Aleksa <span aria-hidden>👋</span>
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-500">{currentDate}</p>
      </div>
      <Button
        nativeButton={false}
        render={<Link href="/events/new" />}
        className="h-12 w-full rounded-xl bg-slate-950 px-5 text-sm text-white hover:bg-slate-800 sm:w-auto"
      >
        <Plus className="size-5" />
        Novi događaj
      </Button>
    </header>
  );
}

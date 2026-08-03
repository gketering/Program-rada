import { AppShell } from "@/components/layout/app-shell";

export default function Loading() {
  return (
    <AppShell>
      <div className="space-y-6 animate-pulse">
        <div className="h-12 w-64 rounded-2xl bg-slate-200" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="h-28 rounded-[22px] bg-slate-100" />
          <div className="h-28 rounded-[22px] bg-slate-100" />
          <div className="h-28 rounded-[22px] bg-slate-100" />
          <div className="h-28 rounded-[22px] bg-slate-100" />
        </div>
        <div className="h-16 rounded-[24px] bg-slate-100" />
        <div className="h-96 rounded-[24px] bg-slate-100" />
      </div>
    </AppShell>
  );
}

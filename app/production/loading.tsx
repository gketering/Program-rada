import { AppShell } from "@/components/layout/app-shell";

export default function Loading() {
  return (
    <AppShell>
      <div className="space-y-6 animate-pulse">
        <div className="h-12 w-64 rounded-2xl bg-slate-200" />
        <div className="h-36 rounded-[22px] bg-slate-100" />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="h-28 rounded-[20px] bg-slate-100" />
          <div className="h-28 rounded-[20px] bg-slate-100" />
          <div className="h-28 rounded-[20px] bg-slate-100" />
        </div>
        <div className="h-20 rounded-[22px] bg-slate-100" />
        <div className="h-96 rounded-[22px] bg-slate-100" />
      </div>
    </AppShell>
  );
}

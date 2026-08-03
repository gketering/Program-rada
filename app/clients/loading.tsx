import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingClientsPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-4 w-80" />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-28 rounded-[18px]" />
          <Skeleton className="h-28 rounded-[18px]" />
          <Skeleton className="h-28 rounded-[18px]" />
        </div>

        <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
          <CardContent className="space-y-4 p-4">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-[420px] w-full" />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

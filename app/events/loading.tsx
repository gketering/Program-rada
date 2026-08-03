import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function EventsLoadingPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-9 w-44" />
          <Skeleton className="h-4 w-80" />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>

        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="space-y-4 p-4">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-[420px] w-full" />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

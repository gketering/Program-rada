import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function EventDetailsLoading() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-4 w-80" />
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>

        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="p-5">
            <Skeleton className="h-56 w-full" />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

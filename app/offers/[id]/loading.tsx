import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function OfferDetailsLoading() {
  return (
    <AppShell>
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-4 lg:grid-cols-4">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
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

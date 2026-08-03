import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function OffersLoading() {
  return (
    <AppShell>
      <div className="space-y-6">
        <Skeleton className="h-10 w-60" />
        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="p-5">
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="p-5 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

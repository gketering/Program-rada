import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdvanceInvoicesLoading() {
  return (
    <AppShell>
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="p-5">
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
        <Card className="rounded-xl border bg-white py-0 shadow-sm">
          <CardContent className="space-y-3 p-5">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

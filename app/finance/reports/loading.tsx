import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function FinanceReportsLoading() {
  return (
    <AppShell>
      <div className="space-y-6">
        <Skeleton className="h-10 w-44" />
        <Card>
          <CardContent className="grid gap-4 p-5 lg:grid-cols-3">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <Skeleton className="h-72 w-full" />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

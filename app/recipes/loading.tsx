import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function RecipesLoading() {
  return (
    <AppShell>
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
          <CardContent className="p-4">
            <Skeleton className="h-11 w-full" />
          </CardContent>
        </Card>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          <Skeleton className="h-72 rounded-[20px]" />
          <Skeleton className="h-72 rounded-[20px]" />
          <Skeleton className="h-72 rounded-[20px]" />
          <Skeleton className="h-72 rounded-[20px]" />
        </div>
      </div>
    </AppShell>
  );
}

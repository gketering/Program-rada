import { Utensils } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export type MealDelivery = {
  company: string;
  count: number;
  status: "Potvrđeno" | "Čeka potvrdu";
  note: string;
};

export function MealsCard({ meals }: { meals: MealDelivery[] }) {
  return (
    <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
      <div className="flex items-center justify-between px-5 pb-3 pt-5">
        <h2 className="text-base font-semibold text-slate-950">Obroci danas</h2>
        <Button variant="outline" className="h-10 min-h-10 rounded-lg border-slate-200 px-4 shadow-none">Pogledaj sve</Button>
      </div>
      <CardContent className="space-y-3 px-4 pb-5">
        {meals.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
            Nema planiranih obroka za danas.
          </div>
        ) : (
          meals.map((meal) => {
            const confirmed = meal.status === "Potvrđeno";
            return (
              <div key={meal.company} className="grid grid-cols-[52px_minmax(0,1fr)] gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[52px_minmax(0,1fr)_auto_auto] sm:items-center">
                <span className={`flex size-[52px] items-center justify-center rounded-xl ${confirmed ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}>
                  <Utensils className="size-6" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-950">{meal.company}</p>
                  <p className="mt-1 truncate text-xs text-slate-500">{meal.note}</p>
                </div>
                <div className="text-right sm:justify-self-end">
                  <p className="text-2xl font-semibold leading-none text-slate-950">{meal.count}</p>
                  <p className="mt-1 text-xs text-slate-500">obroka</p>
                </div>
                <Badge className={`w-fit justify-self-start sm:justify-self-auto ${confirmed ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}>{meal.status}</Badge>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

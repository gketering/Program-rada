import { AppShell } from "@/components/layout/app-shell";
import { WeeklyMealPlanWorkspace } from "@/components/meals/menus/WeeklyMealPlanWorkspace";
import { dishes } from "@/data/dishes";

export default function MealMenusPage() {
  return (
    <AppShell>
      <WeeklyMealPlanWorkspace recipes={dishes} />
    </AppShell>
  );
}

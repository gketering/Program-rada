import { DashboardHeader } from "./DashboardHeader";
import { DashboardStats } from "./DashboardStats";
import { MealsCard, type MealDelivery } from "./MealsCard";
import { QuickActions } from "./QuickActions";
import { TasksCard, type DashboardTask } from "./TasksCard";
import { UpcomingEvents } from "./UpcomingEvents";
import type { CateringEvent } from "@/types/event";

function formatActivityDate(date: string) {
  return new Intl.DateTimeFormat("sr-Latn-RS", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function toMeals(events: CateringEvent[]): MealDelivery[] {
  return events.map((event) => {
    const confirmedStatus = ["Potvrđeno", "Avans primljen", "U toku"];
    return {
      company: event.name,
      count: event.guestCount,
      status: confirmedStatus.includes(event.status) ? "Potvrđeno" : "Čeka potvrdu",
      note: event.location || "Lokacija nije unesena",
    };
  });
}

function toRecentActivity(events: CateringEvent[]): DashboardTask[] {
  return events.map((event, index) => ({
    id: index + 1,
    title: event.name,
    meta: `${formatActivityDate(event.date)} · ${event.status}`,
    completed: false,
  }));
}

export function Dashboard({
  currentDate,
  upcomingEvents,
  todayEvents,
  recentActivity,
  pendingAdvanceCount,
}: {
  currentDate: string;
  upcomingEvents: CateringEvent[];
  todayEvents: CateringEvent[];
  recentActivity: CateringEvent[];
  pendingAdvanceCount: number;
}) {
  const meals = toMeals(todayEvents);
  const tasks = toRecentActivity(recentActivity);
  const totalMeals = meals.reduce((sum, meal) => sum + meal.count, 0);

  return (
    <div className="space-y-7">
      <DashboardHeader currentDate={currentDate} />
      <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-[minmax(0,7fr)_minmax(340px,3fr)]">
        <div className="order-1 md:col-span-2 xl:order-none xl:col-start-2 xl:row-start-3">
          <MealsCard meals={meals} />
        </div>

        <div className="order-2 md:col-span-2 xl:order-none xl:col-span-2 xl:row-start-1">
          <DashboardStats
            upcoming={upcomingEvents.length}
            meals={totalMeals}
            advances={pendingAdvanceCount}
            tasks={tasks.length}
          />
        </div>

        <div className="order-4 md:col-span-1 xl:order-none xl:col-start-1 xl:row-start-2">
          <UpcomingEvents events={upcomingEvents} />
        </div>

        <div className="order-5 md:col-span-1 xl:order-none xl:col-start-2 xl:row-start-2">
          <TasksCard tasks={tasks} date={currentDate} />
        </div>

        <div className="order-6 md:col-span-2 xl:order-none xl:col-start-1 xl:row-start-3">
          <QuickActions />
        </div>
      </div>
    </div>
  );
}

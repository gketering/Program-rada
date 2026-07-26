"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { DashboardHeader } from "./DashboardHeader";
import { DashboardStats } from "./DashboardStats";
import { MealsCard, type MealDelivery } from "./MealsCard";
import { QuickActions } from "./QuickActions";
import { TasksCard, type DashboardTask } from "./TasksCard";
import { UpcomingEvents } from "./UpcomingEvents";
import { getEvents, seedEvents } from "@/lib/events-store";
import type { CateringEvent } from "@/types/event";

const initialTasks: DashboardTask[] = [
  { id: 1, title: "Potvrdi konačan broj gostiju", meta: "Svadba · 14. avgust 2026", completed: false },
  { id: 2, title: "Pošalji ponudu za Saru Petak", meta: "20 osoba · Zalogaji", completed: false },
  { id: 3, title: "Provjeri pokretnu hladnjaču", meta: "Dragočaj · 15. avgust 2026", completed: false },
  { id: 4, title: "Pripremi spisak inventara", meta: "Naredni događaj", completed: true },
];

const meals: MealDelivery[] = [
  { company: "Firma A", count: 80, status: "Potvrđeno", note: "Fiksna količina" },
  { company: "Firma B", count: 58, status: "Čeka potvrdu", note: "Rok do 08:00" },
];

const SERVER_EVENTS = JSON.stringify(seedEvents);

function subscribeToEvents(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function getEventsSnapshot() {
  return JSON.stringify(getEvents());
}

export function Dashboard({ currentDate }: { currentDate: string }) {
  const [tasks, setTasks] = useState(initialTasks);
  const eventsSnapshot = useSyncExternalStore(
    subscribeToEvents,
    getEventsSnapshot,
    () => SERVER_EVENTS,
  );
  const events = useMemo(
    () => JSON.parse(eventsSnapshot) as CateringEvent[],
    [eventsSnapshot],
  );

  const upcomingEvents = useMemo(
    () =>
      [...events]
        .filter((event) => !["Završeno", "Otkazano"].includes(event.status))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 4),
    [events],
  );

  const openTasks = tasks.filter((task) => !task.completed).length;
  const totalMeals = meals.reduce((sum, meal) => sum + meal.count, 0);
  const pendingAdvance = events.filter(
    (event) => event.status === "Čeka avans",
  ).length;

  function toggleTask(taskId: number) {
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? { ...task, completed: !task.completed }
          : task,
      ),
    );
  }

  return (
    <div className="space-y-7">
      <DashboardHeader currentDate={currentDate} />
      <DashboardStats
        upcoming={upcomingEvents.length}
        meals={totalMeals}
        advances={pendingAdvance}
        tasks={openTasks}
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,7fr)_minmax(340px,3fr)]">
        <div className="space-y-5">
          <UpcomingEvents events={upcomingEvents} />
          <QuickActions />
        </div>
        <div className="space-y-5">
          <TasksCard tasks={tasks} onToggle={toggleTask} date={currentDate} />
          <MealsCard meals={meals} />
        </div>
      </div>
    </div>
  );
}

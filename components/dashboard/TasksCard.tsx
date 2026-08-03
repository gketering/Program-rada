import { Check } from "lucide-react";
import { PrintAction } from "@/components/print/PrintSystem";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export type DashboardTask = {
  id: number;
  title: string;
  meta: string;
  completed: boolean;
};

export function TasksCard({
  tasks,
  onToggle,
  date,
}: {
  tasks: DashboardTask[];
  onToggle?: (id: number) => void;
  date: string;
}) {
  const printDocument = {
    title: "Dnevni zadaci",
    date,
    subtitle: "Operativna kontrolna lista za današnji radni dan.",
    sections: [
      {
        items: tasks.map((task) => ({
          id: String(task.id),
          label: task.title,
          detail: task.meta,
          checked: task.completed,
        })),
      },
    ],
    notesTitle: "Dodatne napomene",
    notesLines: 7,
  };

  return (
    <Card className="rounded-[18px] py-0 shadow-none ring-slate-200">
      <div className="flex items-center justify-between px-5 pb-3 pt-5">
        <h2 className="text-base font-semibold text-slate-950">Nedavna aktivnost</h2>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <PrintAction document={printDocument} label="Štampaj" />
          <Button variant="outline" className="h-10 min-h-10 rounded-lg border-slate-200 px-4 shadow-none">Pogledaj sve</Button>
        </div>
      </div>
      <CardContent className="space-y-0.5 px-4 pb-5">
        {tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
            Nema nedavne aktivnosti.
          </div>
        ) : (
          tasks.map((task) =>
            onToggle ? (
              <button key={task.id} type="button" role="checkbox" aria-checked={task.completed} onClick={() => onToggle(task.id)} className="group flex w-full gap-3 rounded-xl px-1 py-3 text-left hover:bg-slate-50">
                <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border ${task.completed ? "border-slate-950 bg-slate-950 text-white" : "border-slate-400 bg-white"}`}>
                  {task.completed && <Check className="size-3.5" />}
                </span>
                <span className="min-w-0">
                  <span className={`block text-sm font-medium text-slate-900 ${task.completed ? "line-through opacity-60" : ""}`}>{task.title}</span>
                  <span className="mt-1 block text-xs text-slate-500">{task.meta}</span>
                </span>
              </button>
            ) : (
              <div key={task.id} className="flex w-full gap-3 rounded-xl px-1 py-3 text-left">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border border-slate-400 bg-white" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-slate-900">{task.title}</span>
                  <span className="mt-1 block text-xs text-slate-500">{task.meta}</span>
                </span>
              </div>
            ),
          )
        )}
      </CardContent>
    </Card>
  );
}

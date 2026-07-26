import { Check } from "lucide-react";

export function WizardProgress({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <div className="rounded-[20px] bg-white px-5 py-4 ring-1 ring-slate-200">
      <div className="grid grid-cols-6 gap-2">
        {steps.map((step, index) => (
          <div key={step} className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${index < current ? "bg-slate-950 text-white" : index === current ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-400"}`}>
                {index < current ? <Check className="size-3.5" /> : index + 1}
              </span>
              <span className={`hidden truncate text-xs font-medium lg:block ${index === current ? "text-slate-950" : "text-slate-400"}`}>{step}</span>
            </div>
            <div className="mt-3 h-1 rounded-full bg-slate-100">
              <div className={`h-full rounded-full ${index <= current ? "bg-violet-600" : ""}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

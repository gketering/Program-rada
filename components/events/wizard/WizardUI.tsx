import { Label } from "@/components/ui/label";

export function WizardCard({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-h-[480px] rounded-[24px] bg-white p-7 ring-1 ring-slate-200 sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>
      <div className="mt-9">{children}</div>
    </section>
  );
}

export function Field({
  label,
  children,
  required,
  wide,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
  wide?: boolean;
}) {
  return (
    <div className={`space-y-2.5 ${wide ? "md:col-span-2" : ""}`}>
      <Label className="text-sm text-slate-700">
        {label}{required && <span className="text-rose-500"> *</span>}
      </Label>
      {children}
    </div>
  );
}

export function SelectField({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100">
      {options.map((option) => <option key={option}>{option}</option>)}
    </select>
  );
}

export const inputClass = "h-11 rounded-xl border-slate-200 bg-white px-3 shadow-none";
export const textareaClass = "rounded-xl border-slate-200 bg-white p-3 shadow-none";

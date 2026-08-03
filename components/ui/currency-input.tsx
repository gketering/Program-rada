"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type CurrencyInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "type" | "value" | "defaultValue" | "onChange" | "onBlur"
> & {
  value: number;
  onValueChange: (value: number) => void;
  currency?: string;
};

export function CurrencyInput({
  value,
  onValueChange,
  currency = "KM",
  className,
  onFocus,
  ...props
}: CurrencyInputProps) {
  const [editingValue, setEditingValue] = React.useState<string | null>(null);
  const displayedValue =
    editingValue === null ? formatCurrencyValue(value) : editingValue;

  function finishEditing() {
    if (editingValue === null) return;
    const parsed = parseCurrencyValue(editingValue);
    onValueChange(parsed ?? value);
    setEditingValue(null);
  }

  return (
    <div className="relative">
      <Input
        {...props}
        type="text"
        inputMode="decimal"
        value={displayedValue}
        onFocus={(event) => {
          setEditingValue(formatEditableValue(value));
          onFocus?.(event);
        }}
        onChange={(event) => {
          const nextValue = event.target.value;
          setEditingValue(nextValue);
          const parsed = parseCurrencyValue(nextValue);
          if (parsed !== null) onValueChange(parsed);
          if (!nextValue.trim()) onValueChange(0);
        }}
        onBlur={finishEditing}
        className={cn("pr-12", className)}
      />
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-slate-400">
        {currency}
      </span>
    </div>
  );
}

function parseCurrencyValue(value: string) {
  const normalized = value.trim().replace(/\s/g, "").replace(",", ".");
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : null;
}

function formatEditableValue(value: number) {
  return Number.isFinite(value) ? String(value) : "";
}

function formatCurrencyValue(value: number) {
  if (!Number.isFinite(value)) return "0";
  const [whole, decimal] = value.toFixed(2).split(".");
  return decimal === "00" ? whole : `${whole},${decimal.replace(/0$/, "")}`;
}

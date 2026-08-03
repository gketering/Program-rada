"use client";

import { CheckCircle2, CircleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ToastTone = "success" | "error";

export type ToastMessage = {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
};

export function ToastViewport({ children }: { children: React.ReactNode }) {
  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[70] flex w-full max-w-sm flex-col gap-2 sm:right-6 sm:bottom-6">
      {children}
    </div>
  );
}

export function Toast({
  message,
  onClose,
}: {
  message: ToastMessage;
  onClose: () => void;
}) {
  const Icon = message.tone === "success" ? CheckCircle2 : CircleAlert;

  return (
    <div
      className={cn(
        "pointer-events-auto rounded-xl border bg-white p-4 shadow-lg ring-1 ring-black/5",
        message.tone === "success" ? "border-emerald-200" : "border-rose-200",
      )}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "mt-0.5 inline-flex size-7 items-center justify-center rounded-full",
            message.tone === "success" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700",
          )}
        >
          <Icon className="size-4" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900">{message.title}</p>
          {message.description ? (
            <p className="mt-1 text-sm text-slate-600">{message.description}</p>
          ) : null}
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          className="text-slate-500"
          aria-label="Zatvori obavještenje"
        >
          <X className="size-4" />
        </Button>
      </div>
    </div>
  );
}

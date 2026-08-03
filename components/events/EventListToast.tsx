"use client";

import { useEffect, useState } from "react";
import { Toast, ToastViewport, type ToastMessage } from "@/components/ui/toast";

export function EventListToast({ toast }: { toast?: "deleted" }) {
  const [messages, setMessages] = useState<ToastMessage[]>(() => {
    if (toast !== "deleted") return [];
    const id = `${Date.now()}-deleted`;
    return [
      {
        id,
        tone: "success",
        title: "Događaj je obrisan",
        description: "Događaj je uspješno obrisan.",
      },
    ];
  });

  useEffect(() => {
    if (messages.length === 0) return;
    const id = messages[0].id;

    const timeout = setTimeout(() => {
      setMessages((current) => current.filter((item) => item.id !== id));
    }, 3800);

    return () => clearTimeout(timeout);
  }, [messages]);

  if (messages.length === 0) return null;

  return (
    <ToastViewport>
      {messages.map((toastItem) => (
        <Toast
          key={toastItem.id}
          message={toastItem}
          onClose={() => setMessages((current) => current.filter((item) => item.id !== toastItem.id))}
        />
      ))}
    </ToastViewport>
  );
}

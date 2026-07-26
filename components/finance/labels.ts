import type { PaymentMethod, PaymentStatus } from "@/types/finance";

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  Advance: "Avans",
  PartiallyPaid: "Delimično plaćeno",
  Paid: "Plaćeno",
  Overdue: "Kašnjenje",
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  BankTransfer: "Bankovni prenos",
  Cash: "Gotovina",
  Card: "Kartica",
};

export function formatMoney(value: number) {
  return `${value.toLocaleString("sr-Latn-RS")} KM`;
}

export function formatShortDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

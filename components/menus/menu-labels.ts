import type { MenuStatus, MenuType } from "@/types/menu";

export const menuTypeLabels: Record<MenuType, string> = {
  Buffet: "Bife",
  FingerFood: "Zalogaji",
  Served: "Servirani meni",
  Cocktail: "Koktel",
  Children: "Dečiji",
  Fasting: "Posni",
};

export const menuStatusLabels: Record<MenuStatus, string> = {
  Active: "Aktivan",
  Draft: "Nacrt",
  Archived: "Arhiviran",
};

export function formatMenuMoney(value: number) {
  return `${value.toLocaleString("sr-Latn-RS", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} KM`;
}

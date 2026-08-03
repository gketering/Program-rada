import type { MenuStatus, MenuType } from "@/types/menu-admin";

export const menuTypeLabels: Record<MenuType, string> = {
  Topli: "Topli",
  Hladni: "Hladni",
  "Hladno-topli": "Hladno-topli",
  "Finger food": "Finger food",
  Slavski: "Slavski",
  Korporativni: "Korporativni",
};

export const menuStatusLabels: Record<MenuStatus, string> = {
  Aktivan: "Aktivan",
  Neaktivan: "Neaktivan",
};

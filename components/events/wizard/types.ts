import type { EventFormData, EventStatus, EventType } from "@/types/event";

export type WizardDraft = EventFormData & {
  specialRequests: string;
  desserts: string;
  alcohol: string;
  softDrinks: string;
  iceAndWater: string;
  logistics: string;
};

export const initialDraft: WizardDraft = {
  name: "", type: "Svadba", status: "Ponuda", date: "", startTime: "",
  endTime: "", location: "", address: "", clientName: "", phone: "",
  email: "", guestCount: 0, menus: [], menu: "", drinks: "", waiters: 0,
  staffNotes: "", equipment: "", totalValue: 0, advancePaid: 0,
  foodCost: 0, notes: "", specialRequests: "", desserts: "",
  alcohol: "", softDrinks: "", iceAndWater: "", logistics: "",
};

export const eventTypes: EventType[] = [
  "Svadba", "Rođendan", "Krštenje", "Korporativni događaj",
  "Privatna večera", "Ostalo",
];

export const statuses: EventStatus[] = [
  "Ponuda", "Čeka avans", "Avans", "Potvrđeno", "Završeno", "Otkazano",
];

export type DraftSetter = <K extends keyof WizardDraft>(
  key: K,
  value: WizardDraft[K],
) => void;

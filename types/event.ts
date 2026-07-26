export type EventStatus =
  | "Ponuda"
  | "Čeka avans"
  | "Avans"
  | "Potvrđeno"
  | "Završeno"
  | "Otkazano";

export type EventType =
  | "Svadba"
  | "Rođendan"
  | "Krštenje"
  | "Korporativni događaj"
  | "Privatna večera"
  | "Ostalo";

export interface CateringEvent {
  id: string;
  name: string;
  type: EventType;
  status: EventStatus;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  address: string;
  clientName: string;
  phone: string;
  email: string;
  guestCount: number;
  menu: string;
  drinks: string;
  waiters: number;
  staffNotes: string;
  equipment: string;
  totalValue: number;
  advancePaid: number;
  foodCost: number;
  notes: string;
  createdAt: string;
}

export type EventFormData = Omit<CateringEvent, "id" | "createdAt">;

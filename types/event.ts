export type EventStatus =
  | "Ponuda"
  | "Čeka avans"
  | "Avans primljen"
  | "Avans"
  | "Potvrđeno"
  | "U toku"
  | "Završeno"
  | "Otkazano";

export type EventType =
  | "Svadba"
  | "Krštenje"
  | "Rođendan"
  | "Korporativni događaj"
  | "Privatna večera"
  | "Firma"
  | "Privatni događaj"
  | "Slava"
  | "Ostalo";

export type EventServices = {
  food: boolean;
  drinks: boolean;
  waiters: boolean;
  equipment: boolean;
  delivery: boolean;
};

export type EventMenuAssignment = {
  id: string;
  menuId: string | null;
  menuCode: string;
  menuName: string;
  menuType: string;
  guestCount: number;
  pricePerGuest: number;
  foodCostPerGuest: number;
  totalSellingValue: number;
  totalFoodCost: number;
  expectedGrossProfit: number;
};

export interface CateringEvent {
  id: string;
  clientId?: string;
  clientName: string;
  name: string;
  type: EventType;
  status: EventStatus;
  date: string;
  startTime: string;
  endTime: string;
  venueName?: string;
  location: string;
  address: string;
  city?: string;
  phone: string;
  email: string;
  guestCount: number;
  totalValue: number;
  advancePaid: number;
  remainingAmount?: number;
  expectedGrossProfit?: number;
  foodCostPercent?: number;
  menuCount?: number;
  services?: EventServices;
  notes: string;
  createdAt: string;
  updatedAt?: string;
  menus: EventMenuAssignment[];

  // Legacy fields kept for compatibility with older components.
  menu: string;
  drinks: string;
  waiters: number;
  staffNotes: string;
  equipment: string;
  foodCost: number;
}

export type EventFormData = Omit<CateringEvent, "id" | "createdAt" | "updatedAt" | "remainingAmount">;

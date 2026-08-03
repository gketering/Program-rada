import type { CateringEvent, EventFormData } from "@/types/event";

const STORAGE_KEY = "gataric-os-events";

export const seedEvents: CateringEvent[] = [
  {
    id: "svadba-14-08-2026",
    name: "Svadba",
    type: "Svadba",
    status: "Avans",
    date: "2026-08-14",
    startTime: "18:00",
    endTime: "00:00",
    location: "Vila Wineyard",
    address: "",
    clientName: "",
    phone: "",
    email: "",
    guestCount: 45,
    menu: "Topli meni 45 KM, 90 deserata i svježe voće",
    drinks: "Sokovi, pivo, jeger, crno vino, gin, rakija, Jack Daniels, multisola",
    waiters: 1,
    staffNotes: "Dolazak konobara u 17:00",
    equipment: "",
    totalValue: 3250,
    advancePaid: 978,
    menus: [],
    foodCost: 0,
    notes: "Potvrđeno. Uplaćen avans 500 EUR.",
    createdAt: "2026-07-21T12:00:00.000Z",
  },
  {
    id: "otvaranje-vikendice-15-08-2026",
    name: "Otvaranje vikendice",
    type: "Ostalo",
    status: "Čeka avans",
    date: "2026-08-15",
    startTime: "",
    endTime: "",
    location: "Dragočaj",
    address: "",
    clientName: "",
    phone: "+387 65 962 547",
    email: "",
    guestCount: 35,
    menu: "Meni 38 KM",
    drinks: "Bez pića",
    waiters: 1,
    staffNotes: "Pokretna hladnjača",
    equipment: "Pokretna hladnjača",
    totalValue: 1330,
    advancePaid: 0,
    menus: [],
    foodCost: 0,
    notes: "Potvrđeno, čeka se avans.",
    createdAt: "2026-07-21T12:00:00.000Z",
  },
  {
    id: "sara-petak-22-08-2026",
    name: "Sara Petak",
    type: "Rođendan",
    status: "Ponuda",
    date: "2026-08-22",
    startTime: "",
    endTime: "",
    location: "",
    address: "",
    clientName: "Sara Petak",
    phone: "",
    email: "",
    guestCount: 20,
    menu: "Meza, finger food i salate; postavljanje švedskog stola",
    drinks: "",
    waiters: 0,
    staffNotes: "",
    equipment: "",
    totalValue: 0,
    advancePaid: 0,
    menus: [],
    foodCost: 0,
    notes: "Potvrđeno. Treba poslati cijenu.",
    createdAt: "2026-07-21T12:00:00.000Z",
  },
  {
    id: "krstenje-10-10-2026",
    name: "Krštenje",
    type: "Krštenje",
    status: "Čeka avans",
    date: "2026-10-10",
    startTime: "",
    endTime: "",
    location: "Crkva u Slatini",
    address: "Slatina",
    clientName: "",
    phone: "+49 173 2510452",
    email: "",
    guestCount: 70,
    menu: "Finger food",
    drinks: "Piće uključeno",
    waiters: 0,
    staffNotes: "",
    equipment: "",
    totalValue: 1400,
    advancePaid: 0,
    menus: [],
    foodCost: 0,
    notes: "Ponuda prihvaćena, 20 KM po osobi. Klijenti dolaze u Banju Luku 01.10.",
    createdAt: "2026-07-21T12:00:00.000Z",
  },
];

export function getEvents(): CateringEvent[] {
  if (typeof window === "undefined") return seedEvents;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedEvents));
    return seedEvents;
  }
  try {
    return JSON.parse(raw) as CateringEvent[];
  } catch {
    return seedEvents;
  }
}

function saveEvents(events: CateringEvent[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

export function createEvent(data: EventFormData): CateringEvent {
  const event: CateringEvent = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  saveEvents([event, ...getEvents()]);
  return event;
}

export function updateEvent(id: string, data: EventFormData): CateringEvent | null {
  let updated: CateringEvent | null = null;
  const events = getEvents().map((event) => {
    if (event.id !== id) return event;
    updated = { ...event, ...data };
    return updated;
  });
  saveEvents(events);
  return updated;
}

export function deleteEvent(id: string) {
  saveEvents(getEvents().filter((event) => event.id !== id));
}

export function getEvent(id: string) {
  return getEvents().find((event) => event.id === id) ?? null;
}

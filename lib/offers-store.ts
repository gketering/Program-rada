import { offers as seedOffers } from "@/data/offers";
import type { Offer, OfferRevision, OfferService, OfferType } from "@/types/offer";

const STORAGE_KEY = "gataric-os-offers";
const CHANGE_EVENT = "gataric-os-offers-change";
let cachedRaw: string | null | undefined;
let cachedOffers = seedOffers;

export type CreateOfferInput = {
  type: OfferType;
  client: string;
  contactPerson: string;
  date: string;
  location: string;
  menuId: string;
  guestCount: number;
  recipeOverrides: Offer["recipeOverrides"];
  beverageTotal: number;
  services: OfferService[];
  discount: number;
  advance: number;
  notes: string;
  totals: Pick<OfferRevision, "foodTotal" | "beverageTotal" | "serviceTotal" | "discount" | "finalAmount">;
};

export function getOffers(): Offer[] {
  if (typeof window === "undefined") return seedOffers;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedOffers;
  if (!raw) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedOffers));
    cachedRaw = JSON.stringify(seedOffers);
    cachedOffers = seedOffers;
    return cachedOffers;
  }
  try {
    cachedRaw = raw;
    cachedOffers = JSON.parse(raw) as Offer[];
    return cachedOffers;
  } catch (error) {
    if (process.env.NODE_ENV === "development") console.error("Neuspjelo čitanje ponuda iz lokalnog skladišta.", error);
    return seedOffers;
  }
}

export function getOffer(id: string) {
  return getOffers().find((offer) => offer.id === id) ?? null;
}

export function getSeedOffers() {
  return seedOffers;
}

export function subscribeOffers(callback: () => void) {
  const notify = () => callback();
  window.addEventListener(CHANGE_EVENT, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(CHANGE_EVENT, notify);
    window.removeEventListener("storage", notify);
  };
}

export function createOffer(input: CreateOfferInput): Offer {
  if (typeof window === "undefined") throw new Error("Ponudu nije moguće sačuvati izvan preglednika.");
  const currentOffers = getOffers();
  const sequence = 102 + currentOffers.filter((offer) => offer.number.startsWith(`P-${input.date.slice(0, 4)}-`)).length;
  const revision: OfferRevision = {
    id: crypto.randomUUID(),
    version: 1,
    date: formatDate(input.date),
    author: "Aleksa Gatarić",
    note: "Početna verzija ponude.",
    menuId: input.menuId,
    guestCount: input.guestCount,
    recipeOverrides: input.recipeOverrides,
    ...input.totals,
  };
  const offer: Offer = {
    id: `ponuda-${crypto.randomUUID()}`,
    number: `P-${input.date.slice(0, 4)}-${String(sequence).padStart(3, "0")}`,
    status: "Draft",
    type: input.type,
    client: input.client.trim(),
    contactPerson: input.contactPerson.trim(),
    date: input.date,
    location: input.location.trim(),
    menuId: input.menuId,
    guestCount: input.guestCount,
    recipeOverrides: input.recipeOverrides,
    beverageTotal: input.beverageTotal,
    services: input.services,
    discount: input.discount,
    advance: input.advance,
    notes: input.notes.trim(),
    revisions: [revision],
  };
  const nextOffers = [offer, ...currentOffers];
  const serialized = JSON.stringify(nextOffers);
  window.localStorage.setItem(STORAGE_KEY, serialized);
  cachedRaw = serialized;
  cachedOffers = nextOffers;
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return offer;
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

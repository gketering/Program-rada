import type { OfferServiceType, OfferStatus, OfferType } from "@/types/offer";

export const offerTypeLabels: Record<OfferType, string> = {
  Catering: "Catering",
  Meals: "Obroci",
};

export const offerStatusLabels: Record<OfferStatus, string> = {
  Draft: "U izradi",
  Sent: "Poslana",
  Negotiation: "Pregovori",
  Accepted: "Prihvaćena",
  Rejected: "Odbijena",
  Cancelled: "Otkazana",
};

export const offerServiceLabels: Record<OfferServiceType, string> = {
  Waiters: "Konobari",
  Chefs: "Kuhari",
  Inventory: "Inventar",
  Decoration: "Dekoracija",
  Transport: "Prevoz",
  Other: "Ostalo",
};

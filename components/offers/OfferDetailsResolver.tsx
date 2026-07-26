"use client";

import { useSyncExternalStore } from "react";
import { OfferDetailsWorkspace } from "./OfferDetailsWorkspace";
import { OfferNotFound } from "./OfferNotFound";
import { getOffers, getSeedOffers, subscribeOffers } from "@/lib/offers-store";
import type { CateringMenu, Dish } from "@/types/menu";
import type { Offer } from "@/types/offer";

export function OfferDetailsResolver({ id, menus, recipes }: { id: string; menus: CateringMenu[]; recipes: Dish[] }) {
  const storedOffers = useSyncExternalStore(subscribeOffers, getOffers, getSeedOffers);
  const offer: Offer | null = storedOffers.find((item) => item.id === id) ?? null;
  if (!offer) return <OfferNotFound />;
  return <OfferDetailsWorkspace offer={offer} menus={menus} recipes={recipes} />;
}

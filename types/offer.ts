export type OfferType = "Catering" | "Meals";

export type OfferStatus =
  | "Draft"
  | "Sent"
  | "Negotiation"
  | "Accepted"
  | "Rejected"
  | "Cancelled";

export type OfferServiceType =
  | "Waiters"
  | "Chefs"
  | "Inventory"
  | "Decoration"
  | "Transport"
  | "Other";

export type OfferRecipeOverride = {
  originalRecipeId: string;
  replacementRecipeId: string;
};

export type OfferMenuRecipeSnapshot = {
  recipeId: string;
  name: string;
  category: string;
  displayOrder: number;
};

export type OfferSelectedMenuSnapshot = {
  menuId: string;
  menuName: string;
  menuType: string;
  guestCount: number;
  pricePerGuest: number;
  total: number;
  recipes: OfferMenuRecipeSnapshot[];
};

export type OfferService = {
  id: string;
  type: OfferServiceType;
  description: string;
  quantity: number;
  unitPrice: number;
};

export type OfferRevision = {
  id: string;
  version: number;
  date: string;
  author: string;
  note: string;
  menuId: string;
  guestCount: number;
  recipeOverrides: OfferRecipeOverride[];
  foodTotal: number;
  beverageTotal: number;
  serviceTotal: number;
  discount: number;
  finalAmount: number;
};

export type OfferLinkedRecord = {
  kind: "Event" | "MealContract";
  id: string;
  name: string;
};

export type Offer = {
  id: string;
  number: string;
  type: OfferType;
  status: OfferStatus;
  client: string;
  contactPerson: string;
  date: string;
  location: string;
  menuId: string;
  guestCount: number;
  recipeOverrides: OfferRecipeOverride[];
  selectedMenusSnapshot?: OfferSelectedMenuSnapshot[];
  beverageTotal: number;
  services: OfferService[];
  discount: number;
  advance: number;
  notes: string;
  revisions: OfferRevision[];
  linkedRecord?: OfferLinkedRecord;
};

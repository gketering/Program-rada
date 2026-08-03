export type OfferActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  offerId?: string;
  eventId?: string;
};

export const initialOfferActionState: OfferActionState = {
  ok: false,
  message: "",
};

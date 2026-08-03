export type EventActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  eventId?: string;
  clientId?: string;
};

export const initialEventActionState: EventActionState = {
  ok: false,
  message: "",
};

export type ClientActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

export const initialClientActionState: ClientActionState = {
  ok: false,
  message: "",
};

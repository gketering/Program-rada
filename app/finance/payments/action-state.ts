export type AdvanceInvoiceActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  invoiceId?: string;
};

export const initialAdvanceInvoiceActionState: AdvanceInvoiceActionState = {
  ok: false,
  message: "",
};

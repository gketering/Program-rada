export type PaymentStatus =
  | "Advance"
  | "PartiallyPaid"
  | "Paid"
  | "Overdue";

export type PaymentMethod =
  | "BankTransfer"
  | "Cash"
  | "Card";

export type FinanceEvent = {
  id: string;
  date: string;
  name: string;
  client: string;
  revenue: number;
  foodCost: number;
  drinkCost: number;
  staffCost: number;
  otherCosts: number;
  advancePaid: number;
  paymentStatus: PaymentStatus;
};

export type PaymentRecord = {
  id: string;
  eventId: string;
  eventName: string;
  client: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  note: string;
};

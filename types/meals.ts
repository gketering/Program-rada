export type MealCompanyStatus = "Aktivan" | "Neaktivan" | "Na čekanju";
export type MealInvoiceStatus = "Neplaćena" | "Plaćena";

export interface MealCompany {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  postalCode: string;
  deliveryAddress: string;
  jib: string;
  pib: string;
  status: MealCompanyStatus;
  mealPrice: number;
  activeEmployees: number;
  outstandingBalance: number;
  lastDelivery: string;
  deliveryTime: string;
  deliveryNotes: string;
  paymentTerms: string;
  paymentMethod: string;
  vatIncluded: boolean;
  cooperationStatus: string;
  orderMode: string;
  workingDays: string[];
  totalDeliveredMeals: number;
  totalRevenue: number;
  averageDailyMeals: number;
  firstDelivery: string;
  overdueInvoices: number;
  lastPayment: string;
  notes: string;
}

export interface MealInvoice {
  id: string;
  invoiceNumber: string;
  companyId: string;
  companyName: string;
  billingPeriod: string;
  month: number;
  year: number;
  issueDate: string;
  dueDate: string;
  totalMeals: number;
  unitPrice: number;
  totalAmount: number;
  status: MealInvoiceStatus;
  createdAt: string;
  paidAt?: string;
  paymentMethod?: string;
  paymentNote?: string;
  paymentAmount?: number;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
}

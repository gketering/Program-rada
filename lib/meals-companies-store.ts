import { mealCompanies as initialMealCompanies } from "@/data/meals-companies";
import type { MealCompany } from "@/types/meals";

const STORAGE_KEY = "gataric-meal-companies";

function notifyCompaniesChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("gataric-meal-companies:updated"));
}

export function getMealCompanies(): MealCompany[] {
  if (typeof window === "undefined") {
    return initialMealCompanies;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return initialMealCompanies;
    }

    const parsed = JSON.parse(stored) as MealCompany[];
    return parsed.length > 0 ? parsed : initialMealCompanies;
  } catch {
    return initialMealCompanies;
  }
}

export function saveMealCompanies(companies: MealCompany[]) {
  if (typeof window === "undefined") return companies;

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(companies));
  notifyCompaniesChanged();
  return companies;
}

export function createMealCompanyDraft() {
  return {
    id: `firma-${Date.now()}`,
    name: "",
    contactPerson: "",
    phone: "",
    email: "",
    city: "",
    address: "",
    postalCode: "",
    deliveryAddress: "",
    jib: "",
    pib: "",
    status: "Aktivan" as const,
    mealPrice: 0,
    activeEmployees: 0,
    outstandingBalance: 0,
    lastDelivery: "",
    deliveryTime: "",
    deliveryNotes: "",
    paymentTerms: "",
    paymentMethod: "",
    vatIncluded: false,
    cooperationStatus: "",
    orderMode: "",
    workingDays: [],
    totalDeliveredMeals: 0,
    totalRevenue: 0,
    averageDailyMeals: 0,
    firstDelivery: "",
    overdueInvoices: 0,
    lastPayment: "",
    notes: "",
  } satisfies MealCompany;
}

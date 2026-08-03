import type { CompanySettings } from "@/types/company";

const STORAGE_KEY = "gataric-os-company-settings";
const CHANGE_EVENT = "gataric-os-company-settings-change";

export const defaultCompanySettings: CompanySettings = {
  companyName: "Gatarić Ketering",
  address: "",
  city: "Banja Luka",
  postalCode: "78000",
  jib: "",
  vatNumber: "",
  bankAccount: "",
  bankName: "",
  phone: "",
  email: "",
  website: "",
  instagram: "",
  logoUrl: "/brand/gataric-ketering-logo.png",
};

export function getCompanySettings(): CompanySettings {
  if (typeof window === "undefined") return defaultCompanySettings;
  try {
    const stored = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "{}",
    ) as Partial<CompanySettings>;
    return { ...defaultCompanySettings, ...stored };
  } catch {
    return defaultCompanySettings;
  }
}

export function saveCompanySettings(settings: CompanySettings) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeCompanySettings(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

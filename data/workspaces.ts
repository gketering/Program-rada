import {
  BookOpen, Building2, ChefHat, ClipboardList, ContactRound,
  CreditCard, Factory, FileInput, PackageSearch,
  Settings, Users,
} from "lucide-react";
import type { WorkspaceModule } from "@/components/workspace/WorkspaceModulePage";

export const mealModules = {
  companies: {
    title: "Firme",
    description: "Klijenti poslovne ishrane, lokacije isporuke, kontakti i ugovoreni obimi.",
    unit: "Obroci",
    icon: Building2,
    tone: "bg-blue-100 text-blue-700",
    capabilities: ["Profili firmi", "Lokacije i kontakti", "Ugovoreni kapaciteti", "Istorija saradnje"],
  },
  orders: {
    title: "Dnevne narudžbe",
    description: "Dnevni broj obroka po firmi, lokaciji, smeni i terminu isporuke.",
    unit: "Obroci",
    icon: ClipboardList,
    tone: "bg-violet-100 text-violet-700",
    capabilities: ["Narudžbe po firmi", "Izmene količina", "Rokovi potvrde", "Pregled odstupanja"],
  },
  menus: {
    title: "Jelovnici",
    description: "Planiranje dnevnih i nedeljnih jelovnika za poslovnu ishranu.",
    unit: "Obroci",
    icon: ChefHat,
    tone: "bg-orange-100 text-orange-700",
    capabilities: ["Nedeljni jelovnik", "Varijante obroka", "Alergeni", "Veza sa recepturama"],
  },
  invoicing: {
    title: "Fakturisanje",
    description: "Priprema obračunskih perioda i faktura prema isporučenim obrocima.",
    unit: "Obroci",
    icon: CreditCard,
    tone: "bg-amber-100 text-amber-700",
    capabilities: ["Obračunski periodi", "Pregled količina", "Priprema faktura", "Status dokumenta"],
  },
} satisfies Record<string, WorkspaceModule>;

export const sharedModules = {
  recipes: {
    title: "Recepture",
    description: "Centralne recepture i normativi koje koriste Catering i Obroci.",
    unit: "Zajednički modul",
    icon: BookOpen,
    tone: "bg-violet-100 text-violet-700",
    capabilities: ["Normativi", "Koraci pripreme", "Alergeni", "Primena u obe jedinice"],
    relatedLinks: [{ label: "Postojeća biblioteka jela", href: "/menus" }],
  },
  ingredients: {
    title: "Namirnice",
    description: "Jedinstveni katalog namirnica, jedinica mere i uslova skladištenja.",
    unit: "Zajednički modul",
    icon: PackageSearch,
    tone: "bg-green-100 text-green-700",
    capabilities: ["Katalog namirnica", "Jedinice mere", "Skladištenje", "Veza sa recepturama"],
    relatedLinks: [{ label: "Postojeća nabavka", href: "/procurement" }],
  },
  incomingDocuments: {
    title: "Ulazni dokumenti",
    description: "Prijemnice, ulazne fakture i prateća dokumentacija nabavke.",
    unit: "Zajednički modul",
    icon: FileInput,
    tone: "bg-blue-100 text-blue-700",
    capabilities: ["Prijemnice", "Ulazne fakture", "Kontrola dokumenta", "Veza sa dobavljačem"],
  },
  suppliers: {
    title: "Dobavljači",
    description: "Centralni imenik dobavljača, kontakata, rokova i uslova isporuke.",
    unit: "Zajednički modul",
    icon: ContactRound,
    tone: "bg-orange-100 text-orange-700",
    capabilities: ["Profili dobavljača", "Kontakti", "Uslovi isporuke", "Istorija nabavke"],
  },
  employees: {
    title: "Zaposleni",
    description: "Zajednički pregled zaposlenih, uloga, raspoloživosti i angažovanja.",
    unit: "Zajednički modul",
    icon: Users,
    tone: "bg-cyan-100 text-cyan-700",
    capabilities: ["Profili zaposlenih", "Uloge", "Raspoloživost", "Angažovanja"],
  },
  settings: {
    title: "Podešavanja",
    description: "Organizaciona, sistemska i korisnička podešavanja cele aplikacije.",
    unit: "Zajednički modul",
    icon: Settings,
    tone: "bg-slate-100 text-slate-700",
    capabilities: ["Poslovne jedinice", "Korisničke uloge", "Sistemske vrednosti", "Pravila dokumenata"],
  },
} satisfies Record<string, WorkspaceModule>;

export const mealDashboardLinks = [
  { label: "Dnevne narudžbe", href: "/meals/orders", icon: ClipboardList, detail: "1.240 obroka danas" },
  { label: "Proizvodnja", href: "/meals/production", icon: Factory, detail: "8 proizvodnih grupa" },
  { label: "Firme", href: "/meals/companies", icon: Building2, detail: "26 aktivnih firmi" },
  { label: "Jelovnici", href: "/meals/menus", icon: ChefHat, detail: "Plan za narednih 7 dana" },
  { label: "Fakturisanje", href: "/meals/invoicing", icon: CreditCard, detail: "Period jul 2026" },
];

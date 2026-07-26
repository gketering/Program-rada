import type { CateringMenu } from "@/types/menu";

export const cateringMenus: CateringMenu[] = [
  {
    id: "premium-svadbeni-meni",
    name: "Premijum svadbeni meni",
    type: "Served",
    pricePerPerson: 48,
    minimumGuests: 80,
    defaultGuests: 150,
    status: "Active",
    recipes: [
      { recipeId: "bruschetta-trio", servingsPerGuest: 1 },
      { recipeId: "teleci-medaljoni", servingsPerGuest: 1 },
      { recipeId: "gratinirani-krompir", servingsPerGuest: 1 },
      { recipeId: "panna-cotta", servingsPerGuest: 1 },
    ],
    usage: [
      { id: "usage-1", name: "Svadba — Kovačević", kind: "CateringEvent", dateOrPeriod: "14.08.2026" },
      { id: "usage-2", name: "Svadba — Marko i Ana", kind: "CateringEvent", dateOrPeriod: "05.09.2026" },
    ],
    versions: [
      { id: "version-3", version: 3, date: "22.07.2026", author: "Aleksa Gatarić", note: "Dodata panna cotta i ažurirana cena." },
      { id: "version-2", version: 2, date: "15.07.2026", author: "Aleksa Gatarić", note: "Zamenjeno glavno jelo." },
      { id: "version-1", version: 1, date: "02.07.2026", author: "Milica Jović", note: "Početna verzija menija." },
    ],
  },
  {
    id: "korporativni-bife",
    name: "Korporativni bife",
    type: "Buffet",
    pricePerPerson: 32,
    minimumGuests: 40,
    defaultGuests: 100,
    status: "Active",
    recipes: [
      { recipeId: "bruschetta-trio", servingsPerGuest: 1.5 },
      { recipeId: "rizoto-vrganji", servingsPerGuest: 1 },
      { recipeId: "gratinirani-krompir", servingsPerGuest: 0.8 },
      { recipeId: "panna-cotta", servingsPerGuest: 1 },
    ],
    usage: [
      { id: "usage-3", name: "Godišnja konferencija", kind: "CateringEvent", dateOrPeriod: "18.08.2026" },
      { id: "usage-4", name: "Adria Partners", kind: "MealContract", dateOrPeriod: "Avgust–decembar 2026" },
    ],
    versions: [
      { id: "version-2", version: 2, date: "18.07.2026", author: "Aleksa Gatarić", note: "Uvedena vegetarijanska opcija." },
      { id: "version-1", version: 1, date: "01.07.2026", author: "Milica Jović", note: "Početna verzija menija." },
    ],
  },
  {
    id: "koktel-zalogaji",
    name: "Koktel zalogaji",
    type: "Cocktail",
    pricePerPerson: 26,
    minimumGuests: 30,
    defaultGuests: 60,
    status: "Draft",
    recipes: [
      { recipeId: "bruschetta-trio", servingsPerGuest: 2 },
      { recipeId: "mini-burger", servingsPerGuest: 1.5 },
      { recipeId: "panna-cotta", servingsPerGuest: 1 },
    ],
    usage: [{ id: "usage-5", name: "Studio M prijem", kind: "CateringEvent", dateOrPeriod: "19.09.2026" }],
    versions: [{ id: "version-1", version: 1, date: "24.07.2026", author: "Aleksa Gatarić", note: "Radna verzija za koktel događaje." }],
  },
  {
    id: "deciji-meni",
    name: "Dečiji meni",
    type: "Children",
    pricePerPerson: 18,
    minimumGuests: 20,
    defaultGuests: 40,
    status: "Active",
    recipes: [
      { recipeId: "mini-burger", servingsPerGuest: 1 },
      { recipeId: "gratinirani-krompir", servingsPerGuest: 0.7 },
      { recipeId: "panna-cotta", servingsPerGuest: 0.8 },
    ],
    usage: [],
    versions: [{ id: "version-1", version: 1, date: "12.07.2026", author: "Milica Jović", note: "Početna verzija menija." }],
  },
];

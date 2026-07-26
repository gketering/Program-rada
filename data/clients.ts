import type { CateringClient } from "@/types/client";

export const clients: CateringClient[] = [
  {
    id: "aleksandar-petrovic",
    name: "Aleksandar Petrović",
    company: "Petrović Group",
    phone: "+387 65 440 218",
    email: "aleksandar@petrovicgroup.ba",
    status: "Aktivan",
    vip: true,
    tags: ["Korporativni", "Premium meni", "Banja Luka"],
    revenue: 18450,
    notes: "Preferira direktnu komunikaciju telefonom. Za korporativne događaje traži finalnu ponudu najmanje 14 dana unaprijed.",
    events: [
      { id: "ap-1", name: "Godišnja konferencija", date: "2026-09-18", location: "Hotel Bosna", guestCount: 180, value: 7200, status: "Potvrđeno" },
      { id: "ap-2", name: "Novogodišnji prijem", date: "2025-12-19", location: "Banski dvor", guestCount: 220, value: 8500, status: "Završeno" },
      { id: "ap-3", name: "Team building", date: "2025-06-07", location: "Krupa na Vrbasu", guestCount: 75, value: 2750, status: "Završeno" },
    ],
    timeline: [
      { id: "ap-t1", title: "Avans primljen", description: "Evidentirana uplata od 2.000 KM za godišnju konferenciju.", date: "12.08.2026", tone: "green" },
      { id: "ap-t2", title: "Ponuda prihvaćena", description: "Klijent potvrdio premijum bife meni.", date: "08.08.2026", tone: "violet" },
      { id: "ap-t3", title: "Ponuda poslata", description: "Poslata ponuda br. 2026-084.", date: "04.08.2026", tone: "blue" },
      { id: "ap-t4", title: "Upit primljen", description: "Novi upit za 180 osoba.", date: "01.08.2026", tone: "orange" },
    ],
  },
  {
    id: "sara-petak",
    name: "Sara Petak",
    company: "",
    phone: "+387 66 315 902",
    email: "sara.petak@gmail.com",
    status: "Lead",
    vip: false,
    tags: ["Privatni događaj", "Zalogaji"],
    revenue: 0,
    notes: "Čeka konačnu cenu za meni sa zalogajima.",
    events: [
      { id: "sp-1", name: "Rođendan", date: "2026-08-22", location: "Lokacija nije potvrđena", guestCount: 20, value: 0, status: "Ponuda" },
    ],
    timeline: [
      { id: "sp-t1", title: "Ponuda u pripremi", description: "Definiše se cena menija sa zalogajima.", date: "23.07.2026", tone: "violet" },
      { id: "sp-t2", title: "Upit primljen", description: "Privatna proslava za 20 osoba.", date: "21.07.2026", tone: "orange" },
    ],
  },
  {
    id: "marija-jovanovic",
    name: "Marija Jovanović",
    company: "Studio M",
    phone: "+387 65 728 114",
    email: "marija@studiom.ba",
    status: "Aktivan",
    vip: true,
    tags: ["Svadbe", "Dekoracija", "Partner"],
    revenue: 12780,
    notes: "Dugogodišnji partner. Često organizuje događaje za svoje klijente.",
    events: [
      { id: "mj-1", name: "Svadba — Kovačević", date: "2026-10-03", location: "Vila Vrbas", guestCount: 140, value: 6300, status: "Avans" },
      { id: "mj-2", name: "Svadba — Simić", date: "2026-05-16", location: "Sala Stara Ada", guestCount: 125, value: 6480, status: "Završeno" },
    ],
    timeline: [
      { id: "mj-t1", title: "Avans primljen", description: "Uplaćeno 1.900 KM.", date: "18.07.2026", tone: "green" },
      { id: "mj-t2", title: "Ponuda poslata", description: "Ponuda za 140 gostiju.", date: "12.07.2026", tone: "blue" },
    ],
  },
  {
    id: "nikola-ilic",
    name: "Nikola Ilić",
    company: "NI Consulting",
    phone: "+387 65 208 774",
    email: "nikola@nic.ba",
    status: "Neaktivan",
    vip: false,
    tags: ["Korporativni"],
    revenue: 4200,
    notes: "Posljednji događaj realizovan 2025. godine.",
    events: [
      { id: "ni-1", name: "Poslovni ručak", date: "2025-11-14", location: "Hotel Courtyard", guestCount: 45, value: 4200, status: "Završeno" },
    ],
    timeline: [
      { id: "ni-t1", title: "Događaj završen", description: "Poslovni ručak uspješno realizovan.", date: "14.11.2025", tone: "green" },
    ],
  },
];

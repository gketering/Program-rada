export type ClientStatus = "Aktivan" | "Lead" | "Neaktivan";

export type ClientTimelineItem = {
  id: string;
  title: string;
  description: string;
  date: string;
  tone: "violet" | "blue" | "green" | "orange";
};

export type ClientEvent = {
  id: string;
  name: string;
  date: string;
  location: string;
  guestCount: number;
  value: number;
  status: "Ponuda" | "Čeka avans" | "Avans" | "Potvrđeno" | "Završeno" | "Otkazano";
};

export type CateringClient = {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  status: ClientStatus;
  vip: boolean;
  tags: string[];
  revenue: number;
  notes: string;
  events: ClientEvent[];
  timeline: ClientTimelineItem[];
};

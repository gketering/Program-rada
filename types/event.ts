export type EventStatus =
  | "Ponuda"
  | "Čeka avans"
  | "Avans"
  | "Potvrđeno"
  | "Završeno"
  | "Otkazano";

export interface Event {
  date: string;
  name: string;
  client: string;
  status: EventStatus;
  value: string;
}
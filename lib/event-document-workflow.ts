export type EventDocumentState = {
  offerId?: string;
  proforma?: {
    number: string;
    description: string;
    advanceAmount: number;
    issuedAt: string;
  };
  invoice?: {
    number: string;
    description: string;
    issuedAt: string;
  };
};

const STORAGE_KEY = "gataric-os-event-document-workflow";
const CHANGE_EVENT = "gataric-os-event-document-workflow-change";

function readAll() {
  if (typeof window === "undefined") return {} as Record<string, EventDocumentState>;
  try {
    return JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "{}",
    ) as Record<string, EventDocumentState>;
  } catch {
    return {};
  }
}

export function getEventDocumentState(eventId: string) {
  return readAll()[eventId] ?? {};
}

export function saveEventDocumentState(
  eventId: string,
  state: EventDocumentState,
) {
  const all = readAll();
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...all, [eventId]: state }),
  );
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeEventDocuments(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

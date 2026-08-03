export type DocumentNumberType = "offer" | "proforma" | "invoice";

const STORAGE_KEY = "gataric-os-document-numbers";
const prefixes: Record<DocumentNumberType, string> = {
  offer: "PON",
  proforma: "PR",
  invoice: "FAK",
};

function readNumbers() {
  if (typeof window === "undefined") return [] as string[];
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

export function previewDocumentNumber(
  type: DocumentNumberType,
  date = new Date(),
) {
  const year = date.getFullYear();
  const prefix = `${prefixes[type]}-${year}-`;
  const lastSequence = readNumbers()
    .filter((number) => number.startsWith(prefix))
    .reduce((highest, number) => {
      const sequence = Number(number.slice(prefix.length));
      return Number.isFinite(sequence) ? Math.max(highest, sequence) : highest;
    }, 0);
  return `${prefix}${String(lastSequence + 1).padStart(4, "0")}`;
}

export function reserveDocumentNumber(
  type: DocumentNumberType,
  date = new Date(),
) {
  const number = previewDocumentNumber(type, date);
  const numbers = readNumbers();
  if (!numbers.includes(number)) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...numbers, number]));
  }
  return number;
}

/**
 * Deterministic Bosnian/Serbian Latin currency formatting.
 * It intentionally does not depend on the host Intl implementation.
 */
export function formatCurrency(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0;
  const negative = safeValue < 0 ? "−" : "";
  const absolute = Math.abs(safeValue);
  const rounded = Math.round((absolute + Number.EPSILON) * 100) / 100;
  const [whole, decimal] = rounded.toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const decimalPart = decimal === "00" ? "" : `,${decimal}`;
  return `${negative}${grouped}${decimalPart} KM`;
}

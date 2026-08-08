export const BASE_UNITS = ["g", "kg", "ml", "l", "pcs"] as const;

export type BaseUnit = (typeof BASE_UNITS)[number];

type UnitFamily = "weight" | "volume" | "count";

type QuantityInput = {
  value: number;
  unit: string;
};

type PricingInput = {
  baseUnit: string;
  packageQuantity: number;
  packageUnit: string;
  packagePrice: number;
  netQuantity?: number | null;
  netUnit?: string | null;
};

export type CalculatedItemPricing = {
  baseUnit: BaseUnit;
  packageUnit: BaseUnit;
  packageQuantity: number;
  packagePrice: number;
  netQuantity: number | null;
  netUnit: BaseUnit | null;
  purchasePricePerBaseUnit: number;
  effectiveQuantityInBaseUnit: number;
};

function toCanonicalUnit(unit: string): BaseUnit | null {
  const normalized = unit.trim().toLowerCase();
  if (normalized === "kom") return "pcs";
  if (normalized === "g" || normalized === "kg" || normalized === "ml" || normalized === "l" || normalized === "pcs") {
    return normalized;
  }
  return null;
}

function getUnitFamily(unit: BaseUnit): UnitFamily {
  if (unit === "g" || unit === "kg") return "weight";
  if (unit === "ml" || unit === "l") return "volume";
  return "count";
}

function toReferenceValue(input: QuantityInput): number | null {
  const canonical = toCanonicalUnit(input.unit);
  if (!canonical) return null;

  const value = Number(input.value);
  if (!Number.isFinite(value) || value <= 0) return null;

  if (canonical === "kg") return value * 1000;
  if (canonical === "l") return value * 1000;
  return value;
}

export function convertQuantity(value: number, fromUnit: string, toUnit: string): number | null {
  const fromCanonical = toCanonicalUnit(fromUnit);
  const toCanonical = toCanonicalUnit(toUnit);
  if (!fromCanonical || !toCanonical) return null;

  if (getUnitFamily(fromCanonical) !== getUnitFamily(toCanonical)) {
    return null;
  }

  const reference = toReferenceValue({ value, unit: fromCanonical });
  if (!reference) return null;

  if (toCanonical === "kg") return reference / 1000;
  if (toCanonical === "l") return reference / 1000;
  return reference;
}

export function calculateItemPricing(input: PricingInput): CalculatedItemPricing | null {
  const baseUnit = toCanonicalUnit(input.baseUnit);
  const packageUnit = toCanonicalUnit(input.packageUnit);
  if (!baseUnit || !packageUnit) return null;

  const packagePrice = Number(input.packagePrice);
  const packageQuantity = Number(input.packageQuantity);

  if (!Number.isFinite(packagePrice) || packagePrice < 0) return null;
  if (!Number.isFinite(packageQuantity) || packageQuantity <= 0) return null;

  const hasNet = Number.isFinite(Number(input.netQuantity)) && Number(input.netQuantity) > 0;

  let effectiveQuantityInBaseUnit: number | null;
  let netQuantity: number | null = null;
  let netUnit: BaseUnit | null = null;

  if (hasNet) {
    if (!input.netUnit) return null;
    const convertedNet = convertQuantity(Number(input.netQuantity), input.netUnit, baseUnit);
    const canonicalNetUnit = toCanonicalUnit(input.netUnit);
    if (!convertedNet || !canonicalNetUnit) return null;

    effectiveQuantityInBaseUnit = convertedNet;
    netQuantity = Number(input.netQuantity);
    netUnit = canonicalNetUnit;
  } else {
    effectiveQuantityInBaseUnit = convertQuantity(packageQuantity, packageUnit, baseUnit);
  }

  if (!effectiveQuantityInBaseUnit || effectiveQuantityInBaseUnit <= 0) {
    return null;
  }

  const purchasePricePerBaseUnit = Number((packagePrice / effectiveQuantityInBaseUnit).toFixed(6));

  return {
    baseUnit,
    packageUnit,
    packageQuantity,
    packagePrice,
    netQuantity,
    netUnit,
    purchasePricePerBaseUnit,
    effectiveQuantityInBaseUnit,
  };
}

export function formatUnitLabel(unit: string): string {
  const canonical = toCanonicalUnit(unit);
  if (!canonical) return unit;
  return canonical === "pcs" ? "kom" : canonical;
}

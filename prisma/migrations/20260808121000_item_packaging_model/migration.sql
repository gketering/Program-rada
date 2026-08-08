-- Add package-based purchasing fields for Item while preserving existing data.
ALTER TABLE "Item"
  ADD COLUMN "packageQuantity" DECIMAL(14,3),
  ADD COLUMN "packageUnit" TEXT,
  ADD COLUMN "packagePrice" DECIMAL(14,2),
  ADD COLUMN "netQuantity" DECIMAL(14,3),
  ADD COLUMN "netUnit" TEXT;

-- Backfill existing rows so current behavior stays unchanged:
-- existing purchasePrice is treated as unit price, so package defaults to 1 base unit.
UPDATE "Item"
SET
  "packageQuantity" = 1,
  "packageUnit" = "unit",
  "packagePrice" = "purchasePrice";

ALTER TABLE "Item"
  ALTER COLUMN "packageQuantity" SET NOT NULL,
  ALTER COLUMN "packageQuantity" SET DEFAULT 1,
  ALTER COLUMN "packageUnit" SET NOT NULL,
  ALTER COLUMN "packagePrice" SET NOT NULL,
  ALTER COLUMN "packagePrice" SET DEFAULT 0;

-- Increase precision for computed unit prices used across costing flows.
ALTER TABLE "Item"
  ALTER COLUMN "purchasePrice" TYPE DECIMAL(14,6) USING "purchasePrice"::DECIMAL(14,6);

ALTER TABLE "RecipeIngredient"
  ALTER COLUMN "purchasePrice" TYPE DECIMAL(14,6) USING "purchasePrice"::DECIMAL(14,6);

ALTER TABLE "ProcurementItem"
  ALTER COLUMN "unitPrice" TYPE DECIMAL(14,6) USING "unitPrice"::DECIMAL(14,6);

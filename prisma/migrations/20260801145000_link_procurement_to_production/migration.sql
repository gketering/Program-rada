ALTER TABLE "Procurement"
ADD COLUMN "productionPlanId" UUID;

CREATE INDEX "Procurement_productionPlanId_idx" ON "Procurement"("productionPlanId");

ALTER TABLE "Procurement"
ADD CONSTRAINT "Procurement_productionPlanId_fkey"
FOREIGN KEY ("productionPlanId") REFERENCES "ProductionPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;
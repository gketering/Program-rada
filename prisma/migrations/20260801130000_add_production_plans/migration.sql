CREATE TABLE "ProductionPlan" (
    "id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "eventId" UUID NOT NULL,

    CONSTRAINT "ProductionPlan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ProductionPlanLine" (
    "id" UUID NOT NULL,
    "requiredQuantity" DECIMAL(14,3) NOT NULL DEFAULT 0,
    "unit" TEXT NOT NULL,
    "foodCost" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "productionPlanId" UUID NOT NULL,
    "recipeId" UUID NOT NULL,

    CONSTRAINT "ProductionPlanLine_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ProductionPlanLineMenu" (
    "id" UUID NOT NULL,
    "menuCode" TEXT NOT NULL,
    "menuName" TEXT NOT NULL,
    "menuType" TEXT,
    "guestCount" INTEGER NOT NULL DEFAULT 0,
    "requiredQuantity" DECIMAL(14,3) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "productionPlanLineId" UUID NOT NULL,
    "menuId" UUID,

    CONSTRAINT "ProductionPlanLineMenu_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProductionPlan_number_key" ON "ProductionPlan"("number");
CREATE UNIQUE INDEX "ProductionPlan_eventId_key" ON "ProductionPlan"("eventId");
CREATE INDEX "ProductionPlan_status_idx" ON "ProductionPlan"("status");
CREATE INDEX "ProductionPlan_createdAt_idx" ON "ProductionPlan"("createdAt");

CREATE UNIQUE INDEX "ProductionPlanLine_productionPlanId_recipeId_key" ON "ProductionPlanLine"("productionPlanId", "recipeId");
CREATE INDEX "ProductionPlanLine_recipeId_idx" ON "ProductionPlanLine"("recipeId");

CREATE INDEX "ProductionPlanLineMenu_productionPlanLineId_idx" ON "ProductionPlanLineMenu"("productionPlanLineId");
CREATE INDEX "ProductionPlanLineMenu_menuId_idx" ON "ProductionPlanLineMenu"("menuId");

ALTER TABLE "ProductionPlan"
ADD CONSTRAINT "ProductionPlan_eventId_fkey"
FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ProductionPlanLine"
ADD CONSTRAINT "ProductionPlanLine_productionPlanId_fkey"
FOREIGN KEY ("productionPlanId") REFERENCES "ProductionPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProductionPlanLine"
ADD CONSTRAINT "ProductionPlanLine_recipeId_fkey"
FOREIGN KEY ("recipeId") REFERENCES "Recipe"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "ProductionPlanLineMenu"
ADD CONSTRAINT "ProductionPlanLineMenu_productionPlanLineId_fkey"
FOREIGN KEY ("productionPlanLineId") REFERENCES "ProductionPlanLine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProductionPlanLineMenu"
ADD CONSTRAINT "ProductionPlanLineMenu_menuId_fkey"
FOREIGN KEY ("menuId") REFERENCES "Menu"("id") ON DELETE SET NULL ON UPDATE CASCADE;
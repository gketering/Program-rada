CREATE TABLE "EventMenu" (
    "id" UUID NOT NULL,
    "guestCount" INTEGER NOT NULL DEFAULT 0,
    "menuCode" TEXT NOT NULL,
    "menuName" TEXT NOT NULL,
    "menuType" TEXT,
    "pricePerGuest" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "foodCostPerGuest" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "totalSellingValue" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "totalFoodCost" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "expectedGrossProfit" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "eventId" UUID NOT NULL,
    "menuId" UUID,

    CONSTRAINT "EventMenu_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "EventMenu_eventId_idx" ON "EventMenu"("eventId");
CREATE INDEX "EventMenu_menuId_idx" ON "EventMenu"("menuId");

ALTER TABLE "EventMenu"
ADD CONSTRAINT "EventMenu_eventId_fkey"
FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "EventMenu"
ADD CONSTRAINT "EventMenu_menuId_fkey"
FOREIGN KEY ("menuId") REFERENCES "Menu"("id") ON DELETE SET NULL ON UPDATE CASCADE;
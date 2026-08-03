import { prisma } from "./lib/db/prisma";

async function main() {
  console.log(JSON.stringify({
    hasProductionPlan: Boolean((prisma as unknown as Record<string, unknown>).productionPlan),
    hasProductionPlanLine: Boolean((prisma as unknown as Record<string, unknown>).productionPlanLine),
    hasProductionPlanLineMenu: Boolean((prisma as unknown as Record<string, unknown>).productionPlanLineMenu),
  }));

  await prisma.$disconnect();
}

void main();

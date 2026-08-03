import { prisma } from "@/lib/db/prisma";

const defaultIngredientGroups = [
  { name: "Meso", sortOrder: 1 },
  { name: "Suhomesnati proizvodi", sortOrder: 2 },
  { name: "Riba", sortOrder: 3 },
  { name: "Mliječni proizvodi", sortOrder: 4 },
  { name: "Povrće", sortOrder: 5 },
  { name: "Voće", sortOrder: 6 },
  { name: "Pekarski proizvodi", sortOrder: 7 },
  { name: "Brašno i žitarice", sortOrder: 8 },
  { name: "Tjestenina", sortOrder: 9 },
  { name: "Riža", sortOrder: 10 },
  { name: "Začini", sortOrder: 11 },
  { name: "Ulja i masti", sortOrder: 12 },
  { name: "Konzervirani proizvodi", sortOrder: 13 },
  { name: "Piće", sortOrder: 14 },
  { name: "Ambalaža", sortOrder: 15 },
  { name: "Potrošni materijal", sortOrder: 16 },
  { name: "Hemija", sortOrder: 17 },
  { name: "Zamrznuti proizvodi", sortOrder: 18 },
  { name: "Ostalo", sortOrder: 19 },
];

export async function ensureIngredientGroups() {
  const existingGroups = await prisma.itemGroup.findMany({ select: { id: true } });
  if (existingGroups.length > 0) {
    return prisma.itemGroup.findMany({ orderBy: { sortOrder: "asc" } });
  }

  await prisma.itemGroup.createMany({
    data: defaultIngredientGroups.map((group) => ({
      name: group.name,
      sortOrder: group.sortOrder,
      isEditable: true,
    })),
    skipDuplicates: true,
  });

  return prisma.itemGroup.findMany({ orderBy: { sortOrder: "asc" } });
}

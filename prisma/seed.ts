import {
  EmployeeEmploymentType,
  PrismaClient,
  RecordStatus,
} from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const itemGroups = [
    "Meso",
    "Suhomesnati proizvodi",
    "Riba",
    "Mlijecni proizvodi",
    "Povrce",
    "Voce",
    "Pekarski proizvodi",
    "Brasno i zitarice",
    "Tjestenina",
    "Riza",
    "Zacini",
    "Ulja i masti",
    "Konzervirani proizvodi",
    "Pice",
    "Ambalaza",
    "Potrosni materijal",
    "Hemija",
    "Zamrznuti proizvodi",
    "Ostalo",
  ];

  for (const [index, name] of itemGroups.entries()) {
    await prisma.itemGroup.upsert({
      where: { name },
      update: { sortOrder: index + 1 },
      create: { name, sortOrder: index + 1, isEditable: false },
    });
  }

  const employeePositions = [
    "Kuvar",
    "Pomocni kuvar",
    "Konobar",
    "Vozac",
    "Magacioner",
    "Administrator",
    "Menadzer",
    "Ostalo",
  ];

  for (const [index, name] of employeePositions.entries()) {
    await prisma.employeePosition.upsert({
      where: { name },
      update: { sortOrder: index + 1 },
      create: { name, sortOrder: index + 1, isEditable: false },
    });
  }

  const defaultPosition = await prisma.employeePosition.findFirst({ where: { name: "Administrator" } });

  if (defaultPosition) {
    await prisma.employee.upsert({
      where: { code: "ZAP-0001" },
      update: {},
      create: {
        code: "ZAP-0001",
        firstName: "Admin",
        lastName: "Korisnik",
        positionId: defaultPosition.id,
        employmentType: EmployeeEmploymentType.FULL_TIME,
        status: RecordStatus.ACTIVE,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

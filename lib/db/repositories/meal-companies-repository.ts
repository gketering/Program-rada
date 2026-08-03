import type { Prisma, RecordStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import type { MealCompany, MealCompanyStatus } from "@/types/meals";

type MealCompanyMetadata = {
  uiStatus?: MealCompanyStatus;
  firstDelivery?: string;
  lastPayment?: string;
};

function parseMetadata(value: Prisma.JsonValue | null): MealCompanyMetadata {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as MealCompanyMetadata;
}

function toNumber(value: Prisma.Decimal | number | null | undefined) {
  return Number(value ?? 0);
}

function mapStatus(status: RecordStatus, metadata: MealCompanyMetadata): MealCompanyStatus {
  if (metadata.uiStatus === "Na čekanju") return "Na čekanju";
  return status === "INACTIVE" ? "Neaktivan" : "Aktivan";
}

function toWorkingDays(value: Prisma.JsonValue | null): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

type MealCompanyRecord = Prisma.MealCompanyGetPayload<{
  include: {
    _count: {
      select: {
        invoices: true;
      };
    };
  };
}>;

function toMealCompany(company: MealCompanyRecord): MealCompany {
  const metadata = parseMetadata(company.metadata);

  return {
    id: company.id,
    name: company.name,
    contactPerson: company.contactPerson ?? "",
    phone: company.phone ?? "",
    email: company.email ?? "",
    city: company.city ?? "",
    address: company.address ?? "",
    postalCode: company.postalCode ?? "",
    deliveryAddress: company.deliveryAddress ?? "",
    jib: company.jib ?? "",
    pib: company.pib ?? "",
    status: mapStatus(company.status, metadata),
    mealPrice: toNumber(company.mealPrice),
    activeEmployees: company.activeEmployees,
    outstandingBalance: toNumber(company.outstandingBalance),
    lastDelivery: "",
    deliveryTime: company.deliveryTime ?? "",
    deliveryNotes: company.deliveryNotes ?? "",
    paymentTerms: company.paymentTerms ?? "",
    paymentMethod: company.paymentMethod ?? "",
    vatIncluded: company.vatIncluded,
    cooperationStatus: company.cooperationStatus ?? "",
    orderMode: company.orderMode ?? "",
    workingDays: toWorkingDays(company.workingDays),
    totalDeliveredMeals: company.totalDeliveredMeals,
    totalRevenue: toNumber(company.totalRevenue),
    averageDailyMeals: company.averageDailyMeals,
    firstDelivery: metadata.firstDelivery ?? "",
    overdueInvoices: company.overdueInvoices,
    lastPayment: metadata.lastPayment ?? "",
    notes: company.notes ?? "",
  };
}

async function createCode() {
  const count = await prisma.mealCompany.count();
  return `MCO-${String(count + 1).padStart(4, "0")}`;
}

export const mealCompaniesRepository = {
  async list() {
    const companies = await prisma.mealCompany.findMany({
      include: {
        _count: {
          select: {
            invoices: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return companies.map(toMealCompany);
  },

  async getById(id: string) {
    const company = await prisma.mealCompany.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            invoices: true,
          },
        },
      },
    });

    if (!company) return null;
    return toMealCompany(company);
  },

  async create(input: {
    name: string;
    contactPerson?: string;
    phone?: string;
    email?: string;
    city?: string;
    address?: string;
    postalCode?: string;
    deliveryAddress?: string;
    jib?: string;
    pib?: string;
    status: MealCompanyStatus;
    mealPrice?: number;
    activeEmployees?: number;
    outstandingBalance?: number;
    deliveryTime?: string;
    deliveryNotes?: string;
    paymentTerms?: string;
    paymentMethod?: string;
    vatIncluded?: boolean;
    cooperationStatus?: string;
    orderMode?: string;
    workingDays?: string[];
    totalDeliveredMeals?: number;
    totalRevenue?: number;
    averageDailyMeals?: number;
    overdueInvoices?: number;
    notes?: string;
    firstDelivery?: string;
    lastPayment?: string;
  }) {
    const metadata: Prisma.JsonObject = {
      uiStatus: input.status,
      firstDelivery: input.firstDelivery ?? "",
      lastPayment: input.lastPayment ?? "",
    };

    const created = await prisma.mealCompany.create({
      data: {
        code: await createCode(),
        name: input.name,
        contactPerson: input.contactPerson,
        phone: input.phone,
        email: input.email,
        city: input.city,
        address: input.address,
        postalCode: input.postalCode,
        deliveryAddress: input.deliveryAddress,
        jib: input.jib,
        pib: input.pib,
        status: input.status === "Neaktivan" ? "INACTIVE" : "ACTIVE",
        mealPrice: input.mealPrice,
        activeEmployees: input.activeEmployees ?? 0,
        outstandingBalance: input.outstandingBalance,
        deliveryTime: input.deliveryTime,
        deliveryNotes: input.deliveryNotes,
        paymentTerms: input.paymentTerms,
        paymentMethod: input.paymentMethod,
        vatIncluded: Boolean(input.vatIncluded),
        cooperationStatus: input.cooperationStatus,
        orderMode: input.orderMode,
        workingDays: input.workingDays ?? [],
        totalDeliveredMeals: input.totalDeliveredMeals ?? 0,
        totalRevenue: input.totalRevenue,
        averageDailyMeals: input.averageDailyMeals ?? 0,
        overdueInvoices: input.overdueInvoices ?? 0,
        notes: input.notes,
        metadata,
      },
      include: {
        _count: {
          select: {
            invoices: true,
          },
        },
      },
    });

    return toMealCompany(created);
  },

  async remove(id: string) {
    const invoiceCount = await prisma.invoice.count({
      where: { mealCompanyId: id },
    });

    if (invoiceCount > 0) {
      throw new Error(`MEAL_COMPANY_REFERENCED:${invoiceCount}`);
    }

    return prisma.mealCompany.delete({ where: { id } });
  },
};

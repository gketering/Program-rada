import type { InvoiceStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import type { MealInvoice, MealInvoiceStatus } from "@/types/meals";

type InvoiceMetadata = {
  billingPeriod?: string;
  month?: number;
  year?: number;
  totalMeals?: number;
  unitPrice?: number;
  items?: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
};

export type PaymentCompanyInfo = {
  companyName: string;
  address: string;
  city: string;
  postalCode: string;
  jib: string;
  contactPerson: string;
  phone: string;
  email: string;
};

export type PaymentTrackingSnapshot = {
  invoices: MealInvoice[];
  summary: {
    totalToCollect: number;
    paidAmount: number;
    unpaidCount: number;
    paidCount: number;
  };
  companyInfoById: Record<string, PaymentCompanyInfo>;
};

const monthLabels = [
  "Januar",
  "Februar",
  "Mart",
  "April",
  "Maj",
  "Juni",
  "Juli",
  "Avgust",
  "Septembar",
  "Oktobar",
  "Novembar",
  "Decembar",
] as const;

function toNumber(value: Prisma.Decimal | number | null | undefined) {
  return Number(value ?? 0);
}

function parseMetadata(value: Prisma.JsonValue | null): InvoiceMetadata {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as InvoiceMetadata;
}

function toUiStatus(status: InvoiceStatus): MealInvoiceStatus {
  return status === "PAID" ? "Plaćena" : "Neplaćena";
}

function toIssueDateLabel(date: Date) {
  return new Intl.DateTimeFormat("sr-Latn-RS", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function buildBillingPeriod(month: number, year: number) {
  const monthLabel = monthLabels[Math.max(0, Math.min(11, month - 1))] ?? "Januar";
  return `${monthLabel} ${year}`;
}

export const paymentTrackingRepository = {
  async getSnapshot(): Promise<PaymentTrackingSnapshot> {
    const records = await prisma.invoice.findMany({
      where: {
        mealCompanyId: {
          not: null,
        },
      },
      include: {
        mealCompany: true,
      },
      orderBy: {
        issueDate: "desc",
      },
    });

    const invoices: MealInvoice[] = records.map((record) => {
      const metadata = parseMetadata(record.metadata);
      const date = new Date(record.issueDate);
      const month = Number.isFinite(metadata.month) && metadata.month ? metadata.month : date.getMonth() + 1;
      const year = Number.isFinite(metadata.year) && metadata.year ? metadata.year : date.getFullYear();
      const totalAmount = toNumber(record.total ?? record.subtotal);
      const items = Array.isArray(metadata.items)
        ? metadata.items
        : [
            {
              description: "OBROCI",
              quantity: Math.max(0, Number(metadata.totalMeals ?? 0)),
              unitPrice: Math.max(0, Number(metadata.unitPrice ?? 0)),
              total: totalAmount,
            },
          ];
      const totalMeals = Math.max(0, Number(metadata.totalMeals ?? items[0]?.quantity ?? 0));
      const unitPrice = Math.max(0, Number(metadata.unitPrice ?? items[0]?.unitPrice ?? 0));

      return {
        id: record.id,
        invoiceNumber: record.number,
        companyId: record.mealCompanyId ?? "",
        companyName: record.mealCompany?.name ?? "Nepoznata firma",
        billingPeriod: metadata.billingPeriod ?? buildBillingPeriod(month, year),
        month,
        year,
        issueDate: toIssueDateLabel(record.issueDate),
        dueDate: record.dueDate ? toIssueDateLabel(record.dueDate) : "",
        totalMeals,
        unitPrice,
        totalAmount,
        status: toUiStatus(record.status),
        createdAt: record.createdAt.toISOString(),
        paidAt: record.paidAt?.toISOString(),
        paymentMethod: record.paymentMethod ?? undefined,
        paymentNote: record.paymentNote ?? undefined,
        paymentAmount: record.status === "PAID" ? totalAmount : undefined,
        items,
      };
    });

    const summary = invoices.reduce(
      (acc, invoice) => {
        acc.totalToCollect += invoice.totalAmount;
        if (invoice.status === "Plaćena") {
          acc.paidAmount += invoice.totalAmount;
          acc.paidCount += 1;
        } else {
          acc.unpaidCount += 1;
        }
        return acc;
      },
      {
        totalToCollect: 0,
        paidAmount: 0,
        unpaidCount: 0,
        paidCount: 0,
      },
    );

    const companyInfoById = Object.fromEntries(
      records
        .filter((record) => record.mealCompanyId && record.mealCompany)
        .map((record) => [
          record.mealCompanyId as string,
          {
            companyName: record.mealCompany?.name ?? "",
            address: record.mealCompany?.address ?? "",
            city: record.mealCompany?.city ?? "",
            postalCode: record.mealCompany?.postalCode ?? "",
            jib: record.mealCompany?.jib ?? "",
            contactPerson: record.mealCompany?.contactPerson ?? "",
            phone: record.mealCompany?.phone ?? "",
            email: record.mealCompany?.email ?? "",
          } satisfies PaymentCompanyInfo,
        ]),
    );

    return {
      invoices,
      summary,
      companyInfoById,
    };
  },
};

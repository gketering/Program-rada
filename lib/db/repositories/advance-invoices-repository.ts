import type { InvoiceStatus as PrismaInvoiceStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export type AdvanceInvoiceStatus = "Nacrt" | "Poslano" | "Plaćeno" | "Otkazano";

export type AdvanceInvoiceItem = {
  id: string;
  name: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
};

type AdvanceInvoiceMetadata = {
  documentType?: "ADVANCE_INVOICE";
  uiStatus?: AdvanceInvoiceStatus;
  clientId?: string;
  offerNumber?: string;
  notes?: string;
  items?: AdvanceInvoiceItem[];
  summary?: {
    totalAmount: number;
    advanceAmount: number;
    remainingAmount: number;
  };
};

export type AdvanceInvoiceRecord = {
  id: string;
  number: string;
  date: string;
  dueDate: string;
  clientId: string;
  clientName: string;
  eventId: string;
  eventName: string;
  offerId: string;
  offerNumber: string;
  totalAmount: number;
  advanceAmount: number;
  remainingAmount: number;
  notes: string;
  status: AdvanceInvoiceStatus;
  items: AdvanceInvoiceItem[];
  createdAt: string;
  updatedAt: string;
};

export type AdvanceInvoiceOfferOption = {
  offerId: string;
  offerNumber: string;
  clientId: string;
  clientName: string;
  eventId: string;
  eventName: string;
  totalAmount: number;
  items: AdvanceInvoiceItem[];
};

export type AdvanceInvoicesListInput = {
  search?: string;
  status?: "Svi" | AdvanceInvoiceStatus;
  page?: number;
  pageSize?: number;
};

export type AdvanceInvoicesListResult = {
  invoices: AdvanceInvoiceRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type CreateAdvanceInvoiceInput = {
  offerId: string;
  issueDate: string;
  dueDate: string;
  advanceAmount: number;
  notes: string;
};

function parseMetadata(value: Prisma.JsonValue | null): AdvanceInvoiceMetadata {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as AdvanceInvoiceMetadata;
}

function toIsoDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

function normalizeItems(items: AdvanceInvoiceItem[]) {
  return items.map((item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unitPrice) || 0;

    return {
      ...item,
      quantity,
      unitPrice,
      total: Number((quantity * unitPrice).toFixed(2)),
    };
  });
}

function toDbStatus(status: AdvanceInvoiceStatus): PrismaInvoiceStatus {
  if (status === "Plaćeno") return "PAID";
  if (status === "Otkazano") return "CANCELED";
  return "UNPAID";
}

function toUiStatus(status: PrismaInvoiceStatus, metadata: AdvanceInvoiceMetadata): AdvanceInvoiceStatus {
  if (status === "PAID") return "Plaćeno";
  if (status === "CANCELED") return "Otkazano";
  if (metadata.uiStatus === "Poslano") return "Poslano";
  return "Nacrt";
}

function isAdvanceInvoice(metadata: AdvanceInvoiceMetadata) {
  return metadata.documentType === "ADVANCE_INVOICE";
}

function toAdvanceInvoiceRecord(
  invoice: Prisma.InvoiceGetPayload<{
    include: {
      offer: {
        include: {
          client: true;
          event: true;
        };
      };
      event: true;
    };
  }>,
): AdvanceInvoiceRecord | null {
  const metadata = parseMetadata(invoice.metadata);
  if (!isAdvanceInvoice(metadata)) return null;

  const offer = invoice.offer;
  const event = invoice.event ?? offer?.event;
  const client = offer?.client;
  const items = normalizeItems(Array.isArray(metadata.items) ? metadata.items : []);

  const totalAmount = Number(metadata.summary?.totalAmount ?? invoice.subtotal ?? 0);
  const advanceAmount = Number(metadata.summary?.advanceAmount ?? invoice.total ?? 0);
  const remainingAmount = Number(metadata.summary?.remainingAmount ?? Math.max(0, totalAmount - advanceAmount));

  return {
    id: invoice.id,
    number: invoice.number,
    date: toIsoDate(invoice.issueDate),
    dueDate: invoice.dueDate ? toIsoDate(invoice.dueDate) : toIsoDate(invoice.issueDate),
    clientId: metadata.clientId ?? offer?.clientId ?? "",
    clientName: client?.name ?? "Nije uneseno",
    eventId: event?.id ?? "",
    eventName: event?.name ?? "Nije uneseno",
    offerId: offer?.id ?? "",
    offerNumber: metadata.offerNumber ?? offer?.number ?? "",
    totalAmount,
    advanceAmount,
    remainingAmount,
    notes: metadata.notes ?? invoice.paymentNote ?? "",
    status: toUiStatus(invoice.status, metadata),
    items,
    createdAt: invoice.createdAt.toISOString(),
    updatedAt: invoice.updatedAt.toISOString(),
  };
}

async function getNextAdvanceInvoiceNumber(date: Date) {
  const year = date.getFullYear();
  const prefix = `PR-${year}-`;

  const latest = await prisma.invoice.findFirst({
    where: {
      number: { startsWith: prefix },
      metadata: {
        path: ["documentType"],
        equals: "ADVANCE_INVOICE",
      },
    },
    orderBy: { number: "desc" },
    select: { number: true },
  });

  const sequence = latest?.number ? Number(latest.number.slice(prefix.length)) : 0;
  const nextSequence = Number.isFinite(sequence) ? sequence + 1 : 1;
  return `${prefix}${String(nextSequence).padStart(4, "0")}`;
}

function mapStatusFilter(status?: "Svi" | AdvanceInvoiceStatus): Prisma.InvoiceWhereInput {
  if (!status || status === "Svi") return {};

  if (status === "Poslano") {
    return {
      status: "UNPAID",
      metadata: {
        path: ["uiStatus"],
        equals: "Poslano",
      },
    };
  }

  if (status === "Nacrt") {
    return {
      status: "UNPAID",
      NOT: {
        metadata: {
          path: ["uiStatus"],
          equals: "Poslano",
        },
      },
    };
  }

  if (status === "Plaćeno") return { status: "PAID" };
  return { status: "CANCELED" };
}

function calculateOfferTotals(items: AdvanceInvoiceItem[]) {
  const normalizedItems = normalizeItems(items);
  return Number(normalizedItems.reduce((sum, item) => sum + item.total, 0).toFixed(2));
}

export const advanceInvoicesRepository = {
  async listPaginated(input: AdvanceInvoicesListInput = {}): Promise<AdvanceInvoicesListResult> {
    const search = input.search?.trim() ?? "";
    const pageSize = Math.max(1, Math.min(input.pageSize ?? 10, 100));
    const page = Math.max(1, input.page ?? 1);

    const where: Prisma.InvoiceWhereInput = {
      metadata: {
        path: ["documentType"],
        equals: "ADVANCE_INVOICE",
      },
      ...mapStatusFilter(input.status),
      ...(search
        ? {
            OR: [
              { number: { contains: search, mode: "insensitive" } },
              { offer: { number: { contains: search, mode: "insensitive" } } },
              { offer: { client: { name: { contains: search, mode: "insensitive" } } } },
              { event: { name: { contains: search, mode: "insensitive" } } },
            ],
          }
        : {}),
    };

    const skip = (page - 1) * pageSize;

    const [total, invoices] = await prisma.$transaction([
      prisma.invoice.count({ where }),
      prisma.invoice.findMany({
        where,
        include: {
          offer: {
            include: {
              client: true,
              event: true,
            },
          },
          event: true,
        },
        orderBy: [{ issueDate: "desc" }, { createdAt: "desc" }],
        skip,
        take: pageSize,
      }),
    ]);

    const records = invoices
      .map(toAdvanceInvoiceRecord)
      .filter((invoice): invoice is AdvanceInvoiceRecord => Boolean(invoice));

    return {
      invoices: records,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  async getById(id: string) {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        offer: {
          include: {
            client: true,
            event: true,
          },
        },
        event: true,
      },
    });

    if (!invoice) return null;
    return toAdvanceInvoiceRecord(invoice);
  },

  async listOfferOptions(): Promise<AdvanceInvoiceOfferOption[]> {
    const offers = await prisma.offer.findMany({
      where: {
        clientId: { not: null },
        eventId: { not: null },
      },
      include: {
        client: true,
        event: true,
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: 200,
    });

    return offers.map((offer) => {
      const metadata = offer.metadata && typeof offer.metadata === "object" && !Array.isArray(offer.metadata)
        ? (offer.metadata as {
            items?: AdvanceInvoiceItem[];
            summary?: { total?: number };
          })
        : {};

      const items = Array.isArray(metadata.items) ? normalizeItems(metadata.items) : [];
      const totalAmount = Number(metadata.summary?.total ?? calculateOfferTotals(items));

      return {
        offerId: offer.id,
        offerNumber: offer.number,
        clientId: offer.clientId ?? "",
        clientName: offer.client?.name ?? "Nije uneseno",
        eventId: offer.eventId ?? "",
        eventName: offer.event?.name ?? "Nije uneseno",
        totalAmount,
        items,
      };
    });
  },

  async createFromOffer(input: CreateAdvanceInvoiceInput) {
    const offer = await prisma.offer.findUnique({
      where: { id: input.offerId },
      include: {
        client: true,
        event: true,
      },
    });

    if (!offer || !offer.clientId || !offer.eventId) {
      throw new Error("Ponuda mora biti povezana sa klijentom i događajem.");
    }

    const metadata = offer.metadata && typeof offer.metadata === "object" && !Array.isArray(offer.metadata)
      ? (offer.metadata as {
          items?: AdvanceInvoiceItem[];
          summary?: { total?: number };
        })
      : {};

    const items = Array.isArray(metadata.items) ? normalizeItems(metadata.items) : [];
    const totalAmount = Number(metadata.summary?.total ?? calculateOfferTotals(items));
    const advanceAmount = Number(Math.max(0, input.advanceAmount).toFixed(2));
    const remainingAmount = Number(Math.max(0, totalAmount - advanceAmount).toFixed(2));

    const issueDate = new Date(`${input.issueDate}T12:00:00.000Z`);
    const dueDate = new Date(`${input.dueDate}T12:00:00.000Z`);

    const created = await prisma.invoice.create({
      data: {
        number: await getNextAdvanceInvoiceNumber(issueDate),
        issueDate,
        dueDate,
        status: "UNPAID",
        subtotal: totalAmount,
        total: advanceAmount,
        paymentNote: input.notes,
        offerId: offer.id,
        eventId: offer.eventId,
        metadata: {
          documentType: "ADVANCE_INVOICE",
          uiStatus: "Nacrt",
          clientId: offer.clientId,
          offerNumber: offer.number,
          notes: input.notes,
          items,
          summary: {
            totalAmount,
            advanceAmount,
            remainingAmount,
          },
        },
      },
      include: {
        offer: {
          include: {
            client: true,
            event: true,
          },
        },
        event: true,
      },
    });

    const mapped = toAdvanceInvoiceRecord(created);
    if (!mapped) throw new Error("Predračun nije validan.");
    return mapped;
  },

  async update(id: string, input: { dueDate: string; advanceAmount: number; notes: string }) {
    const existing = await prisma.invoice.findUnique({
      where: { id },
      include: {
        offer: {
          include: {
            client: true,
            event: true,
          },
        },
        event: true,
      },
    });

    if (!existing) throw new Error("Predračun nije pronađen.");

    const metadata = parseMetadata(existing.metadata);
    const items = normalizeItems(Array.isArray(metadata.items) ? metadata.items : []);
    const totalAmount = Number(metadata.summary?.totalAmount ?? existing.subtotal ?? 0);
    const advanceAmount = Number(Math.max(0, input.advanceAmount).toFixed(2));
    const remainingAmount = Number(Math.max(0, totalAmount - advanceAmount).toFixed(2));

    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        dueDate: new Date(`${input.dueDate}T12:00:00.000Z`),
        total: advanceAmount,
        paymentNote: input.notes,
        metadata: {
          ...metadata,
          documentType: "ADVANCE_INVOICE",
          notes: input.notes,
          items,
          summary: {
            totalAmount,
            advanceAmount,
            remainingAmount,
          },
        },
      },
      include: {
        offer: {
          include: {
            client: true,
            event: true,
          },
        },
        event: true,
      },
    });

    const mapped = toAdvanceInvoiceRecord(updated);
    if (!mapped) throw new Error("Predračun nije validan.");
    return mapped;
  },

  async updateStatus(id: string, status: AdvanceInvoiceStatus) {
    const existing = await prisma.invoice.findUnique({
      where: { id },
      include: {
        offer: {
          include: {
            client: true,
            event: true,
          },
        },
        event: true,
      },
    });

    if (!existing) throw new Error("Predračun nije pronađen.");

    const metadata = parseMetadata(existing.metadata);

    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        status: toDbStatus(status),
        paidAt: status === "Plaćeno" ? new Date() : null,
        metadata: {
          ...metadata,
          documentType: "ADVANCE_INVOICE",
          uiStatus: status,
        },
      },
      include: {
        offer: {
          include: {
            client: true,
            event: true,
          },
        },
        event: true,
      },
    });

    const mapped = toAdvanceInvoiceRecord(updated);
    if (!mapped) throw new Error("Predračun nije validan.");
    return mapped;
  },
};

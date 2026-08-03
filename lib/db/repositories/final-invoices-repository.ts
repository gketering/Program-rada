import type { InvoiceStatus as PrismaInvoiceStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export type FinalInvoiceStatus = "Nacrt" | "Poslata" | "Plaćena" | "Djelimično plaćena" | "Otkazana";
export type FinalInvoiceSource = "event" | "offer" | "advance" | "client";

export type FinalInvoicePayment = {
  id: string;
  date: string;
  amount: number;
  method: string;
  note: string;
};

type FinalInvoiceMetadata = {
  documentType?: "FINAL_INVOICE";
  uiStatus?: FinalInvoiceStatus;
  sourceType?: FinalInvoiceSource;
  clientId?: string;
  advanceInvoiceId?: string;
  advanceInvoiceNumber?: string;
  offerNumber?: string;
  serviceDescription?: string;
  notes?: string;
  summary?: {
    totalAmount?: number;
    advancePaid?: number;
    advanceAmount?: number;
    paidAmount?: number;
    remainingAmount?: number;
  };
  payments?: FinalInvoicePayment[];
};

export type FinalInvoiceRecord = {
  id: string;
  number: string;
  issueDate: string;
  dueDate: string;
  clientId: string;
  clientName: string;
  eventId: string;
  eventName: string;
  offerId: string;
  offerNumber: string;
  advanceInvoiceId: string;
  advanceInvoiceNumber: string;
  serviceDescription: string;
  totalAmount: number;
  advancePaid: number;
  paidAmount: number;
  remainingAmount: number;
  notes: string;
  status: FinalInvoiceStatus;
  payments: FinalInvoicePayment[];
  createdAt: string;
  updatedAt: string;
};

export type FinalInvoiceClientOption = {
  id: string;
  name: string;
  company: string;
};

export type FinalInvoiceEventOption = {
  id: string;
  name: string;
  clientId: string;
  clientName: string;
  totalAmount: number;
  advancePaid: number;
};

export type FinalInvoiceOfferOption = {
  id: string;
  number: string;
  clientId: string;
  clientName: string;
  eventId: string;
  eventName: string;
  totalAmount: number;
  serviceDescription: string;
};

export type FinalInvoiceAdvanceOption = {
  id: string;
  number: string;
  clientId: string;
  clientName: string;
  eventId: string;
  eventName: string;
  offerId: string;
  offerNumber: string;
  totalAmount: number;
  advancePaid: number;
};

export type FinalInvoiceCreateOptions = {
  clients: FinalInvoiceClientOption[];
  events: FinalInvoiceEventOption[];
  offers: FinalInvoiceOfferOption[];
  advances: FinalInvoiceAdvanceOption[];
};

export type FinalInvoicesListInput = {
  search?: string;
  status?: "Svi" | FinalInvoiceStatus;
  page?: number;
  pageSize?: number;
};

export type FinalInvoicesListResult = {
  invoices: FinalInvoiceRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type UpsertFinalInvoiceInput = {
  sourceType: FinalInvoiceSource;
  issueDate: string;
  dueDate: string;
  clientId: string;
  eventId?: string;
  offerId?: string;
  advanceInvoiceId?: string;
  serviceDescription: string;
  totalAmount: number;
  advancePaid: number;
  notes: string;
  status?: FinalInvoiceStatus;
};

function parseMetadata(value: Prisma.JsonValue | null): FinalInvoiceMetadata {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as FinalInvoiceMetadata;
}

function toIsoDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

function toDbStatus(status: FinalInvoiceStatus): PrismaInvoiceStatus {
  if (status === "Plaćena") return "PAID";
  if (status === "Otkazana") return "CANCELED";
  return "UNPAID";
}

function toUiStatus(status: PrismaInvoiceStatus, metadata: FinalInvoiceMetadata): FinalInvoiceStatus {
  if (status === "PAID") return "Plaćena";
  if (status === "CANCELED") return "Otkazana";
  if (metadata.uiStatus === "Poslata") return "Poslata";
  if (metadata.uiStatus === "Djelimično plaćena") return "Djelimično plaćena";
  return "Nacrt";
}

function isFinalInvoice(metadata: FinalInvoiceMetadata) {
  return metadata.documentType === "FINAL_INVOICE";
}

function normalizeMoney(value: number) {
  return Number((Number(value) || 0).toFixed(2));
}

function calculateRemaining(totalAmount: number, advancePaid: number, paidAmount: number) {
  return normalizeMoney(Math.max(0, totalAmount - advancePaid - paidAmount));
}

function deriveStatus(input: {
  requestedStatus?: FinalInvoiceStatus;
  remainingAmount: number;
  paidAmount: number;
}): FinalInvoiceStatus {
  if (input.requestedStatus === "Otkazana") return "Otkazana";
  if (input.remainingAmount <= 0) return "Plaćena";
  if (input.paidAmount > 0) return "Djelimično plaćena";
  if (input.requestedStatus === "Poslata") return "Poslata";
  return "Nacrt";
}

function toFinalInvoiceRecord(
  invoice: Prisma.InvoiceGetPayload<{
    include: {
      offer: {
        include: {
          client: true;
          event: true;
        };
      };
      event: {
        include: {
          client: true;
        };
      };
    };
  }>,
): FinalInvoiceRecord | null {
  const metadata = parseMetadata(invoice.metadata);
  if (!isFinalInvoice(metadata)) return null;

  const offer = invoice.offer;
  const event = invoice.event ?? offer?.event;
  const client = offer?.client ?? invoice.event?.client;

  const summary = metadata.summary ?? {
    totalAmount: Number(invoice.subtotal ?? 0),
    advancePaid: 0,
    paidAmount: 0,
    remainingAmount: Number(invoice.total ?? 0),
  };

  const payments = Array.isArray(metadata.payments) ? metadata.payments : [];

  return {
    id: invoice.id,
    number: invoice.number,
    issueDate: toIsoDate(invoice.issueDate),
    dueDate: invoice.dueDate ? toIsoDate(invoice.dueDate) : toIsoDate(invoice.issueDate),
    clientId: metadata.clientId ?? client?.id ?? "",
    clientName: client?.name ?? "Nije uneseno",
    eventId: event?.id ?? "",
    eventName: event?.name ?? "Nije uneseno",
    offerId: offer?.id ?? "",
    offerNumber: offer?.number ?? "",
    advanceInvoiceId: metadata.advanceInvoiceId ?? "",
    advanceInvoiceNumber: metadata.advanceInvoiceNumber ?? "",
    serviceDescription: metadata.serviceDescription ?? "",
    totalAmount: Number(summary.totalAmount ?? 0),
    advancePaid: Number(summary.advancePaid ?? 0),
    paidAmount: Number(summary.paidAmount ?? 0),
    remainingAmount: Number(summary.remainingAmount ?? 0),
    notes: metadata.notes ?? invoice.paymentNote ?? "",
    status: toUiStatus(invoice.status, metadata),
    payments,
    createdAt: invoice.createdAt.toISOString(),
    updatedAt: invoice.updatedAt.toISOString(),
  };
}

async function getNextInvoiceNumber(date: Date) {
  const year = date.getFullYear();
  const prefix = `FA-${year}-`;

  const latest = await prisma.invoice.findFirst({
    where: {
      number: { startsWith: prefix },
      metadata: {
        path: ["documentType"],
        equals: "FINAL_INVOICE",
      },
    },
    orderBy: { number: "desc" },
    select: { number: true },
  });

  const sequence = latest?.number ? Number(latest.number.slice(prefix.length)) : 0;
  const nextSequence = Number.isFinite(sequence) ? sequence + 1 : 1;
  return `${prefix}${String(nextSequence).padStart(4, "0")}`;
}

function calculateOfferTotalFromMetadata(offer: {
  metadata: Prisma.JsonValue | null;
  discount?: Prisma.Decimal | number | null;
}) {
  const metadata = offer.metadata && typeof offer.metadata === "object" && !Array.isArray(offer.metadata)
    ? (offer.metadata as { summary?: { total?: number }; items?: Array<{ quantity: number; unitPrice: number }> })
    : {};

  if (typeof metadata.summary?.total === "number") {
    return normalizeMoney(metadata.summary.total);
  }

  if (Array.isArray(metadata.items)) {
    return normalizeMoney(metadata.items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0));
  }

  return 0;
}

function mapStatusFilter(status?: "Svi" | FinalInvoiceStatus): Prisma.InvoiceWhereInput {
  if (!status || status === "Svi") return {};

  if (status === "Plaćena") return { status: "PAID" };
  if (status === "Otkazana") return { status: "CANCELED" };

  if (status === "Poslata") {
    return {
      status: "UNPAID",
      metadata: {
        path: ["uiStatus"],
        equals: "Poslata",
      },
    };
  }

  if (status === "Djelimično plaćena") {
    return {
      status: "UNPAID",
      metadata: {
        path: ["uiStatus"],
        equals: "Djelimično plaćena",
      },
    };
  }

  return {
    status: "UNPAID",
    NOT: {
      OR: [
        { metadata: { path: ["uiStatus"], equals: "Poslata" } },
        { metadata: { path: ["uiStatus"], equals: "Djelimično plaćena" } },
      ],
    },
  };
}

export const finalInvoicesRepository = {
  async listPaginated(input: FinalInvoicesListInput = {}): Promise<FinalInvoicesListResult> {
    const search = input.search?.trim() ?? "";
    const pageSize = Math.max(1, Math.min(input.pageSize ?? 10, 100));
    const page = Math.max(1, input.page ?? 1);

    const baseFilter: Prisma.InvoiceWhereInput = {
      metadata: {
        path: ["documentType"],
        equals: "FINAL_INVOICE",
      },
    };
    const statusFilter = mapStatusFilter(input.status);
    const searchFilter: Prisma.InvoiceWhereInput = search
      ? {
          OR: [
            { number: { contains: search, mode: "insensitive" } },
            { offer: { number: { contains: search, mode: "insensitive" } } },
            { offer: { client: { name: { contains: search, mode: "insensitive" } } } },
            { event: { name: { contains: search, mode: "insensitive" } } },
          ],
        }
      : {};

    const where: Prisma.InvoiceWhereInput = {
      AND: [baseFilter, statusFilter, searchFilter],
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
          event: {
            include: {
              client: true,
            },
          },
        },
        orderBy: [{ issueDate: "desc" }, { createdAt: "desc" }],
        skip,
        take: pageSize,
      }),
    ]);

    return {
      invoices: invoices.map(toFinalInvoiceRecord).filter((invoice): invoice is FinalInvoiceRecord => Boolean(invoice)),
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
        event: {
          include: {
            client: true,
          },
        },
      },
    });

    if (!invoice) return null;
    return toFinalInvoiceRecord(invoice);
  },

  async getCreateOptions(): Promise<FinalInvoiceCreateOptions> {
    const [clients, events, offers, advances] = await Promise.all([
      prisma.client.findMany({
        select: { id: true, name: true, company: true },
        orderBy: { name: "asc" },
      }),
      prisma.event.findMany({
        where: { clientId: { not: null } },
        include: { client: true },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        take: 200,
      }),
      prisma.offer.findMany({
        where: { clientId: { not: null }, eventId: { not: null } },
        include: { client: true, event: true },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        take: 200,
      }),
      prisma.invoice.findMany({
        where: {
          metadata: { path: ["documentType"], equals: "ADVANCE_INVOICE" },
          offerId: { not: null },
          eventId: { not: null },
        },
        include: {
          offer: {
            include: {
              client: true,
              event: true,
            },
          },
        },
        orderBy: [{ issueDate: "desc" }, { createdAt: "desc" }],
        take: 200,
      }),
    ]);

    return {
      clients: clients.map((client) => ({
        id: client.id,
        name: client.name,
        company: client.company ?? "",
      })),
      events: events.map((event) => ({
        id: event.id,
        name: event.name,
        clientId: event.clientId ?? "",
        clientName: event.client?.name ?? "Nije uneseno",
        totalAmount: Number(event.totalValue ?? 0),
        advancePaid: Number(event.advancePaid ?? 0),
      })),
      offers: offers.map((offer) => ({
        id: offer.id,
        number: offer.number,
        clientId: offer.clientId ?? "",
        clientName: offer.client?.name ?? "Nije uneseno",
        eventId: offer.eventId ?? "",
        eventName: offer.event?.name ?? "Nije uneseno",
        totalAmount: calculateOfferTotalFromMetadata(offer),
        serviceDescription: `Usluga prema ponudi ${offer.number}`,
      })),
      advances: advances.map((invoice) => {
        const metadata = parseMetadata(invoice.metadata);
        const summary = metadata.summary ?? { totalAmount: 0, advanceAmount: 0 };

        return {
          id: invoice.id,
          number: invoice.number,
          clientId: metadata.clientId ?? invoice.offer?.clientId ?? "",
          clientName: invoice.offer?.client?.name ?? "Nije uneseno",
          eventId: invoice.eventId ?? "",
          eventName: invoice.offer?.event?.name ?? "Nije uneseno",
          offerId: invoice.offerId ?? "",
          offerNumber: metadata.offerNumber ?? invoice.offer?.number ?? "",
          totalAmount: Number(summary.totalAmount ?? 0),
          advancePaid: Number(summary.advanceAmount ?? 0),
        };
      }),
    };
  },

  async create(input: UpsertFinalInvoiceInput) {
    const totalAmount = normalizeMoney(input.totalAmount);
    const advancePaid = normalizeMoney(input.advancePaid);
    const paidAmount = 0;
    const remainingAmount = calculateRemaining(totalAmount, advancePaid, paidAmount);
    const uiStatus = deriveStatus({
      requestedStatus: input.status,
      remainingAmount,
      paidAmount,
    });

    const issueDate = new Date(`${input.issueDate}T12:00:00.000Z`);
    const dueDate = new Date(`${input.dueDate}T12:00:00.000Z`);

    const advanceInvoiceNumber = input.advanceInvoiceId
      ? await prisma.invoice.findUnique({ where: { id: input.advanceInvoiceId }, select: { number: true } })
      : null;

    const created = await prisma.invoice.create({
      data: {
        number: await getNextInvoiceNumber(issueDate),
        issueDate,
        dueDate,
        status: toDbStatus(uiStatus),
        subtotal: totalAmount,
        total: remainingAmount,
        paymentNote: input.notes,
        offerId: input.offerId || null,
        eventId: input.eventId || null,
        metadata: {
          documentType: "FINAL_INVOICE",
          uiStatus,
          sourceType: input.sourceType,
          clientId: input.clientId,
          advanceInvoiceId: input.advanceInvoiceId,
          advanceInvoiceNumber: advanceInvoiceNumber?.number ?? "",
          serviceDescription: input.serviceDescription,
          notes: input.notes,
          summary: {
            totalAmount,
            advancePaid,
            paidAmount,
            remainingAmount,
          },
          payments: [] as FinalInvoicePayment[],
        },
      },
      include: {
        offer: {
          include: {
            client: true,
            event: true,
          },
        },
        event: {
          include: {
            client: true,
          },
        },
      },
    });

    const mapped = toFinalInvoiceRecord(created);
    if (!mapped) throw new Error("Faktura nije validna.");
    return mapped;
  },

  async update(id: string, input: UpsertFinalInvoiceInput) {
    const existing = await prisma.invoice.findUnique({ where: { id } });
    if (!existing) throw new Error("Faktura nije pronađena.");

    const metadata = parseMetadata(existing.metadata);
    const payments = Array.isArray(metadata.payments) ? metadata.payments : [];
    const paidAmount = normalizeMoney((metadata.summary?.paidAmount as number | undefined) ?? payments.reduce((sum, payment) => sum + payment.amount, 0));

    const totalAmount = normalizeMoney(input.totalAmount);
    const advancePaid = normalizeMoney(input.advancePaid);
    const remainingAmount = calculateRemaining(totalAmount, advancePaid, paidAmount);
    const uiStatus = deriveStatus({
      requestedStatus: input.status,
      remainingAmount,
      paidAmount,
    });

    const dueDate = new Date(`${input.dueDate}T12:00:00.000Z`);
    const issueDate = new Date(`${input.issueDate}T12:00:00.000Z`);

    const advanceInvoiceNumber = input.advanceInvoiceId
      ? await prisma.invoice.findUnique({ where: { id: input.advanceInvoiceId }, select: { number: true } })
      : null;

    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        issueDate,
        dueDate,
        status: toDbStatus(uiStatus),
        subtotal: totalAmount,
        total: remainingAmount,
        paymentNote: input.notes,
        offerId: input.offerId || null,
        eventId: input.eventId || null,
        paidAt: uiStatus === "Plaćena" ? new Date() : null,
        metadata: {
          ...metadata,
          documentType: "FINAL_INVOICE",
          uiStatus,
          sourceType: input.sourceType,
          clientId: input.clientId,
          advanceInvoiceId: input.advanceInvoiceId,
          advanceInvoiceNumber: advanceInvoiceNumber?.number ?? "",
          serviceDescription: input.serviceDescription,
          notes: input.notes,
          summary: {
            totalAmount,
            advancePaid,
            paidAmount,
            remainingAmount,
          },
          payments,
        },
      },
      include: {
        offer: {
          include: {
            client: true,
            event: true,
          },
        },
        event: {
          include: {
            client: true,
          },
        },
      },
    });

    const mapped = toFinalInvoiceRecord(updated);
    if (!mapped) throw new Error("Faktura nije validna.");
    return mapped;
  },

  async updateStatus(id: string, status: FinalInvoiceStatus) {
    const existing = await prisma.invoice.findUnique({ where: { id } });
    if (!existing) throw new Error("Faktura nije pronađena.");

    const metadata = parseMetadata(existing.metadata);
    const summary = metadata.summary ?? { totalAmount: 0, advancePaid: 0, paidAmount: 0, remainingAmount: 0 };
    const paidAmount = Number(summary.paidAmount ?? 0);
    const remainingAmount = Number(summary.remainingAmount ?? 0);

    const uiStatus = deriveStatus({
      requestedStatus: status,
      remainingAmount,
      paidAmount,
    });

    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        status: toDbStatus(uiStatus),
        paidAt: uiStatus === "Plaćena" ? new Date() : null,
        metadata: {
          ...metadata,
          documentType: "FINAL_INVOICE",
          uiStatus,
        },
      },
      include: {
        offer: {
          include: {
            client: true,
            event: true,
          },
        },
        event: {
          include: {
            client: true,
          },
        },
      },
    });

    const mapped = toFinalInvoiceRecord(updated);
    if (!mapped) throw new Error("Faktura nije validna.");
    return mapped;
  },

  async recordPayment(
    id: string,
    payment: { date: string; amount: number; method: string },
  ) {
    const existing = await prisma.invoice.findUnique({ where: { id } });
    if (!existing) throw new Error("Faktura nije pronađena.");

    const metadata = parseMetadata(existing.metadata);
    const payments = Array.isArray(metadata.payments) ? metadata.payments : [];
    const summary = metadata.summary ?? { totalAmount: 0, advancePaid: 0, paidAmount: 0, remainingAmount: 0 };

    const totalAmount = normalizeMoney(Number(summary.totalAmount ?? 0));
    const advancePaid = normalizeMoney(Number(summary.advancePaid ?? 0));
    const nextPayments: FinalInvoicePayment[] = [
      ...payments,
      {
        id: crypto.randomUUID(),
        date: payment.date,
        amount: normalizeMoney(payment.amount),
        method: payment.method,
        note: "",
      },
    ];

    const paidAmount = normalizeMoney(nextPayments.reduce((sum, item) => sum + item.amount, 0));
    const remainingAmount = calculateRemaining(totalAmount, advancePaid, paidAmount);
    const uiStatus = deriveStatus({ requestedStatus: "Poslata", remainingAmount, paidAmount });

    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        status: toDbStatus(uiStatus),
        total: remainingAmount,
        paidAt: uiStatus === "Plaćena" ? new Date() : null,
        paymentMethod: payment.method,
        metadata: {
          ...metadata,
          documentType: "FINAL_INVOICE",
          uiStatus,
          summary: {
            totalAmount,
            advancePaid,
            paidAmount,
            remainingAmount,
          },
          payments: nextPayments,
        },
      },
      include: {
        offer: {
          include: {
            client: true,
            event: true,
          },
        },
        event: {
          include: {
            client: true,
          },
        },
      },
    });

    const mapped = toFinalInvoiceRecord(updated);
    if (!mapped) throw new Error("Faktura nije validna.");
    return mapped;
  },
};

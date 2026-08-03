import type { Prisma, RecordStatus } from "@prisma/client";
import type { CateringClient, ClientEvent, ClientStatus, ClientTimelineItem } from "@/types/client";
import { prisma } from "@/lib/db/prisma";

type ClientMetadata = {
  vip?: boolean;
  lifecycleStatus?: ClientStatus;
  contactPerson?: string;
  jibPib?: string;
  timeline?: ClientTimelineItem[];
};

const eventStatusMap: Record<string, ClientEvent["status"]> = {
  DRAFT: "Ponuda",
  OFFER: "Ponuda",
  WAITING_ADVANCE: "Čeka avans",
  ADVANCE: "Avans",
  CONFIRMED: "Potvrđeno",
  COMPLETED: "Završeno",
  CANCELED: "Otkazano",
};

function parseMetadata(value: Prisma.JsonValue | null): ClientMetadata {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as ClientMetadata;
}

function mapStatus(status: RecordStatus, lifecycleStatus?: ClientStatus): ClientStatus {
  if (lifecycleStatus === "Lead") return "Lead";
  if (status === "INACTIVE") return "Neaktivan";
  return "Aktivan";
}

function toCateringClient(client: PrismaClientWithEvents): CateringClient {
  const metadata = parseMetadata(client.metadata);
  const timeline = Array.isArray(metadata.timeline) ? metadata.timeline : [];
  const lifecycleStatus = metadata.lifecycleStatus;
  const status = mapStatus(client.status, lifecycleStatus);

  const events: ClientEvent[] = client.events.map((event) => ({
    id: event.id,
    name: event.name,
    date: event.date.toISOString().slice(0, 10),
    location: event.location ?? "Lokacija nije potvrđena",
    guestCount: event.guestCount,
    value: Number(event.totalValue ?? 0),
    status: eventStatusMap[event.status] ?? "Ponuda",
  }));

  return {
    id: client.id,
    name: client.name,
    company: client.company ?? "",
    contactPerson: metadata.contactPerson ?? "",
    phone: client.phone ?? "",
    email: client.email ?? "",
    address: client.address ?? "",
    city: client.city ?? "",
    jibPib: metadata.jibPib ?? "",
    status,
    vip: Boolean(metadata.vip),
    tags: Array.isArray(client.tags) ? client.tags.filter((tag): tag is string => typeof tag === "string") : [],
    revenue: Number(client.revenue ?? 0),
    notes: client.notes ?? "",
    createdAt: client.createdAt.toISOString(),
    updatedAt: client.updatedAt.toISOString(),
    events,
    timeline,
  };
}

function toDbStatus(status: ClientStatus): RecordStatus {
  return status === "Neaktivan" ? "INACTIVE" : "ACTIVE";
}

function buildMetadata(input: {
  status: ClientStatus;
  vip: boolean;
  contactPerson?: string;
  jibPib?: string;
  timeline: ClientTimelineItem[];
}): Prisma.JsonObject {
  return {
    vip: input.vip,
    lifecycleStatus: input.status,
    contactPerson: input.contactPerson,
    jibPib: input.jibPib,
    timeline: input.timeline,
  };
}

function createClientCode(currentCount: number) {
  return `CLI-${String(currentCount + 1).padStart(4, "0")}`;
}

type PrismaClientWithEvents = Prisma.ClientGetPayload<{
  include: { events: true };
}>;

export type UpsertClientInput = {
  id?: string;
  name: string;
  company?: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  jibPib?: string;
  status: ClientStatus;
  vip: boolean;
  tags: string[];
  notes?: string;
  revenue: number;
  timeline?: ClientTimelineItem[];
};

export type ClientsListInput = {
  search?: string;
  page?: number;
  pageSize?: number;
};

export type ClientsListResult = {
  clients: CateringClient[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export const clientsRepository = {
  async list() {
    const clients = await prisma.client.findMany({
      include: { events: true },
      orderBy: { createdAt: "desc" },
    });

    return clients.map(toCateringClient);
  },

  async getById(id: string) {
    const client = await prisma.client.findUnique({
      where: { id },
      include: { events: true },
    });

    if (!client) return null;
    return toCateringClient(client);
  },

  async create(input: UpsertClientInput) {
    const count = await prisma.client.count();
    const created = await prisma.client.create({
      data: {
        code: createClientCode(count),
        name: input.name,
        company: input.company,
        address: input.address,
        city: input.city,
        phone: input.phone,
        email: input.email,
        status: toDbStatus(input.status),
        tags: input.tags,
        notes: input.notes,
        revenue: input.revenue,
        metadata: buildMetadata({
          status: input.status,
          vip: input.vip,
          contactPerson: input.contactPerson,
          jibPib: input.jibPib,
          timeline: input.timeline ?? [],
        }),
      },
      include: { events: true },
    });

    return toCateringClient(created);
  },

  async update(input: UpsertClientInput & { id: string }) {
    const updated = await prisma.client.update({
      where: { id: input.id },
      data: {
        name: input.name,
        company: input.company,
        address: input.address,
        city: input.city,
        phone: input.phone,
        email: input.email,
        status: toDbStatus(input.status),
        tags: input.tags,
        notes: input.notes,
        revenue: input.revenue,
        metadata: buildMetadata({
          status: input.status,
          vip: input.vip,
          contactPerson: input.contactPerson,
          jibPib: input.jibPib,
          timeline: input.timeline ?? [],
        }),
      },
      include: { events: true },
    });

    return toCateringClient(updated);
  },

  remove(id: string) {
    return prisma.client.delete({ where: { id } });
  },

  async listPaginated(input: ClientsListInput = {}): Promise<ClientsListResult> {
    const search = input.search?.trim() ?? "";
    const pageSize = Math.max(1, Math.min(input.pageSize ?? 10, 100));
    const page = Math.max(1, input.page ?? 1);
    const skip = (page - 1) * pageSize;

    const where: Prisma.ClientWhereInput = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { company: { contains: search, mode: "insensitive" } },
            { phone: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    const [total, clients] = await prisma.$transaction([
      prisma.client.count({ where }),
      prisma.client.findMany({
        where,
        include: { events: true },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    return {
      clients: clients.map(toCateringClient),
      total,
      page,
      pageSize,
      totalPages,
    };
  },
};

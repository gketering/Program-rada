import { prisma } from "@/lib/db/prisma";
import { RecordStatus } from "@prisma/client";

export type UpsertSupplierInput = {
  id?: string;
  code: string;
  name: string;
  city: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  postalCode?: string;
  jib?: string;
  pdvNumber?: string;
  accountNumber?: string;
  bankName?: string;
  website?: string;
  note?: string;
  status: RecordStatus;
};

export const suppliersRepository = {
  list() {
    return prisma.supplier.findMany({ orderBy: { createdAt: "desc" } });
  },
  getById(id: string) {
    return prisma.supplier.findUnique({ where: { id }, include: { procurements: true } });
  },
  async upsert(input: UpsertSupplierInput) {
    if (input.id) {
      return prisma.supplier.update({
        where: { id: input.id },
        data: {
          code: input.code,
          name: input.name,
          city: input.city,
          contactPerson: input.contactPerson,
          phone: input.phone,
          email: input.email,
          address: input.address,
          postalCode: input.postalCode,
          jib: input.jib,
          pdvNumber: input.pdvNumber,
          accountNumber: input.accountNumber,
          bankName: input.bankName,
          website: input.website,
          note: input.note,
          status: input.status,
        },
      });
    }

    return prisma.supplier.create({
      data: {
        code: input.code,
        name: input.name,
        city: input.city,
        contactPerson: input.contactPerson,
        phone: input.phone,
        email: input.email,
        address: input.address,
        postalCode: input.postalCode,
        jib: input.jib,
        pdvNumber: input.pdvNumber,
        accountNumber: input.accountNumber,
        bankName: input.bankName,
        website: input.website,
        note: input.note,
        status: input.status,
      },
    });
  },
  remove(id: string) {
    return prisma.supplier.delete({ where: { id } });
  },
};

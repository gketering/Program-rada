import { prisma } from "@/lib/db/prisma";
import { EmployeeEmploymentType, RecordStatus } from "@prisma/client";

export type UpsertEmployeeInput = {
  id?: string;
  code: string;
  firstName: string;
  lastName: string;
  positionId?: string | null;
  employmentType: EmployeeEmploymentType;
  phone?: string;
  email?: string;
  birthDate?: Date | null;
  address?: string;
  city?: string;
  jmbg?: string;
  idCardNumber?: string;
  accountNumber?: string;
  bankName?: string;
  hireDate?: Date | null;
  hourlyRate?: number;
  dailyRate?: number;
  monthlySalary?: number;
  note?: string;
  status: RecordStatus;
};

export const employeesRepository = {
  list() {
    return prisma.employee.findMany({
      include: { position: true },
      orderBy: { createdAt: "desc" },
    });
  },
  getById(id: string) {
    return prisma.employee.findUnique({
      where: { id },
      include: { position: true, events: true },
    });
  },
  async upsert(input: UpsertEmployeeInput) {
    if (input.id) {
      return prisma.employee.update({
        where: { id: input.id },
        data: {
          code: input.code,
          firstName: input.firstName,
          lastName: input.lastName,
          positionId: input.positionId ?? null,
          employmentType: input.employmentType,
          phone: input.phone,
          email: input.email,
          birthDate: input.birthDate,
          address: input.address,
          city: input.city,
          jmbg: input.jmbg,
          idCardNumber: input.idCardNumber,
          accountNumber: input.accountNumber,
          bankName: input.bankName,
          hireDate: input.hireDate,
          hourlyRate: input.hourlyRate,
          dailyRate: input.dailyRate,
          monthlySalary: input.monthlySalary,
          note: input.note,
          status: input.status,
        },
      });
    }

    return prisma.employee.create({
      data: {
        code: input.code,
        firstName: input.firstName,
        lastName: input.lastName,
        positionId: input.positionId ?? null,
        employmentType: input.employmentType,
        phone: input.phone,
        email: input.email,
        birthDate: input.birthDate,
        address: input.address,
        city: input.city,
        jmbg: input.jmbg,
        idCardNumber: input.idCardNumber,
        accountNumber: input.accountNumber,
        bankName: input.bankName,
        hireDate: input.hireDate,
        hourlyRate: input.hourlyRate,
        dailyRate: input.dailyRate,
        monthlySalary: input.monthlySalary,
        note: input.note,
        status: input.status,
      },
    });
  },
  remove(id: string) {
    return prisma.employee.delete({ where: { id } });
  },
};

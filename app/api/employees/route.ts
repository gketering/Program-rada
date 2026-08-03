import { NextResponse } from "next/server";
import { EmployeeEmploymentType, RecordStatus } from "@prisma/client";
import { employeesRepository } from "@/lib/db/repositories";

function mapEmploymentType(value: string): EmployeeEmploymentType {
  if (value === "Honorarno") return EmployeeEmploymentType.CONTRACT;
  if (value === "Sezonski") return EmployeeEmploymentType.SEASONAL;
  return EmployeeEmploymentType.FULL_TIME;
}

export async function GET() {
  const employees = await employeesRepository.list();
  return NextResponse.json(employees);
}

export async function POST(request: Request) {
  const body = await request.json();
  const employee = await employeesRepository.upsert({
    code: body.code,
    firstName: body.firstName,
    lastName: body.lastName,
    positionId: body.positionId ?? null,
    employmentType: mapEmploymentType(body.employmentType),
    phone: body.phone,
    email: body.email,
    birthDate: body.birthDate ? new Date(body.birthDate) : null,
    address: body.address,
    city: body.city,
    jmbg: body.jmbg,
    idCardNumber: body.idCardNumber,
    accountNumber: body.accountNumber,
    bankName: body.bankName,
    hireDate: body.hireDate ? new Date(body.hireDate) : null,
    hourlyRate: body.hourlyRate,
    dailyRate: body.dailyRate,
    monthlySalary: body.monthlySalary,
    note: body.note,
    status: body.status === "Neaktivan" ? RecordStatus.INACTIVE : RecordStatus.ACTIVE,
  });

  return NextResponse.json(employee, { status: 201 });
}

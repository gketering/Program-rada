import { NextResponse } from "next/server";
import { employeesRepository } from "@/lib/db/repositories";

function mapEmploymentType(value: string) {
  if (value === "Honorarno") return "CONTRACT" as const;
  if (value === "Sezonski") return "SEASONAL" as const;
  return "FULL_TIME" as const;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const employee = await employeesRepository.getById(id);

  if (!employee) return NextResponse.json({ message: "Zaposleni nije pronadjen." }, { status: 404 });
  return NextResponse.json(employee);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();

  const employee = await employeesRepository.upsert({
    id,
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
    status: body.status === "Neaktivan" ? ("INACTIVE" as const) : ("ACTIVE" as const),
  });

  return NextResponse.json(employee);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await employeesRepository.remove(id);
  return NextResponse.json({ ok: true });
}

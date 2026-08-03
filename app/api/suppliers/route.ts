import { NextResponse } from "next/server";
import { RecordStatus } from "@prisma/client";
import { suppliersRepository } from "@/lib/db/repositories";

export async function GET() {
  const suppliers = await suppliersRepository.list();
  return NextResponse.json(suppliers);
}

export async function POST(request: Request) {
  const body = await request.json();
  const supplier = await suppliersRepository.upsert({
    code: body.code,
    name: body.name,
    city: body.city,
    contactPerson: body.contactPerson,
    phone: body.phone,
    email: body.email,
    address: body.address,
    postalCode: body.postalCode,
    jib: body.jib,
    pdvNumber: body.pdvNumber,
    accountNumber: body.accountNumber,
    bankName: body.bankName,
    website: body.website,
    note: body.note,
    status: body.status === "Neaktivan" ? RecordStatus.INACTIVE : RecordStatus.ACTIVE,
  });

  return NextResponse.json(supplier, { status: 201 });
}

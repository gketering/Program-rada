import { NextResponse } from "next/server";
import { RecordStatus } from "@prisma/client";
import { suppliersRepository } from "@/lib/db/repositories";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supplier = await suppliersRepository.getById(id);

  if (!supplier) return NextResponse.json({ message: "Dobavljac nije pronadjen." }, { status: 404 });
  return NextResponse.json(supplier);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();

  const supplier = await suppliersRepository.upsert({
    id,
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

  return NextResponse.json(supplier);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await suppliersRepository.remove(id);
  return NextResponse.json({ ok: true });
}

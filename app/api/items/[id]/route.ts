import { NextResponse } from "next/server";
import { RecordStatus } from "@prisma/client";
import { itemsRepository } from "@/lib/db/repositories";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const item = await itemsRepository.getById(id);

  if (!item) return NextResponse.json({ message: "Artikal nije pronadjen." }, { status: 404 });
  return NextResponse.json(item);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();

  const item = await itemsRepository.upsert({
    id,
    code: body.code,
    name: body.name,
    unit: body.unit,
    groupId: body.groupId ?? null,
    purchasePrice: body.purchasePrice,
    taxRate: body.taxRate,
    minimumStock: body.minimumStock,
    preferredSupplierId: body.preferredSupplierId ?? null,
    note: body.note,
    status: body.status === "Neaktivan" ? RecordStatus.INACTIVE : RecordStatus.ACTIVE,
  });

  return NextResponse.json(item);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await itemsRepository.remove(id);
  return NextResponse.json({ ok: true });
}

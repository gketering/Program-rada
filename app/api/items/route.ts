import { NextResponse } from "next/server";
import { RecordStatus } from "@prisma/client";
import { itemsRepository } from "@/lib/db/repositories";

export async function GET() {
  const items = await itemsRepository.list();
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const body = await request.json();

  const item = await itemsRepository.upsert({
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

  return NextResponse.json(item, { status: 201 });
}

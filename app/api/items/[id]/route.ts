import { NextResponse } from "next/server";
import { RecordStatus } from "@prisma/client";
import { itemsRepository } from "@/lib/db/repositories";
import { calculateItemPricing } from "@/lib/item-packaging";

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

  const pricing = calculateItemPricing({
    baseUnit: body.unit,
    packageQuantity: Number(body.packageQuantity ?? 1),
    packageUnit: body.packageUnit ?? body.unit,
    packagePrice: Number(body.packagePrice ?? body.purchasePrice ?? 0),
    netQuantity: body.netQuantity == null || body.netQuantity === "" ? null : Number(body.netQuantity),
    netUnit: body.netUnit ?? null,
  });

  if (!pricing) {
    return NextResponse.json({ message: "Neispravno pakovanje ili jedinice artikla." }, { status: 400 });
  }

  const item = await itemsRepository.upsert({
    id,
    code: body.code,
    name: body.name,
    unit: pricing.baseUnit,
    packageQuantity: pricing.packageQuantity,
    packageUnit: pricing.packageUnit,
    packagePrice: pricing.packagePrice,
    netQuantity: pricing.netQuantity,
    netUnit: pricing.netUnit,
    groupId: body.groupId ?? null,
    purchasePrice: pricing.purchasePricePerBaseUnit,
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

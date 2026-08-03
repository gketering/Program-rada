import { NextResponse } from "next/server";
import { z } from "zod";
import { clientsRepository } from "@/lib/db/repositories/clients-repository";

const clientSchema = z.object({
  name: z.string().trim().min(1, "Naziv klijenta je obavezan."),
  company: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  email: z.string().email("Email nije validan.").or(z.literal("")),
  status: z.enum(["Aktivan", "Lead", "Neaktivan"]),
  vip: z.boolean(),
  tags: z.array(z.string()).default([]),
  notes: z.string().optional().default(""),
  revenue: z.number().min(0).default(0),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const client = await clientsRepository.getById(id);

  if (!client) {
    return NextResponse.json({ message: "Klijent nije pronađen." }, { status: 404 });
  }

  return NextResponse.json(client);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = clientSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Neispravni podaci.", issues: parsed.error.issues }, { status: 400 });
  }

  const client = await clientsRepository.update({ id, ...parsed.data });
  return NextResponse.json(client);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await clientsRepository.remove(id);
  return NextResponse.json({ ok: true });
}

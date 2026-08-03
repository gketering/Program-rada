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

export async function GET() {
  const clients = await clientsRepository.list();
  return NextResponse.json(clients);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = clientSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Neispravni podaci.", issues: parsed.error.issues }, { status: 400 });
  }

  const client = await clientsRepository.create(parsed.data);
  return NextResponse.json(client, { status: 201 });
}

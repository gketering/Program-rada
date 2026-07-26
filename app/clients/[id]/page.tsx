import { notFound } from "next/navigation";
import { ClientProfile } from "@/components/clients/ClientProfile";
import { AppShell } from "@/components/layout/app-shell";
import { clients } from "@/data/clients";

export default async function ClientDetailsPage({
  params,
}: PageProps<"/clients/[id]">) {
  const { id } = await params;
  const client = clients.find((item) => item.id === id);
  if (!client) notFound();

  return <AppShell><ClientProfile client={client} /></AppShell>;
}

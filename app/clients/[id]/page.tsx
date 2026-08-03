import { notFound } from "next/navigation";
import { ClientProfile } from "@/components/clients/ClientProfile";
import { AppShell } from "@/components/layout/app-shell";
import { clientsRepository } from "@/lib/db/repositories";
import { unstable_noStore as noStore } from "next/cache";

export default async function ClientDetailsPage({
  params,
}: PageProps<"/clients/[id]">) {
  noStore();
  const { id } = await params;
  const client = await clientsRepository.getById(id);
  if (!client) notFound();

  return <AppShell><ClientProfile client={client} /></AppShell>;
}

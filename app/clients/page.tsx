import { ClientsDirectory } from "@/components/clients/ClientsDirectory";
import { AppShell } from "@/components/layout/app-shell";
import { clients } from "@/data/clients";

export default function ClientsPage() {
  return <AppShell><ClientsDirectory clients={clients} /></AppShell>;
}

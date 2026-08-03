import { PageHeader } from "@/components/common/PageHeader";
import { EventForm } from "@/components/events/EventForm";
import { AppShell } from "@/components/layout/app-shell";
import { eventsRepository } from "@/lib/db/repositories";
import { unstable_noStore as noStore } from "next/cache";

export default async function NewEventPage() {
  noStore();
  const [clients, menuOptions] = await Promise.all([
    eventsRepository.listClientOptions(),
    eventsRepository.listMenuOptions(),
  ]);

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader title="Novi događaj" description="Kreiranje novog događaja i operativnog plana." />
        <EventForm clients={clients} menuOptions={menuOptions} />
      </div>
    </AppShell>
  );
}

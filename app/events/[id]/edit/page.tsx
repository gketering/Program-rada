import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/common/PageHeader";
import { EventForm } from "@/components/events/EventForm";
import { eventsRepository } from "@/lib/db/repositories";
import { unstable_noStore as noStore } from "next/cache";

export default async function EditEventPage({
  params,
}: PageProps<"/events/[id]/edit">) {
  noStore();
  const { id } = await params;
  const [event, clients, menuOptions] = await Promise.all([
    eventsRepository.getById(id),
    eventsRepository.listClientOptions(),
    eventsRepository.listMenuOptions(),
  ]);

  if (!event) {
    notFound();
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader title="Izmjena događaja" description="Ažuriraj podatke i sačuvaj promjene." />
        <EventForm event={event} clients={clients} menuOptions={menuOptions} />
      </div>
    </AppShell>
  );
}

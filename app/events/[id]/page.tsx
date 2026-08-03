import { notFound } from "next/navigation";
import { EventWorkspace } from "@/components/events/details/EventWorkspace";
import { AppShell } from "@/components/layout/app-shell";
import { eventsRepository } from "@/lib/db/repositories";
import { unstable_noStore as noStore } from "next/cache";

export default async function EventDetailsPage({
  params,
  searchParams,
}: PageProps<"/events/[id]"> & { searchParams: Promise<{ toast?: "deleted" | "updated" | "created" }> }) {
  noStore();
  const { id } = await params;
  const query = await searchParams;
  const event = await eventsRepository.getById(id);

  if (!event) {
    notFound();
  }

  return (
    <AppShell>
      <EventWorkspace event={event} toast={query.toast} />
    </AppShell>
  );
}

import { EventWorkspace } from "@/components/events/details/EventWorkspace";
import { AppShell } from "@/components/layout/app-shell";

export default async function EventDetailsPage({
  params,
}: PageProps<"/events/[id]">) {
  const { id } = await params;

  return (
    <AppShell>
      <EventWorkspace eventId={id} />
    </AppShell>
  );
}

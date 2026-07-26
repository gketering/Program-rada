import { EventWizard } from "@/components/events/wizard/EventWizard";
import { AppShell } from "@/components/layout/app-shell";

export default function NewEventPage() {
  return (
    <AppShell>
      <EventWizard />
    </AppShell>
  );
}

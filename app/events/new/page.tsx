import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/common/PageHeader";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function NewEventPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Novi događaj"
          description="Unesi podatke o novom događaju."
        />
      </div>
      <div className="rounded-xl border bg-white p-6">
  <h2 className="mb-6 text-xl font-semibold">
    Osnovni podaci
  </h2>
</div>
<div className="space-y-2">
  <div className="space-y-2">
  <Label htmlFor="event-name">Naziv događaja</Label>
  <Input
    id="event-name"
    placeholder="Npr. Svadba - Marko i Ana"
  />
</div>

<div className="space-y-2 mt-4">
  <Label htmlFor="event-date">Datum događaja</Label>
  <Input
    id="event-date"
    type="date"
  />
</div>

  <Input placeholder="Npr. Svadba - Marko i Ana" />
</div>
    </AppShell>
  );
}
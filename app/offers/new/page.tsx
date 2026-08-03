import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/common/PageHeader";
import { OfferForm } from "@/components/offers/OfferForm";
import { offersRepository } from "@/lib/db/repositories";

export default async function NewOfferPage() {
  const [clients, events] = await Promise.all([
    offersRepository.listClientOptions(),
    offersRepository.listEventOptions(),
  ]);

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Nova ponuda"
          description="Kreirajte profesionalnu ponudu povezanu sa klijentom i događajem."
        />
        <OfferForm clients={clients} events={events} />
      </div>
    </AppShell>
  );
}

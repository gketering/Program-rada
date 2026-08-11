import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/common/PageHeader";
import { OfferNotFound } from "@/components/offers/OfferNotFound";
import { OfferForm } from "@/components/offers/OfferForm";
import { offersRepository } from "@/lib/db/repositories";

export default async function EditOfferPage({ params }: PageProps<"/offers/[id]/edit">) {
  const { id } = await params;

  const [offer, clients, events, menus] = await Promise.all([
    offersRepository.getById(id),
    offersRepository.listClientOptions(),
    offersRepository.listEventOptions(),
    offersRepository.listActiveMenuOptions(),
  ]);

  if (!offer) {
    return (
      <AppShell>
        <OfferNotFound />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title={`Izmjena ponude ${offer.number}`}
          description="Ažurirajte stavke i iznose ponude."
        />
        <OfferForm clients={clients} events={events} menus={menus} mode="edit" initialOffer={offer} />
      </div>
    </AppShell>
  );
}

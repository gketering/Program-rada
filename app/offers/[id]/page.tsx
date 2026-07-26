import { AppShell } from "@/components/layout/app-shell";
import { OfferDetailsResolver } from "@/components/offers/OfferDetailsResolver";
import { dishes } from "@/data/dishes";
import { cateringMenus } from "@/data/menus";

export default async function OfferDetailsPage({ params }: PageProps<"/offers/[id]">) {
  const { id } = await params;
  return <AppShell><OfferDetailsResolver id={id} menus={cateringMenus} recipes={dishes} /></AppShell>;
}

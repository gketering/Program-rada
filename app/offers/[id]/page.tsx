import { AppShell } from "@/components/layout/app-shell";
import { OfferNotFound } from "@/components/offers/OfferNotFound";
import { OfferDetailsView } from "@/components/offers/OfferDetailsView";
import { offersRepository } from "@/lib/db/repositories";
import type { Offer } from "@/types/offer";

export default async function OfferDetailsPage({ params }: PageProps<"/offers/[id]">) {
  const { id } = await params;
  const offer = await offersRepository.getById(id);

  if (!offer) {
    return (
      <AppShell>
        <OfferNotFound />
      </AppShell>
    );
  }

  const pdfOffer: Offer = {
    id: offer.id,
    number: offer.number,
    type: "Catering",
    status: offer.status === "Nacrt"
      ? "Draft"
      : offer.status === "Poslano"
        ? "Sent"
        : offer.status === "Prihvaćeno"
          ? "Accepted"
          : offer.status === "Odbijeno"
            ? "Rejected"
            : "Cancelled",
    client: offer.clientName,
    contactPerson: "",
    date: offer.date,
    location: offer.eventName,
    menuId: offer.selectedMenus[0]?.menuId ?? "",
    guestCount: offer.guestCount,
    recipeOverrides: [],
    selectedMenusSnapshot: offer.selectedMenus.map((menu) => ({
      menuId: menu.menuId,
      menuName: menu.menuName,
      menuType: menu.menuType,
      guestCount: menu.guestCount,
      pricePerGuest: menu.pricePerGuest,
      total: menu.total,
      recipes: menu.recipes.map((recipe) => ({
        recipeId: recipe.recipeId,
        name: recipe.name,
        category: recipe.category,
        displayOrder: recipe.displayOrder,
      })),
    })),
    beverageTotal: offer.items.filter((item) => item.section === "DRINKS").reduce((sum, item) => sum + item.total, 0),
    services: offer.items
      .filter((item) => item.section === "WAITERS" || item.section === "EQUIPMENT" || item.section === "TRANSPORT")
      .map((item) => ({
        id: item.id,
        type: item.section === "WAITERS" ? "Waiters" : item.section === "EQUIPMENT" ? "Inventory" : "Transport",
        description: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    discount: offer.discount,
    advance: offer.advanceSuggestion,
    notes: offer.notes,
    revisions: [],
  };

  const menuFoodTotal = offer.selectedMenus.reduce((sum, menu) => sum + menu.total, 0);
  const foodLineItemsTotal = offer.items
    .filter((item) => item.section === "FOOD")
    .reduce((sum, item) => sum + item.total, 0);
  const foodTotal = Number((menuFoodTotal + foodLineItemsTotal).toFixed(2));
  const beverageTotal = offer.items
    .filter((item) => item.section === "DRINKS")
    .reduce((sum, item) => sum + item.total, 0);
  const serviceTotal = offer.items
    .filter((item) => item.section === "WAITERS" || item.section === "EQUIPMENT" || item.section === "TRANSPORT")
    .reduce((sum, item) => sum + item.total, 0);

  const pdfSummary = {
    foodTotal,
    beverageTotal,
    serviceTotal,
    subtotal: offer.subtotal,
    discount: offer.discount,
    total: offer.total,
    advance: offer.advanceSuggestion,
    remaining: offer.remaining,
  };

  return (
    <AppShell>
      <OfferDetailsView offer={offer} pdfOffer={pdfOffer} pdfSummary={pdfSummary} />
    </AppShell>
  );
}

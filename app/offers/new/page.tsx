import { AppShell } from "@/components/layout/app-shell";
import { OfferEditor } from "@/components/offers/OfferEditor";
import { dishes } from "@/data/dishes";
import { cateringMenus } from "@/data/menus";

export default function NewOfferPage() {
  return <AppShell><OfferEditor menus={cateringMenus} recipes={dishes} /></AppShell>;
}

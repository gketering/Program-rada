import { AppShell } from "@/components/layout/app-shell";
import { OffersDirectory } from "@/components/offers/OffersDirectory";
import { dishes } from "@/data/dishes";
import { cateringMenus } from "@/data/menus";
import { offers } from "@/data/offers";

export default function OffersPage() {
  return <AppShell><OffersDirectory offers={offers} menus={cateringMenus} recipes={dishes} /></AppShell>;
}

import { MenusDirectory } from "@/components/menus/MenusDirectory";
import { AppShell } from "@/components/layout/app-shell";
import { dishes } from "@/data/dishes";
import { cateringMenus } from "@/data/menus";

export default function MenusPage() {
  return <AppShell><MenusDirectory menus={cateringMenus} recipes={dishes} /></AppShell>;
}

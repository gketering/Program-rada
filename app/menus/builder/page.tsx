import { MenuBuilder } from "@/components/menus/MenuBuilder";
import { AppShell } from "@/components/layout/app-shell";
import { dishes } from "@/data/dishes";

export default function MenuBuilderPage() {
  return <AppShell><MenuBuilder dishes={dishes} /></AppShell>;
}

import { AppShell } from "@/components/layout/app-shell";
import { MenusDirectory } from "@/components/menus/MenusDirectory";
import { menusRepository } from "@/lib/db/repositories/menus-repository";

export default async function MenusPage() {
  const menus = await menusRepository.list();

  return (
    <AppShell>
      <MenusDirectory menus={menus} />
    </AppShell>
  );
}

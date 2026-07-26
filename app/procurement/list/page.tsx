import { ShoppingList } from "@/components/procurement/ShoppingList";
import { AppShell } from "@/components/layout/app-shell";
import { formatLongBosnianDate } from "@/components/dashboard/date";
import { shoppingItems } from "@/data/procurement";

export default async function ShoppingListPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  return (
    <AppShell>
      <ShoppingList
        items={shoppingItems}
        date={formatLongBosnianDate(new Date())}
        initialCategory={category}
      />
    </AppShell>
  );
}

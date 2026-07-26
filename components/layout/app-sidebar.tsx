"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Banknote, BookOpen, Building2, CalendarDays, Car, ChefHat,
  ClipboardList, ContactRound, CreditCard, Factory, FileInput, FileText,
  HandCoins, LayoutDashboard, Package, PackageSearch, Route, Settings,
  ShoppingBasket, Users, UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type NavigationItem = {
  title: string;
  icon: LucideIcon;
  href: string;
};

const navigationGroups: Array<{ label: string; items: NavigationItem[] }> = [
  {
    label: "Catering",
    items: [
      { title: "Kontrolna tabla", icon: LayoutDashboard, href: "/" },
      { title: "Događaji", icon: CalendarDays, href: "/events" },
      { title: "Klijenti", icon: Users, href: "/clients" },
      { title: "Ponude", icon: FileText, href: "/offers" },
      { title: "Meniji", icon: ChefHat, href: "/menus" },
      { title: "Proizvodnja", icon: Factory, href: "/production" },
      { title: "Finansije", icon: HandCoins, href: "/finance" },
      { title: "Izveštaji", icon: Banknote, href: "/finance/reports" },
    ],
  },
  {
    label: "Obroci",
    items: [
      { title: "Kontrolna tabla", icon: LayoutDashboard, href: "/meals" },
      { title: "Firme", icon: Building2, href: "/meals/companies" },
      { title: "Dnevne narudžbe", icon: ClipboardList, href: "/meals/orders" },
      { title: "Jelovnici", icon: ChefHat, href: "/meals/menus" },
      { title: "Proizvodnja", icon: Factory, href: "/meals/production" },
      { title: "Dostava", icon: Route, href: "/meals/delivery" },
      { title: "Fakturisanje", icon: CreditCard, href: "/meals/invoicing" },
      { title: "Naplata", icon: HandCoins, href: "/meals/collections" },
      { title: "Finansije", icon: Banknote, href: "/meals/finance" },
    ],
  },
  {
    label: "Zajednički moduli",
    items: [
      { title: "Recepture", icon: BookOpen, href: "/recipes" },
      { title: "Namirnice", icon: PackageSearch, href: "/ingredients" },
      { title: "Inventar", icon: Package, href: "/inventory" },
      { title: "Nabavka", icon: ShoppingBasket, href: "/procurement" },
      { title: "Ulazni dokumenti", icon: FileInput, href: "/incoming-documents" },
      { title: "Dobavljači", icon: ContactRound, href: "/suppliers" },
      { title: "Zaposleni", icon: Users, href: "/employees" },
      { title: "Vozila", icon: Car, href: "/vehicles" },
      { title: "Podešavanja", icon: Settings, href: "/settings" },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  return (
    <Sidebar collapsible="offcanvas" className="border-r border-slate-200 bg-white">
      <SidebarHeader className="h-24 shrink-0 justify-center px-7">
        <div className="flex items-center gap-3">
          <div className="font-serif text-[40px] font-semibold leading-none text-slate-950">G</div>
          <div><p className="text-sm font-semibold text-slate-950">Gatarić OS</p><p className="mt-0.5 text-[11px] text-slate-400">Poslovne jedinice</p></div>
        </div>
      </SidebarHeader>
      <SidebarContent className="px-3 pb-3">
        {navigationGroups.map((group) => (
          <SidebarGroup key={group.label} className="p-0 pb-5">
            <SidebarGroupLabel className="mb-1 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => {
                  const active = item.href !== "#" && (
                    item.href === "/"
                      ? pathname === "/"
                      : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`) ||
                        (item.href === "/offers" && pathname.startsWith("/ponude/"))
                  );
                  return (
                    <SidebarMenuItem key={`${group.label}-${item.title}`}>
                      <SidebarMenuButton render={<Link href={item.href} />} isActive={active} size="lg" className="h-10 gap-3 rounded-xl px-4 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-950 data-active:bg-violet-50 data-active:font-semibold data-active:text-violet-700 [&_svg]:size-[18px]">
                        <item.icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="shrink-0 border-t border-slate-100 p-4">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <span className="relative flex size-10 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
            AG
            <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">Aleksa</p>
            <p className="mt-0.5 truncate text-xs text-slate-500">Gatarić OS</p>
          </div>
          <UtensilsCrossed className="size-4 text-slate-400" />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

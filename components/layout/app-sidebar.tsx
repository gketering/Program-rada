"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  Banknote, BookOpen, Building2, CalendarDays, ChefHat,
  ContactRound, CreditCard, Factory, FileInput, FileText,
  HandCoins, LayoutDashboard, Package, PackageSearch, Settings,
  ShoppingBasket, Users, UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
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
      { title: "Jelovnici", icon: ChefHat, href: "/meals/menus" },
      { title: "Fakturisanje", icon: CreditCard, href: "/meals/invoicing" },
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
      { title: "Podešavanja", icon: Settings, href: "/settings" },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { isMobile, openMobile, setOpenMobile } = useSidebar();

  useEffect(() => {
    if (isMobile && openMobile) {
      setOpenMobile(false);
    }
  }, [isMobile, openMobile, pathname, setOpenMobile]);

  return (
    <Sidebar collapsible="offcanvas" className="border-r border-slate-800 bg-slate-950">
      <SidebarHeader className="shrink-0 justify-center px-7 pt-6 pb-8">
        <Link href="/" aria-label="Kontrolna tabla" className="mx-auto block w-full" onClick={() => isMobile && setOpenMobile(false)}>
          <Image
            src="/brand/gataric-ketering-logo.png"
            alt="Gatarić ketering"
            width={140}
            height={140}
            className="mx-auto h-auto w-full max-w-[140px]"
            priority
          />
        </Link>
      </SidebarHeader>
      <SidebarContent className="px-3 pb-3">
        {navigationGroups.map((group) => (
          <SidebarGroup key={group.label} className="p-0 pb-5">
            <SidebarGroupLabel className="mb-1 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-200">{group.label}</SidebarGroupLabel>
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
                      <SidebarMenuButton render={<Link href={item.href} />} onClick={() => isMobile && setOpenMobile(false)} isActive={active} size="lg" className="h-10 gap-3 rounded-xl px-4 text-sm text-white hover:bg-slate-800 hover:text-white data-active:bg-violet-700 data-active:font-semibold data-active:text-white [&_svg]:size-[18px] [&_svg]:text-slate-100 data-active:[&_svg]:text-white">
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
      <SidebarFooter className="shrink-0 border-t border-slate-800 p-4">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <span className="relative flex size-10 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-white">
            AG
            <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-slate-900 bg-emerald-400" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">Aleksa</p>
            <p className="mt-0.5 truncate text-xs text-slate-200">Gatarić OS</p>
          </div>
          <UtensilsCrossed className="size-4 text-slate-100" />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

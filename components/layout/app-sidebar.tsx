"use client";

import {
  CalendarDays,
  ChartNoAxesCombined,
  ChefHat,
  ClipboardList,
  HandCoins,
  LayoutDashboard,
  Package,
  Settings,
  Store,
  Truck,
  Users,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const mainNavigation = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Događaji",
    icon: CalendarDays,
  },
  {
    title: "Klijenti",
    icon: Users,
  },
  {
    title: "Meniji",
    icon: ChefHat,
  },
  {
    title: "Nabavka",
    icon: Package,
  },
  {
    title: "Magacin",
    icon: Store,
  },
  {
    title: "Zadaci",
    icon: ClipboardList,
  },
  {
    title: "Oprema",
    icon: Truck,
  },
  {
    title: "Finansije",
    icon: HandCoins,
  },
  {
    title: "Izvještaji",
    icon: ChartNoAxesCombined,
  },
];

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
            <ChefHat className="size-5" />
          </div>

          <div className="grid flex-1 text-left leading-tight">
            <span className="truncate font-semibold">Gatarić OS</span>
            <span className="truncate text-xs text-sidebar-foreground/60">
              Catering upravljanje
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Poslovanje</SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavigation.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton tooltip={item.title}>
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Postavke">
              <Settings />
              <span>Postavke</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
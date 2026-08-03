"use client";

import Link from "next/link";
import { ReactNode, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarDays,
  ChefHat,
  Home,
  LogOut,
  Menu,
  Plus,
  Search,
  UtensilsCrossed,
  UserRound,
} from "lucide-react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const mobileNav = [
  { label: "Početna", href: "/", icon: Home },
  { label: "Događaji", href: "/events", icon: CalendarDays },
  { label: "Obroci", href: "/meals", icon: UtensilsCrossed },
  { label: "Profil", href: "#", icon: UserRound },
];

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <SidebarProvider className="[--sidebar-width:14rem] w-full overflow-x-hidden bg-slate-50">
      <AppSidebar />
      <SidebarInset className="min-w-0 w-full overflow-x-hidden bg-slate-50">
        <header className={pathname === "/" ? "hidden" : "sticky top-0 z-30 hidden h-16 items-center justify-between bg-slate-50/95 px-8 backdrop-blur lg:flex"}>
          <div className="flex items-center gap-3">
            <SidebarTrigger />
            <button className="flex h-10 min-w-80 items-center gap-3 rounded-xl bg-card px-3.5 text-sm text-muted-foreground ring-1 ring-foreground/8 transition-colors hover:bg-muted/50">
              <Search className="size-4" />
              <span>Pretraži klijente, događaje...</span>
              <kbd className="ml-auto rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium">Ctrl K</kbd>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" aria-label="Obavještenja">
              <Bell className="size-4" />
            </Button>
            <Button
  nativeButton={false}
  render={<Link href="/events/new" />}
>
  <Plus className="size-4" />
  Novi događaj
</Button>
          </div>
        </header>

        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/94 px-3 backdrop-blur sm:px-4 lg:hidden">
          <div className="flex items-center gap-3">
            <SidebarTrigger className="size-9" aria-label="Otvori meni">
              <Menu className="size-5" />
            </SidebarTrigger>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <ChefHat className="size-4" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold">Gatarić OS</p>
                <p className="text-[11px] text-muted-foreground">Komandni centar</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Dialog open={mobileSearchOpen} onOpenChange={setMobileSearchOpen}>
              <DialogTrigger
                render={<Button variant="ghost" size="icon" className="size-10" aria-label="Pretraga" />}
              >
                <Search className="size-5" />
              </DialogTrigger>
              <DialogContent
                showCloseButton={false}
                className="top-0 left-0 h-auto max-w-none translate-x-0 translate-y-0 rounded-none border-b p-4"
              >
                <DialogHeader>
                  <DialogTitle>Pretraga</DialogTitle>
                  <DialogDescription>Pretraži klijente, događaje i dokumente.</DialogDescription>
                </DialogHeader>
                <div className="flex items-center gap-2">
                  <Search className="size-4 text-muted-foreground" />
                  <Input autoFocus placeholder="Pretraži klijente, događaje..." aria-label="Pretraga" />
                </div>
              </DialogContent>
            </Dialog>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" size="icon" className="size-10" aria-label="Korisnički meni" />}
              >
                <UserRound className="size-5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="w-44">
                <DropdownMenuLabel>Aleksa</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/logout" />}>
                  <LogOut className="size-4" />
                  Odjava
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className={`min-h-[calc(100vh-4rem)] w-full min-w-0 px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12 ${pathname === "/" ? "lg:pt-8" : "lg:pt-3"}`}>
          <div className="mx-auto w-full min-w-0 max-w-[1600px]">{children}</div>
        </main>

        <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/96 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur lg:hidden">
          <div className="relative mx-auto grid max-w-md grid-cols-5 items-end">
            {mobileNav.slice(0, 2).map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link key={item.label} href={item.href} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium ${active ? "text-primary" : "text-muted-foreground"}`}>
                  <item.icon className="size-5" />{item.label}
                </Link>
              );
            })}
            <Link href="/events/new" className="mx-auto -mt-7 flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm" aria-label="Novi događaj">
              <Plus className="size-6" />
            </Link>
            {mobileNav.slice(2).map((item) => (
              <Link key={item.label} href={item.href} className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-muted-foreground">
                <item.icon className="size-5" />{item.label}
              </Link>
            ))}
          </div>
        </nav>
      </SidebarInset>
    </SidebarProvider>
  );
}

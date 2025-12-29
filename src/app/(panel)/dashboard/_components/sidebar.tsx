"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Banknote, CalendarCheck2, Folder, List, Settings } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import SidebarLinkDashboard from "./sidebar-link";

const SidebarDashboard = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen w-full">
      <div
        className={cn("flex flex-1 flex-col transition-all duration-300", {
          "md:ml-20": !isCollapsed,
          "md:mr-64": isCollapsed,
        })}
      >
        <header
          className={cn(
            "flex items-center justify-between border-b px-4 md:hidden md:px-6",
            "sticky top-0 z-10 h-14 bg-white",
          )}
        >
          <Sheet>
            <div className="flex items-center gap-4">
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden">
                  <List className="h-5 w-5" />
                </Button>
              </SheetTrigger>

              <h1 className="text-base font-semibold md:text-lg">
                Menu OdontoPRO
              </h1>
            </div>
            <SheetContent side="right" className="text-black sm:max-w-xs">
              <SheetTitle className="font-bold">OdontoPRO</SheetTitle>
              <SheetDescription>Meu administrativo</SheetDescription>

              <nav className="grid gap-2 pt-5 text-base">
                <SidebarLinkDashboard
                  href="/dashboard"
                  label="Agendamento"
                  pathname={pathname}
                  isCollapsed={isCollapsed}
                  icon={<CalendarCheck2 className="h-6 w-6" />}
                />

                <SidebarLinkDashboard
                  href="/dashboard/services"
                  label="Serviços"
                  pathname={pathname}
                  isCollapsed={isCollapsed}
                  icon={<Folder className="h-6 w-6" />}
                />

                <SidebarLinkDashboard
                  href="/dashboard/profile"
                  label="Meu perfil"
                  pathname={pathname}
                  isCollapsed={isCollapsed}
                  icon={<Settings className="h-6 w-6" />}
                />
                <SidebarLinkDashboard
                  href="/dashboard/plans"
                  label="Planos"
                  pathname={pathname}
                  isCollapsed={isCollapsed}
                  icon={<Banknote className="h-6 w-6" />}
                />
              </nav>
            </SheetContent>
          </Sheet>
        </header>

        <main className="flex-1 px-2 py-4 md:p-6">{children}</main>
      </div>
    </div>
  );
};

export default SidebarDashboard;

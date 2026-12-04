"use client";

import {
  Banknote,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Folder,
  List,
  Settings,
} from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import logoImg from "../../../../../public/logo-odonto.png";
import SidebarLinkDashboard from "./sidebar-link";

const SidebarDashboard = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen w-full">
      <aside
        className={cn(
          "flex flex-col border-r bg-background transition-all",
          "h-full p-4 duration-300",
          {
            "w-20": isCollapsed,
            "w-64": !isCollapsed,
            "hidden md:fixed md:flex": true,
          },
        )}
      >
        <div className="mb-6 mt-4">
          {!isCollapsed && (
            <Image
              src={logoImg}
              alt="Logo do OdontoPRO"
              priority
              quality={100}
            />
          )}
        </div>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label={isCollapsed ? "Expandir menu" : "Recolher menu"}
                className="mb-2 self-end bg-gray-100 text-zinc-900 hover:bg-gray-50"
                onClick={() => setIsCollapsed(!isCollapsed)}
              >
                {!isCollapsed ? (
                  <ChevronLeft className="h-12 w-12" />
                ) : (
                  <ChevronRight className="h-12 w-12" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent className="bg-blue-600 text-white">
              <p>{isCollapsed ? "Expandir menu" : "Recolher menu"}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {isCollapsed && (
          <nav className="mt-2 flex flex-col gap-1 overflow-hidden">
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
        )}

        <Collapsible open={!isCollapsed}>
          <CollapsibleContent>
            <nav className="flex flex-col gap-1 overflow-hidden">
              <span className="mt-1 text-sm font-medium uppercase text-gray-400">
                Painel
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
              </span>

              <span className="mt-1 text-sm font-medium uppercase text-gray-400">
                Configurações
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
              </span>
            </nav>
          </CollapsibleContent>
        </Collapsible>
      </aside>

      <div
        className={cn("flex flex-1 flex-col transition-all duration-300", {
          "md:ml-64": !isCollapsed,
          "md:ml-20": isCollapsed,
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
                <Button
                  variant="outline"
                  size="icon"
                  className="md:hidden"
                  onClick={() => setIsCollapsed(false)}
                >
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

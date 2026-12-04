import Link from "next/link";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface SidebarLinkProps {
  href: string;
  icon: React.ReactNode;
  label: string;
  pathname: string;
  isCollapsed: boolean;
}

const SidebarLinkDashboard = ({
  href,
  icon,
  label,
  pathname,
  isCollapsed,
}: SidebarLinkProps) => {
  const linkContent = (
    <div
      className={cn(
        "flex items-center gap-2 rounded-md px-3 py-2 transition-colors",
        {
          "bg-blue-500 text-white": pathname === href,
          "text-gray-700 hover:bg-gray-100": pathname !== href,
        },
      )}
    >
      <span className="h-6 w-6">{icon}</span>
      {!isCollapsed && <span>{label}</span>}
    </div>
  );

  if (isCollapsed) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Link aria-label={label} href={href}>
              {linkContent}
            </Link>
          </TooltipTrigger>
          <TooltipContent
            side="right"
            align="center"
            className="bg-blue-600 text-white"
          >
            <p>{label}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <Link href={href}>
      {linkContent}
    </Link>
  );
};

export default SidebarLinkDashboard;

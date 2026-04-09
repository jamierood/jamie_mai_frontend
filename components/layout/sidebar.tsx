"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icons } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface NavItem {
  label: string;
  href: string;
  icon: keyof typeof Icons;
}

const navItems: NavItem[] = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Submissions", href: "/submissions", icon: "submissions" },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onStartMarking?: () => void;
}

function NavLink({
  item,
  collapsed,
  isActive,
}: {
  item: NavItem;
  collapsed: boolean;
  isActive: boolean;
}) {
  const Icon = Icons[item.icon];

  const link = (
    <Link
      href={item.href}
      className={cn(
        "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        isActive
          ? "bg-sidebar-accent text-sidebar-primary"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
        collapsed && "justify-center px-0"
      )}
    >
      {/* Active rail indicator */}
      {isActive && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-full bg-sidebar-primary" />
      )}
      <Icon className="size-5 shrink-0" />
      {!collapsed && <span>{item.label}</span>}
    </Link>
  );

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <Link
              href={item.href}
              className={cn(
                "relative flex items-center justify-center gap-3 rounded-lg px-0 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            />
          }
        >
          {isActive && (
            <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-full bg-sidebar-primary" />
          )}
          <Icon className="size-5 shrink-0" />
        </TooltipTrigger>
        <TooltipContent side="right">
          <p>{item.label}</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return link;
}

function Sidebar({ collapsed, onToggle, onStartMarking }: SidebarProps) {
  const pathname = usePathname();

  const ToggleIcon = collapsed ? Icons.panelOpen : Icons.panelClose;
  const PlusIcon = Icons.plus;

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-in-out",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Top: Logo + toggle */}
      <div
        className={cn(
          "flex h-16 items-center border-b border-sidebar-border px-3",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        {!collapsed && (
          <span className="text-base font-semibold tracking-tight text-sidebar-foreground">
            Marking.ai
          </span>
        )}
        {collapsed && (
          <span className="text-base font-bold text-sidebar-primary">M</span>
        )}
        <button
          onClick={onToggle}
          className="rounded-md p-1.5 text-sidebar-foreground/50 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ToggleIcon className="size-4" />
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-1 px-3 pt-4">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            collapsed={collapsed}
            isActive={pathname === item.href}
          />
        ))}
      </nav>

      {/* Start marking button */}
      <div className="px-3 pt-4">
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  onClick={onStartMarking}
                  size="icon"
                  className="w-full"
                />
              }
            >
              <PlusIcon className="size-5" />
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Start marking</p>
            </TooltipContent>
          </Tooltip>
        ) : (
          <Button onClick={onStartMarking} className="w-full gap-2">
            <PlusIcon className="size-4" />
            Start marking
          </Button>
        )}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Monthly usage block — wide only */}
      {!collapsed && (
        <div className="border-t border-sidebar-border px-3 py-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Monthly usage</span>
              <span>18 of 30</span>
            </div>
            <Progress value={60} className="h-1.5" />
            <p className="text-[11px] text-muted-foreground">
              18 of 30 submissions used
            </p>
          </div>
        </div>
      )}

      {/* Profile block */}
      <div
        className={cn(
          "border-t border-sidebar-border",
          collapsed ? "px-2 py-3" : "px-3 py-3"
        )}
      >
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-sidebar-accent",
              collapsed && "justify-center px-0"
            )}
          >
            <Avatar className="size-8 shrink-0">
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                SM
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-sidebar-foreground">
                  Sarah Mitchell
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  s.mitchell@oakfield.academy
                </p>
              </div>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align={collapsed ? "center" : "start"}
            side="top"
            className="w-56"
          >
            <DropdownMenuItem>
              <Icons.user className="mr-2 size-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Icons.settings className="mr-2 size-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Icons.logout className="mr-2 size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}

export { Sidebar };
export type { SidebarProps };

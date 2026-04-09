"use client";

import { cn } from "@/lib/utils";
import { Icons } from "@/lib/icons";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { IconButton } from "@/components/ui/icon-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TopBarProps {
  title: string | React.ReactNode;
  description?: string;
  actions?: React.ReactNode;
  onAssistantOpen?: () => void;
  className?: string;
}

function TopBar({
  title,
  description,
  actions,
  onAssistantOpen,
  className,
}: TopBarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border bg-background px-6",
        className
      )}
    >
      {/* Left: Title area */}
      <div className="min-w-0 flex-1">
        {typeof title === "string" ? (
          <h1 className="text-lg font-semibold text-foreground">{title}</h1>
        ) : (
          title
        )}
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>

      {/* Right: Actions + assistant + avatar */}
      <div className="flex items-center gap-2">
        {actions}

        <IconButton
          icon={Icons.ai}
          label="Open assistant"
          variant="ghost"
          size="md"
          onClick={onAssistantOpen}
        />

        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                SM
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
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
    </header>
  );
}

export { TopBar };
export type { TopBarProps };

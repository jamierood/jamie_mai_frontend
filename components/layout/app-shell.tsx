"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";

const SIDEBAR_STORAGE_KEY = "marking-ai-sidebar-collapsed";

interface AppShellProps {
  children: React.ReactNode;
  rightRail?: React.ReactNode;
  title: string | React.ReactNode;
  titleDescription?: string;
  topBarActions?: React.ReactNode;
  onStartMarking?: () => void;
  onAssistantOpen?: () => void;
  defaultCollapsed?: boolean;
  className?: string;
}

function AppShell({
  children,
  rightRail,
  title,
  titleDescription,
  topBarActions,
  onStartMarking,
  onAssistantOpen,
  defaultCollapsed = false,
  className,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [mounted, setMounted] = useState(false);

  // Hydrate collapsed state from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (stored !== null) {
      setCollapsed(stored === "true");
    }
    setMounted(true);
  }, []);

  const handleToggle = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      return next;
    });
  }, []);

  // Prevent flash of wrong state before hydration
  if (!mounted) {
    return (
      <div className="flex h-screen bg-background">
        <div className={cn("h-full", defaultCollapsed ? "w-16" : "w-60")} />
        <div className="flex-1" />
      </div>
    );
  }

  return (
    <div className={cn("flex h-screen bg-background", className)}>
      <Sidebar
        collapsed={collapsed}
        onToggle={handleToggle}
        onStartMarking={onStartMarking}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          title={title}
          description={titleDescription}
          actions={topBarActions}
          onAssistantOpen={onAssistantOpen}
        />

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <main className="flex-1 overflow-y-auto p-6">{children}</main>

          {rightRail && (
            <aside className="w-[360px] shrink-0 overflow-y-auto border-l border-border bg-background">
              {rightRail}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}

export { AppShell };
export type { AppShellProps };

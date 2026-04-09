"use client";

import { AppShell } from "./app-shell";

interface MarkDetailsLayoutProps {
  children: React.ReactNode;
  rightRail?: React.ReactNode;
  title: string | React.ReactNode;
  titleDescription?: string;
  topBarActions?: React.ReactNode;
  onAssistantOpen?: () => void;
}

function MarkDetailsLayout({
  children,
  rightRail,
  title,
  titleDescription,
  topBarActions,
  onAssistantOpen,
}: MarkDetailsLayoutProps) {
  return (
    <AppShell
      title={title}
      titleDescription={titleDescription}
      rightRail={rightRail}
      topBarActions={topBarActions}
      onAssistantOpen={onAssistantOpen}
      defaultCollapsed={true}
    >
      {children}
    </AppShell>
  );
}

export { MarkDetailsLayout };
export type { MarkDetailsLayoutProps };

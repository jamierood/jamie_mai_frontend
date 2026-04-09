import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon?: LucideIcon;
  heading: string;
  description?: string;
  steps?: string[];
  action?: {
    label: string;
    onClick: () => void;
  };
  children?: React.ReactNode;
  className?: string;
}

function EmptyState({
  icon: Icon,
  heading,
  description,
  steps,
  action,
  children,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-6 py-16 text-center",
        className
      )}
    >
      {Icon && (
        <div className="mb-4 rounded-xl bg-muted p-3">
          <Icon className="size-8 text-muted-foreground" />
        </div>
      )}

      <h3 className="text-lg font-semibold text-foreground">{heading}</h3>

      {description && (
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      )}

      {steps && steps.length > 0 && (
        <ol className="mt-6 space-y-2 text-left text-sm text-muted-foreground">
          {steps.map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
      )}

      {action && (
        <Button onClick={action.onClick} className="mt-6">
          {action.label}
        </Button>
      )}

      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}

export { EmptyState };
export type { EmptyStateProps };

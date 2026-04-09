import { cn } from "@/lib/utils";
import type { ConfidenceLevel } from "@/mock/types";

const confidenceConfig: Record<
  ConfidenceLevel,
  { label: string; className: string }
> = {
  high: {
    label: "High confidence",
    className: "bg-success-muted text-success",
  },
  medium: {
    label: "Review suggested",
    className: "bg-warning-muted text-warning",
  },
  low: {
    label: "Needs review",
    className: "bg-danger-muted text-danger",
  },
};

interface ConfidenceBadgeProps {
  level: ConfidenceLevel;
  className?: string;
}

function ConfidenceBadge({ level, className }: ConfidenceBadgeProps) {
  const config = confidenceConfig[level];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}

export { ConfidenceBadge };

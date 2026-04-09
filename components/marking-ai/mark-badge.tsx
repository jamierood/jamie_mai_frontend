import { cn } from "@/lib/utils";

interface MarkBadgeProps {
  mark: string;
  size?: "sm" | "md";
  className?: string;
}

function MarkBadge({ mark, size = "md", className }: MarkBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md bg-primary/10 font-semibold tabular-nums text-primary",
        size === "sm" && "px-1.5 py-0.5 text-xs",
        size === "md" && "px-2 py-0.5 text-sm",
        className
      )}
    >
      {mark}
    </span>
  );
}

export { MarkBadge };

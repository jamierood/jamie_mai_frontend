import { cn } from "@/lib/utils";

interface RationaleBlockProps {
  rationale: string;
  className?: string;
}

function RationaleBlock({ rationale, className }: RationaleBlockProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        AI Rationale
      </h4>
      <div className="rounded-lg border border-border bg-muted/30 p-3">
        <p className="text-sm leading-relaxed text-foreground/80">
          {rationale}
        </p>
      </div>
    </div>
  );
}

export { RationaleBlock };

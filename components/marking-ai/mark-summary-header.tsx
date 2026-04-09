import { cn } from "@/lib/utils";
import { MarkBadge } from "./mark-badge";
import { ConfidenceBadge } from "./confidence-badge";
import type { ConfidenceLevel } from "@/mock/types";

interface MarkSummaryHeaderProps {
  student: string;
  assessment: string;
  totalMark: string;
  totalPercentage: number;
  confidence: ConfidenceLevel;
  className?: string;
}

function MarkSummaryHeader({
  student,
  assessment,
  totalMark,
  totalPercentage,
  confidence,
  className,
}: MarkSummaryHeaderProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-6",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">{student}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{assessment}</p>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tabular-nums text-foreground">
                {totalMark.split("/")[0]}
              </span>
              <span className="text-lg text-muted-foreground">
                /{totalMark.split("/")[1]}
              </span>
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              {totalPercentage}%
            </p>
          </div>

          <ConfidenceBadge level={confidence} />
        </div>
      </div>
    </div>
  );
}

export { MarkSummaryHeader };

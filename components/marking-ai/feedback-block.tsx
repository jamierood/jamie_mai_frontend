import { cn } from "@/lib/utils";
import { Icons } from "@/lib/icons";
import type { MockFeedback } from "@/mock/types";

interface FeedbackBlockProps {
  feedback: MockFeedback;
  className?: string;
}

function FeedbackBlock({ feedback, className }: FeedbackBlockProps) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", className)}>
      {/* Strengths */}
      <div className="space-y-2">
        <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-success">
          <Icons.checkCircle className="size-3.5" />
          Strengths
        </h4>
        <ul className="space-y-1.5">
          {feedback.strengths.map((s, i) => (
            <li
              key={i}
              className="text-sm leading-relaxed text-foreground/80"
            >
              {s}
            </li>
          ))}
        </ul>
      </div>

      {/* Improvements */}
      <div className="space-y-2">
        <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-warning">
          <Icons.warning className="size-3.5" />
          Improvements
        </h4>
        <ul className="space-y-1.5">
          {feedback.improvements.map((s, i) => (
            <li
              key={i}
              className="text-sm leading-relaxed text-foreground/80"
            >
              {s}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export { FeedbackBlock };

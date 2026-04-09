"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Icons } from "@/lib/icons";
import { MarkBadge } from "./mark-badge";
import { ConfidenceBadge } from "./confidence-badge";
import { QuestionBlock } from "./question-block";
import type { MockSection } from "@/mock/types";

interface SectionBlockProps {
  section: MockSection;
  className?: string;
}

function SectionBlock({ section, className }: SectionBlockProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className={cn("space-y-4", className)}>
      {/* Section header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between rounded-lg border border-border bg-card px-5 py-3 text-left transition-colors hover:bg-muted/50"
      >
        <div className="flex items-center gap-3">
          <Icons.chevronDown
            className={cn(
              "size-4 text-muted-foreground transition-transform",
              !expanded && "-rotate-90"
            )}
          />
          <span className="text-base font-semibold text-foreground">
            {section.title}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <MarkBadge mark={section.sectionMark} />
          <ConfidenceBadge level={section.sectionConfidence} />
        </div>
      </button>

      {/* Questions */}
      {expanded && (
        <div className="space-y-4 pl-2">
          {section.questions.map((question) => (
            <QuestionBlock key={question.id} question={question} />
          ))}
        </div>
      )}
    </div>
  );
}

export { SectionBlock };

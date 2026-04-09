"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Icons } from "@/lib/icons";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ConfidenceBadge } from "./confidence-badge";
import type { MockMarkDetails, MockSection } from "@/mock/types";

interface RightRailProps {
  markDetails: MockMarkDetails;
  activeQuestionId?: string;
  onQuestionClick?: (questionId: string) => void;
  className?: string;
}

function RightRail({
  markDetails,
  activeQuestionId,
  onQuestionClick,
  className,
}: RightRailProps) {
  const [assistantQuery, setAssistantQuery] = useState("");

  const prompts = [
    "Explain this mark",
    "Show issues with this submission",
    "Help me prepare feedback",
    "Summarise strengths and weaknesses",
  ];

  return (
    <div className={cn("flex h-full flex-col", className)}>
      {/* Confidence summary */}
      <div className="border-b border-border p-4">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Confidence Overview
        </h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-foreground">Overall</span>
            <ConfidenceBadge level={markDetails.overallConfidence} />
          </div>
          <p className="text-xs text-muted-foreground">
            {markDetails.overallConfidenceNote}
          </p>
        </div>
      </div>

      {/* Section navigator */}
      <div className="border-b border-border p-4">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Sections
        </h3>
        <nav className="space-y-1">
          {markDetails.sections.map((section) => (
            <div key={section.id} className="space-y-0.5">
              <div className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm">
                <span className="font-medium text-foreground">
                  {section.title}
                </span>
                <span className="text-xs text-muted-foreground">
                  {section.sectionMark}
                </span>
              </div>
              {section.questions.map((q) => (
                <button
                  key={q.id}
                  onClick={() => onQuestionClick?.(q.id)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-md px-2 py-1 pl-6 text-left text-xs transition-colors",
                    activeQuestionId === q.id
                      ? "bg-primary/5 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span className="truncate">Q{q.number}</span>
                  <span className="tabular-nums">{q.mark}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
      </div>

      {/* Assistant area */}
      <div className="flex-1 p-4">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Assistant
        </h3>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {prompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => setAssistantQuery(prompt)}
                className="rounded-md border border-border bg-muted/30 px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted"
              >
                {prompt}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <Input
              placeholder="Ask about this submission..."
              value={assistantQuery}
              onChange={(e) => setAssistantQuery(e.target.value)}
              className="text-xs"
            />
            <Button
              size="icon-sm"
              variant="default"
              disabled={!assistantQuery.trim()}
            >
              <Icons.arrowRight className="size-3" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export { RightRail };

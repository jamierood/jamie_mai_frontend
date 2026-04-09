"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Icons } from "@/lib/icons";
import { MarkBadge } from "./mark-badge";
import { ConfidenceBadge } from "./confidence-badge";
import { StudentAnswerArea } from "./student-answer-area";
import { FeedbackBlock } from "./feedback-block";
import { RationaleBlock } from "./rationale-block";
import type { MockQuestion } from "@/mock/types";

interface QuestionBlockProps {
  question: MockQuestion;
  className?: string;
}

function QuestionBlock({ question, className }: QuestionBlockProps) {
  return (
    <div
      id={`question-${question.id}`}
      className={cn(
        "rounded-xl border border-border bg-card overflow-hidden",
        className
      )}
    >
      {/* Question header */}
      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-foreground">
            Question {question.number}
          </span>
          <MarkBadge mark={question.mark} size="sm" />
          <ConfidenceBadge level={question.confidence} />
        </div>
        <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
          <Icons.edit className="size-3.5" />
          Edit
        </Button>
      </div>

      {/* Question content */}
      <div className="space-y-5 px-5 py-4">
        {/* Question text */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Question
          </h4>
          <p className="text-sm font-medium leading-relaxed text-foreground">
            {question.questionText}
          </p>
        </div>

        {/* Student answer */}
        <StudentAnswerArea
          answerText={question.studentAnswerText}
          answerPdf={question.studentAnswerPdf}
        />

        {/* Feedback */}
        <FeedbackBlock feedback={question.feedback} />

        {/* Rationale */}
        <RationaleBlock rationale={question.rationale} />
      </div>
    </div>
  );
}

export { QuestionBlock };

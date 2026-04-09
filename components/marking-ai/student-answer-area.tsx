"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Icons } from "@/lib/icons";

interface StudentAnswerAreaProps {
  answerText: string;
  answerPdf?: string;
  className?: string;
}

function StudentAnswerArea({
  answerText,
  answerPdf,
  className,
}: StudentAnswerAreaProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Student Answer
      </h4>
      <Tabs defaultValue="text">
        <TabsList variant="line" className="mb-3">
          <TabsTrigger value="text">Text</TabsTrigger>
          <TabsTrigger value="pdf">PDF</TabsTrigger>
        </TabsList>

        <TabsContent value="text">
          <div className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
              {answerText}
            </p>
          </div>
        </TabsContent>

        <TabsContent value="pdf">
          <div className="flex min-h-[200px] items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30">
            <div className="text-center">
              <Icons.submissions className="mx-auto mb-2 size-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">
                PDF not available
              </p>
              <p className="mt-1 text-xs text-muted-foreground/60">
                {answerPdf ?? "No file path"}
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export { StudentAnswerArea };

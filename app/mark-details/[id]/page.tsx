"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icons } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { MarkDetailsLayout } from "@/components/layout/mark-details-layout";
import { MarkSummaryHeader } from "@/components/marking-ai/mark-summary-header";
import { SectionBlock } from "@/components/marking-ai/section-block";
import { RightRail } from "@/components/marking-ai/right-rail";
import { AssistantModal } from "@/components/marking-ai/assistant-modal";
import { mockMarkDetails, assistantPrompts } from "@/mock/data";

export default function MarkDetailsPage() {
  const router = useRouter();
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [activeQuestionId, setActiveQuestionId] = useState<string | undefined>();

  const details = mockMarkDetails;

  const handleQuestionClick = (questionId: string) => {
    setActiveQuestionId(questionId);
    const el = document.getElementById(`question-${questionId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const breadcrumb = (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/submissions" />}>
            Submissions
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{details.student}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );

  const topBarActions = (
    <div className="flex items-center gap-2">
      <Button variant="ghost" size="sm" onClick={() => router.push("/submissions")}>
        <Icons.arrowLeft className="mr-1.5 size-3.5" />
        Back
      </Button>
      <Button variant="ghost" size="sm">
        <Icons.edit className="mr-1.5 size-3.5" />
        Edit
      </Button>
      <Button variant="ghost" size="sm">
        <Icons.download className="mr-1.5 size-3.5" />
        Export
      </Button>
    </div>
  );

  const rightRail = (
    <RightRail
      markDetails={details}
      activeQuestionId={activeQuestionId}
      onQuestionClick={handleQuestionClick}
    />
  );

  return (
    <MarkDetailsLayout
      title={breadcrumb}
      rightRail={rightRail}
      topBarActions={topBarActions}
      onAssistantOpen={() => setAssistantOpen(true)}
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <MarkSummaryHeader
          student={details.student}
          assessment={details.assessment}
          totalMark={details.totalMark}
          totalPercentage={details.totalPercentage}
          confidence={details.overallConfidence}
        />

        {details.sections.map((section) => (
          <SectionBlock key={section.id} section={section} />
        ))}
      </div>

      <AssistantModal
        open={assistantOpen}
        onOpenChange={setAssistantOpen}
        prompts={assistantPrompts.markDetails}
      />
    </MarkDetailsLayout>
  );
}

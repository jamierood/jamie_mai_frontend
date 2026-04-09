"use client";

import { useState } from "react";
import { Icons } from "@/lib/icons";
import { AppShell } from "@/components/layout/app-shell";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { UploadModal } from "@/components/marking-ai/upload-modal";
import { AssistantModal } from "@/components/marking-ai/assistant-modal";
import { mockSubmissions, assistantPrompts } from "@/mock/data";

export default function HomePage() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const hasSubmissions = mockSubmissions.length > 0;

  return (
    <AppShell
      title="Home"
      onStartMarking={() => setUploadOpen(true)}
      onAssistantOpen={() => setAssistantOpen(true)}
    >
      {hasSubmissions ? (
        <div className="mx-auto max-w-2xl py-12 text-center">
          <div className="mb-6 inline-flex rounded-xl bg-muted p-3">
            <Icons.marking className="size-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-semibold text-foreground">
            Welcome back, Sarah
          </h2>
          <p className="mt-2 text-muted-foreground">
            You have {mockSubmissions.filter((s) => s.status === "complete").length}{" "}
            submissions ready to review.
          </p>
          <Button onClick={() => setUploadOpen(true)} className="mt-6">
            <Icons.ai className="mr-2 size-4" />
            Start marking
          </Button>
        </div>
      ) : (
        <EmptyState
          icon={Icons.marking}
          heading="No submissions yet"
          description="Upload a student submission to get started with AI-assisted marking."
          steps={[
            "Select an assessment or marking guide",
            "Upload a student submission (PDF or Word)",
            "Review AI-generated marks and feedback",
          ]}
          action={{
            label: "Start marking",
            onClick: () => setUploadOpen(true),
          }}
        />
      )}

      <UploadModal open={uploadOpen} onOpenChange={setUploadOpen} />
      <AssistantModal
        open={assistantOpen}
        onOpenChange={setAssistantOpen}
        prompts={assistantPrompts.home}
      />
    </AppShell>
  );
}

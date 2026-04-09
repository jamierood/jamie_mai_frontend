"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileUpload } from "@/components/ui/file-upload";
import { Icons } from "@/lib/icons";
import { mockAssessments } from "@/mock/data";

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function UploadModal({ open, onOpenChange }: UploadModalProps) {
  const [step, setStep] = useState<"assessment" | "upload" | "processing">(
    "assessment"
  );
  const [selectedAssessment, setSelectedAssessment] = useState<string | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const filteredAssessments = mockAssessments.filter((a) =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleClose = (open: boolean) => {
    if (!open && step !== "processing") {
      onOpenChange(false);
      // Reset state on close
      setTimeout(() => {
        setStep("assessment");
        setSelectedAssessment(null);
        setSearchQuery("");
        setUploadedFile(null);
      }, 200);
    }
  };

  const handleGetMarked = () => {
    setStep("processing");
    // Simulate processing then close
    setTimeout(() => {
      onOpenChange(false);
      setTimeout(() => {
        setStep("assessment");
        setSelectedAssessment(null);
        setSearchQuery("");
        setUploadedFile(null);
      }, 200);
    }, 2000);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Start marking</DialogTitle>
          <DialogDescription>
            Select an assessment and upload a student submission to get started.
          </DialogDescription>
        </DialogHeader>

        {step === "assessment" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Assessment
              </label>
              <div className="relative">
                <Icons.search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search assessments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="max-h-48 space-y-1 overflow-y-auto">
              {filteredAssessments.map((assessment) => (
                <button
                  key={assessment.id}
                  onClick={() => {
                    setSelectedAssessment(assessment.id);
                    setStep("upload");
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted",
                    selectedAssessment === assessment.id && "bg-muted"
                  )}
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {assessment.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {assessment.questionCount} questions ·{" "}
                      {assessment.totalMarks} marks
                    </p>
                  </div>
                  <Icons.chevronRight className="size-4 text-muted-foreground" />
                </button>
              ))}
              {filteredAssessments.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No assessments found
                </p>
              )}
            </div>

            <p className="text-xs text-muted-foreground">
              Uploaded assessments can be reused for future submissions.
            </p>
          </div>
        )}

        {step === "upload" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setStep("assessment")}
                className="text-sm text-primary hover:underline"
              >
                Change assessment
              </button>
              <span className="text-xs text-muted-foreground">·</span>
              <span className="text-sm text-muted-foreground">
                {mockAssessments.find((a) => a.id === selectedAssessment)
                  ?.title}
              </span>
            </div>

            <FileUpload
              accept=".pdf,.doc,.docx"
              label="Upload student submission"
              description="PDF or Word document · Drag and drop or click to browse"
              onFilesSelected={(files) => setUploadedFile(files[0] ?? null)}
              state={uploadedFile ? "success" : "idle"}
              successMessage={uploadedFile?.name}
            />

            <Button
              onClick={handleGetMarked}
              disabled={!uploadedFile}
              className="w-full"
            >
              <Icons.ai className="mr-2 size-4" />
              Get marked
            </Button>
          </div>
        )}

        {step === "processing" && (
          <div className="flex flex-col items-center gap-4 py-8">
            <Icons.loading className="size-8 animate-spin text-primary" />
            <div className="text-center">
              <p className="font-medium text-foreground">
                Processing submission...
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                This will just take a moment
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export { UploadModal };

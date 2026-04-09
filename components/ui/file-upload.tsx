"use client";

import { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Icons } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

type FileUploadState = "idle" | "dragging" | "uploading" | "success" | "error";

interface FileUploadProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  disabled?: boolean;
  state?: FileUploadState;
  progress?: number;
  onFilesSelected: (files: File[]) => void;
  error?: string;
  successMessage?: string;
  label?: string;
  description?: string;
  className?: string;
}

function FileUpload({
  accept,
  multiple = false,
  maxSize,
  disabled = false,
  state: controlledState,
  progress = 0,
  onFilesSelected,
  error,
  successMessage,
  label = "Upload a file",
  description = "Drag and drop or click to browse",
  className,
}: FileUploadProps) {
  const [internalDragging, setInternalDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const state = controlledState ?? (internalDragging ? "dragging" : "idle");
  const isDisabled = disabled || state === "uploading";

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      const files = Array.from(fileList);

      if (maxSize) {
        const oversized = files.filter((f) => f.size > maxSize);
        if (oversized.length > 0) return;
      }

      onFilesSelected(files);
    },
    [maxSize, onFilesSelected]
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (!isDisabled) setInternalDragging(true);
    },
    [isDisabled]
  );

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setInternalDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setInternalDragging(false);
      if (!isDisabled) handleFiles(e.dataTransfer.files);
    },
    [isDisabled, handleFiles]
  );

  const handleClick = useCallback(() => {
    if (!isDisabled) inputRef.current?.click();
  }, [isDisabled]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      handleFiles(e.target.files);
      if (inputRef.current) inputRef.current.value = "";
    },
    [handleFiles]
  );

  const UploadIcon = Icons.cloudUpload;
  const SuccessIcon = Icons.checkCircle;
  const ErrorIcon = Icons.error;

  return (
    <div
      role="button"
      tabIndex={isDisabled ? -1 : 0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "relative flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 transition-colors",
        state === "idle" &&
          "border-border bg-muted/30 hover:border-primary/40 hover:bg-muted/50 cursor-pointer",
        state === "dragging" &&
          "border-primary bg-primary/5 cursor-copy",
        state === "uploading" &&
          "border-border bg-muted/30 cursor-wait",
        state === "success" &&
          "border-success/40 bg-success-muted/30",
        state === "error" &&
          "border-danger/40 bg-danger-muted/30",
        isDisabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleInputChange}
        className="hidden"
        disabled={isDisabled}
      />

      {state === "success" ? (
        <>
          <SuccessIcon className="size-10 text-success" />
          <p className="text-sm font-medium text-success">
            {successMessage ?? "Upload complete"}
          </p>
        </>
      ) : state === "error" ? (
        <>
          <ErrorIcon className="size-10 text-danger" />
          <p className="text-sm font-medium text-danger">
            {error ?? "Upload failed"}
          </p>
        </>
      ) : (
        <>
          <UploadIcon className="size-10 text-muted-foreground" />
          <div className="text-center">
            <p className="text-sm font-medium text-foreground">{label}</p>
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          </div>
          {state === "idle" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
            >
              Browse files
            </Button>
          )}
        </>
      )}

      {state === "uploading" && (
        <div className="w-full max-w-xs">
          <Progress value={progress} className="h-1.5" />
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Uploading... {Math.round(progress)}%
          </p>
        </div>
      )}
    </div>
  );
}

export { FileUpload };
export type { FileUploadProps, FileUploadState };

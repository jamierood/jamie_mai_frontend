"use client";

import { cn } from "@/lib/utils";
import { Icons } from "@/lib/icons";

interface Step {
  id: string;
  label: string;
  description?: string;
}

type StepStatus = "pending" | "active" | "complete" | "error";

interface ProgressStepperProps {
  steps: Step[];
  currentStep?: string;
  completedSteps?: string[];
  errorStep?: string;
  orientation?: "horizontal" | "vertical";
  className?: string;
}

function getStepStatus(
  step: Step,
  currentStep?: string,
  completedSteps?: string[],
  errorStep?: string
): StepStatus {
  if (errorStep === step.id) return "error";
  if (completedSteps?.includes(step.id)) return "complete";
  if (currentStep === step.id) return "active";
  return "pending";
}

function StepIndicator({ status, index }: { status: StepStatus; index: number }) {
  const CheckIcon = Icons.check;
  const ErrorIcon = Icons.close;
  const LoadingIcon = Icons.loading;

  return (
    <div
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-medium transition-colors",
        status === "pending" && "border-border bg-background text-muted-foreground",
        status === "active" && "border-primary bg-primary text-primary-foreground",
        status === "complete" && "border-success bg-success text-success-foreground",
        status === "error" && "border-danger bg-danger text-danger-foreground"
      )}
    >
      {status === "complete" && <CheckIcon className="size-3.5" />}
      {status === "error" && <ErrorIcon className="size-3.5" />}
      {status === "active" && (
        <LoadingIcon className="size-3.5 animate-spin motion-reduce:animate-none" />
      )}
      {status === "pending" && <span>{index + 1}</span>}
    </div>
  );
}

function ProgressStepper({
  steps,
  currentStep,
  completedSteps = [],
  errorStep,
  orientation = "horizontal",
  className,
}: ProgressStepperProps) {
  return (
    <div
      role="list"
      className={cn(
        "flex gap-0",
        orientation === "horizontal" && "flex-row items-start",
        orientation === "vertical" && "flex-col",
        className
      )}
    >
      {steps.map((step, i) => {
        const status = getStepStatus(step, currentStep, completedSteps, errorStep);
        const isLast = i === steps.length - 1;

        return (
          <div
            key={step.id}
            role="listitem"
            className={cn(
              "flex",
              orientation === "horizontal" && "flex-1 items-start",
              orientation === "vertical" && "items-start"
            )}
          >
            <div
              className={cn(
                "flex",
                orientation === "horizontal" && "flex-col items-center gap-2",
                orientation === "vertical" && "flex-row items-start gap-3"
              )}
            >
              <div
                className={cn(
                  "flex items-center",
                  orientation === "horizontal" && "w-full"
                )}
              >
                <StepIndicator status={status} index={i} />

                {!isLast && orientation === "horizontal" && (
                  <div
                    className={cn(
                      "mx-2 h-0.5 flex-1 transition-colors",
                      status === "complete" || completedSteps.includes(step.id)
                        ? "bg-success"
                        : "bg-border"
                    )}
                  />
                )}
              </div>

              <div
                className={cn(
                  orientation === "horizontal" && "text-center",
                  orientation === "vertical" && "pb-6"
                )}
              >
                <p
                  className={cn(
                    "text-xs font-medium",
                    status === "active" && "text-primary",
                    status === "complete" && "text-success",
                    status === "error" && "text-danger",
                    status === "pending" && "text-muted-foreground"
                  )}
                >
                  {step.label}
                </p>
                {step.description && (
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {step.description}
                  </p>
                )}
              </div>
            </div>

            {!isLast && orientation === "vertical" && (
              <div
                className={cn(
                  "ml-3.5 w-0.5 min-h-4 flex-1 transition-colors",
                  completedSteps.includes(step.id)
                    ? "bg-success"
                    : "bg-border"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export { ProgressStepper };
export type { ProgressStepperProps, Step, StepStatus };

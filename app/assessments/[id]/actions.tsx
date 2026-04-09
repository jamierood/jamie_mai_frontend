"use client";

import ActionButton from "@/components/features/ActionButton";

interface AssessmentActionsProps {
  assessmentId: string;
  status: string;
  markingStatus: string;
  hasUnprocessed: boolean;
}

export default function AssessmentActions({
  assessmentId,
  status,
  markingStatus,
  hasUnprocessed,
}: AssessmentActionsProps) {
  return (
    <div className="flex flex-col items-end gap-1 shrink-0">
      {/* REVIEW → Confirm Questions */}
      {status === "REVIEW" && (
        <div className="text-right">
          <ActionButton
            action={() =>
              fetch(`/api/assessments/${assessmentId}/confirm`, { method: "POST" })
            }
            label="Confirm Questions"
            loadingLabel="Confirming..."
            successLabel="Confirmed!"
            variant="primary"
          />
          <p className="text-xs text-gray-500 mt-1.5">
            Lock in questions and enable submissions
          </p>
        </div>
      )}

      {/* READY + unprocessed submissions → Mark All */}
      {status === "READY" && hasUnprocessed && (
        <div className="text-right">
          <ActionButton
            action={() =>
              fetch(`/api/assessments/${assessmentId}/mark`, { method: "POST" })
            }
            label="Mark All Submissions"
            loadingLabel="Starting..."
            successLabel="Marking started!"
            variant="primary"
          />
          <p className="text-xs text-gray-500 mt-1.5">
            Start AI marking for all uploaded submissions
          </p>
        </div>
      )}

      {/* FAILED → Retry Processing */}
      {status === "FAILED" && (
        <div className="text-right">
          <ActionButton
            action={() =>
              fetch("/api/trigger-process-assessment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ assessmentId }),
              })
            }
            label="Retry Processing"
            loadingLabel="Retrying..."
            successLabel="Processing started!"
            variant="danger"
          />
          <p className="text-xs text-gray-500 mt-1.5">
            Re-extract questions from the marking guide
          </p>
        </div>
      )}
    </div>
  );
}

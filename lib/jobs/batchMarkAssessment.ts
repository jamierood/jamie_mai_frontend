import { task } from "@trigger.dev/sdk";
import { markSubmission } from "./markSubmission";
import {
  loadUnprocessedSubmissions,
  updateAssessmentMarkingStatus,
} from "@/lib/supabase/queries";

export const batchMarkAssessment = task({
  id: "batch-mark-assessment",
  run: async (payload: { assessmentId: string }) => {
    const { assessmentId } = payload;

    // Step 1: Load all unprocessed/failed submissions
    const submissions = await loadUnprocessedSubmissions(assessmentId);

    if (submissions.length === 0) {
      return { success: true, message: "No submissions to mark", total: 0 };
    }

    // Step 2: Update assessment marking status
    await updateAssessmentMarkingStatus(assessmentId, "IN_PROGRESS", {
      marking_started_at: new Date().toISOString(),
    });

    // Step 3: Fan out markSubmission jobs
    const results = await markSubmission.batchTriggerAndWait(
      submissions.map((s) => ({
        payload: { submissionId: s.id },
      }))
    );

    // Step 4: Count results
    let completeCount = 0;
    let failedCount = 0;

    for (const result of results.runs) {
      if (result.ok) {
        completeCount++;
      } else {
        failedCount++;
      }
    }

    // Step 5: Update assessment marking status
    let finalStatus: string;
    if (failedCount === 0) {
      finalStatus = "COMPLETE";
    } else if (completeCount === 0) {
      finalStatus = "FAILED";
    } else {
      finalStatus = "PARTIAL_COMPLETE";
    }

    await updateAssessmentMarkingStatus(assessmentId, finalStatus, {
      marking_completed_at: new Date().toISOString(),
    });

    return {
      success: failedCount === 0,
      total: submissions.length,
      complete: completeCount,
      failed: failedCount,
      status: finalStatus,
    };
  },
});

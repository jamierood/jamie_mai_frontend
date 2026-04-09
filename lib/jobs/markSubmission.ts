import { task, AbortTaskRunError } from "@trigger.dev/sdk";
import {
  loadSubmissionWithAssessment,
  hasActiveMarkingJob,
  createMarkingJob,
  updateMarkingJob,
  updateSubmissionStatus,
  getSubmissionGeminiUri,
  setSubmissionGeminiUri,
  getAssessmentGeminiMarkingGuideUri,
  setAssessmentGeminiMarkingGuideUri,
  downloadSubmissionFile,
  downloadMarkingGuideFile,
  upsertSubmissionMarks,
  upsertSubmissionMarkingSummary,
} from "@/lib/supabase/queries";
import { GeminiFileUploadAdapter } from "@/lib/file-upload/gemini-adapter";
import { GeminiMarkingEngine } from "@/lib/marking/gemini-engine";
import { loadStrategies, snapshotStrategies } from "@/lib/marking/strategy-loader";
import { classifyQuestions } from "@/lib/marking/question-classifier";
import { parseAndValidateResponses } from "@/lib/marking/response-parser";
import type {
  QuestionForMarking,
  MarkingPayload,
  StrategyGroup,
  MarkingResponse,
} from "@/types/marking";
import type { AssessmentJsonAi, SubmissionMarkInsert } from "@/types/database";

export const markSubmission = task({
  id: "mark-submission",
  retry: {
    maxAttempts: 3,
    factor: 2,
    minTimeoutInMs: 5000,
    maxTimeoutInMs: 60000,
  },
  run: async (payload: { submissionId: string }, { ctx }) => {
    const { submissionId } = payload;
    let markingJobId: string | undefined;

    try {
      // ---------------------------------------------------------------
      // Step 1: Load submission + assessment data
      // ---------------------------------------------------------------
      const { submission, assessment, questions, feedbackStructurePrompt } =
        await loadSubmissionWithAssessment(submissionId);

      // ---------------------------------------------------------------
      // Step 2: Validate prerequisites
      // ---------------------------------------------------------------
      if (!assessment.assessment_json_ai) {
        throw new AbortTaskRunError(
          "PREREQUISITE_NOT_MET: assessment_json_ai is missing"
        );
      }
      if (!submission.file_path) {
        throw new AbortTaskRunError(
          "PREREQUISITE_NOT_MET: submission file_path is missing"
        );
      }

      // Check for duplicate active job
      const hasActive = await hasActiveMarkingJob(submissionId);
      if (hasActive) {
        throw new AbortTaskRunError("DUPLICATE_JOB: submission already has an active marking job");
      }

      // ---------------------------------------------------------------
      // Step 3: Create marking job, update submission status
      // ---------------------------------------------------------------
      markingJobId = await createMarkingJob({
        submission_id: submissionId,
        trigger_job_id: ctx.run.id,
        status: "PROCESSING",
        last_pipeline_step: "INTAKE",
      });

      await updateSubmissionStatus(submissionId, "PROCESSING", 0.05);

      // ---------------------------------------------------------------
      // Step 4: Upload submission PDF to Gemini (with cache check)
      // ---------------------------------------------------------------
      await updateMarkingJob(markingJobId, {
        last_pipeline_step: "FILE_UPLOAD",
      });

      const fileUploader = new GeminiFileUploadAdapter();
      let submissionFileUri: string;

      const existingUri = await getSubmissionGeminiUri(submissionId);
      if (
        existingUri?.gemini_file_uri &&
        existingUri?.gemini_file_uploaded_at &&
        fileUploader.isValid(new Date(existingUri.gemini_file_uploaded_at))
      ) {
        submissionFileUri = existingUri.gemini_file_uri;
      } else {
        const fileBuffer = await downloadSubmissionFile(submission.file_path);
        const fileName = submission.file_path.split("/").pop() ?? "submission.pdf";
        const ref = await fileUploader.upload(fileBuffer, fileName, "application/pdf");
        submissionFileUri = ref.uri;
        await setSubmissionGeminiUri(submissionId, ref.uri, ref.uploadedAt);
      }

      await updateSubmissionStatus(submissionId, "PROCESSING", 0.2);

      // ---------------------------------------------------------------
      // Step 5: Upload marking guide PDF (if exists, with cache check)
      // ---------------------------------------------------------------
      let markingGuideFileUri: string | null = null;

      if (assessment.marking_guide_file_path) {
        await updateMarkingJob(markingJobId, {
          last_pipeline_step: "MARKING_GUIDE_UPLOAD",
        });

        const existingGuide = await getAssessmentGeminiMarkingGuideUri(
          assessment.id
        );
        if (
          existingGuide?.gemini_marking_guide_uri &&
          existingGuide?.gemini_marking_guide_uploaded_at &&
          fileUploader.isValid(
            new Date(existingGuide.gemini_marking_guide_uploaded_at)
          )
        ) {
          markingGuideFileUri = existingGuide.gemini_marking_guide_uri;
        } else {
          const guideBuffer = await downloadMarkingGuideFile(
            assessment.marking_guide_file_path
          );
          const guideName =
            assessment.marking_guide_file_path.split("/").pop() ??
            "marking_guide.pdf";
          const guideRef = await fileUploader.upload(
            guideBuffer,
            guideName,
            "application/pdf"
          );
          markingGuideFileUri = guideRef.uri;
          await setAssessmentGeminiMarkingGuideUri(
            assessment.id,
            guideRef.uri,
            guideRef.uploadedAt
          );
        }
      }

      // ---------------------------------------------------------------
      // Step 6: Load and snapshot strategy config
      // ---------------------------------------------------------------
      await updateMarkingJob(markingJobId, {
        last_pipeline_step: "STRATEGY_LOAD",
      });

      const strategies = await loadStrategies();
      const snapshot = snapshotStrategies(strategies);

      await updateMarkingJob(markingJobId, {
        strategy_snapshot: snapshot,
      });

      await updateSubmissionStatus(submissionId, "PROCESSING", 0.3);

      // ---------------------------------------------------------------
      // Step 7: Classify questions and group by strategy
      // ---------------------------------------------------------------
      await updateMarkingJob(markingJobId, {
        last_pipeline_step: "QUESTION_CLASSIFICATION",
      });

      const assessmentJson = assessment.assessment_json_ai as AssessmentJsonAi;
      const questionsForMarking: QuestionForMarking[] = (
        assessmentJson.questions ?? []
      ).map((q) => {
        // Try to find the database question ID for FK linkage
        const dbQuestion = questions.find(
          (dbQ) => dbQ.question_number === q.question_number
        );
        return {
          questionNumber: q.question_number,
          questionText: q.question_text ?? "",
          questionCategory: q.question_category ?? "",
          questionSubtype: q.question_subtype ?? "",
          questionType: q.question_type,
          marks: q.marks ?? 0,
          criteria: q.criteria,
          questionId: dbQuestion?.id,
        };
      });

      const strategyGroups = classifyQuestions(questionsForMarking, strategies);

      // ---------------------------------------------------------------
      // Step 8: Execute parallel LLM calls (one per strategy group)
      // ---------------------------------------------------------------
      await updateMarkingJob(markingJobId, {
        last_pipeline_step: "LLM_EXECUTION",
      });
      await updateSubmissionStatus(submissionId, "PROCESSING", 0.4);

      const markingEngine = new GeminiMarkingEngine();

      const groupResults = await Promise.all(
        strategyGroups.map(async (group: StrategyGroup) => {
          const questionData = group.questions.map((q) => ({
            question_number: q.questionNumber,
            question_text: q.questionText,
            marks: q.marks,
            criteria: q.criteria,
            question_category: q.questionCategory,
            question_subtype: q.questionSubtype,
          }));

          const llmPayload: MarkingPayload = {
            submissionFileUri,
            markingGuideFileUri,
            assessmentType: (assessment.assessment_type as "essay" | "exam_style") ?? "exam_style",
            questions: group.questions,
            feedbackStructurePrompt,
            strategy: group.strategy,
            questionData,
          };

          const response: MarkingResponse = await markingEngine.mark(llmPayload);
          return { group, response };
        })
      );

      await updateSubmissionStatus(submissionId, "PROCESSING", 0.7);

      // ---------------------------------------------------------------
      // Step 9-10: Parse, validate, and apply calibration
      // ---------------------------------------------------------------
      await updateMarkingJob(markingJobId, {
        last_pipeline_step: "RESPONSE_PARSING",
      });

      const validatedRecords = parseAndValidateResponses(
        groupResults,
        questionsForMarking
      );

      await updateSubmissionStatus(submissionId, "PROCESSING", 0.85);

      // ---------------------------------------------------------------
      // Step 11: Write marks via upsert (idempotent)
      // ---------------------------------------------------------------
      await updateMarkingJob(markingJobId, {
        last_pipeline_step: "MARK_WRITE",
      });

      const markInserts: SubmissionMarkInsert[] = validatedRecords.map((r) => ({
        submission_id: submissionId,
        marking_job_id: markingJobId!,
        question_number: r.questionNumber,
        question_id: r.questionId,
        student_answer: r.studentAnswer,
        mark_awarded: r.markAwarded,
        mark_awarded_pre_calibration: r.markAwardedPreCalibration,
        mark_total: r.markTotal,
        mark_breakdown: r.markBreakdown,
        student_feedback: r.studentFeedback,
        page_nos: r.pageNos,
        answer_is_diagram: r.answerIsDiagram,
        strategy_id: r.strategyId || undefined,
        calibration_applied: r.calibrationApplied,
        flags: r.flags,
        requires_review: r.requiresReview,
        thinking_summary: r.thinkingSummary,
      }));

      await upsertSubmissionMarks(markInserts);

      // ---------------------------------------------------------------
      // Step 12: Write summary
      // ---------------------------------------------------------------
      await updateMarkingJob(markingJobId, {
        last_pipeline_step: "SUMMARY_WRITE",
      });

      const totalAwarded = validatedRecords.reduce(
        (sum, r) => sum + r.markAwarded,
        0
      );
      const totalAvailable = validatedRecords.reduce(
        (sum, r) => sum + r.markTotal,
        0
      );
      const flaggedCount = validatedRecords.filter((r) => r.requiresReview).length;

      await upsertSubmissionMarkingSummary({
        submission_id: submissionId,
        marking_job_id: markingJobId,
        total_mark_awarded: totalAwarded,
        total_mark_available: totalAvailable,
        percentage:
          totalAvailable > 0
            ? Math.round((totalAwarded / totalAvailable) * 10000) / 100
            : 0,
        questions_flagged: flaggedCount,
        marking_completed_at: new Date().toISOString(),
      });

      await updateSubmissionStatus(submissionId, "PROCESSING", 0.95);

      // ---------------------------------------------------------------
      // Step 13: Update submission → MARKED, job → COMPLETE
      // ---------------------------------------------------------------
      const hasFlagged = flaggedCount > 0;

      await updateSubmissionStatus(submissionId, "MARKED", 1.0, {
        has_flagged_marks: hasFlagged,
        marking_completed_at: new Date().toISOString(),
      });

      await updateMarkingJob(markingJobId, {
        status: "COMPLETE",
        last_pipeline_step: "COMPLETE",
        completed_at: new Date().toISOString(),
      });

      return {
        success: true,
        markingJobId,
        totalAwarded,
        totalAvailable,
        questionsMarked: validatedRecords.length,
        questionsFlagged: flaggedCount,
      };
    } catch (error) {
      // Update job status on failure (if we have a job ID)
      if (markingJobId) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        const errorCode =
          error instanceof AbortTaskRunError
            ? errorMessage.split(":")[0]
            : "PIPELINE_ERROR";

        await updateMarkingJob(markingJobId, {
          status: "FAILED",
          failed_at: new Date().toISOString(),
          error_code: errorCode,
          error_message: errorMessage,
        }).catch(() => {
          // Don't let status update failure mask the original error
        });

        await updateSubmissionStatus(
          submissionId,
          "FAILED",
          0,
          { marking_failed_at: new Date().toISOString() }
        ).catch(() => {});
      }

      throw error;
    }
  },
});

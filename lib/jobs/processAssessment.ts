import { task, AbortTaskRunError } from "@trigger.dev/sdk";
import {
  loadAssessment,
  updateAssessmentStatus,
  updateAssessmentJsonAi,
  replaceAssessmentQuestions,
  getAssessmentGeminiMarkingGuideUri,
  setAssessmentGeminiMarkingGuideUri,
  downloadMarkingGuideFile,
} from "@/lib/supabase/queries";
import { GeminiFileUploadAdapter } from "@/lib/file-upload/gemini-adapter";
import { GeminiExtractionEngine } from "@/lib/assessment/extraction-engine";
import { validateExtraction } from "@/lib/assessment/extraction-parser";
import type { AssessmentJsonAi } from "@/types/database";

export const processAssessment = task({
  id: "process-assessment",
  retry: {
    maxAttempts: 3,
    factor: 2,
    minTimeoutInMs: 5000,
    maxTimeoutInMs: 60000,
  },
  run: async (payload: { assessmentId: string }, { ctx }) => {
    const { assessmentId } = payload;

    try {
      // ---------------------------------------------------------------
      // Step 1: INTAKE — Load and validate assessment
      // ---------------------------------------------------------------
      const assessment = await loadAssessment(assessmentId);

      if (!assessment.marking_guide_file_path) {
        throw new AbortTaskRunError(
          "PREREQUISITE_NOT_MET: marking_guide_file_path is missing"
        );
      }

      const allowedStatuses = ["DRAFT", "REVIEW", "FAILED"];
      if (!allowedStatuses.includes(assessment.status)) {
        throw new AbortTaskRunError(
          `PREREQUISITE_NOT_MET: assessment status is '${assessment.status}', expected one of: ${allowedStatuses.join(", ")}`
        );
      }

      // ---------------------------------------------------------------
      // Step 2: STATUS_UPDATE — Set to PROCESSING
      // ---------------------------------------------------------------
      await updateAssessmentStatus(assessmentId, "PROCESSING");

      // ---------------------------------------------------------------
      // Step 3: FILE_UPLOAD — Upload marking guide to Gemini
      // ---------------------------------------------------------------
      const fileUploader = new GeminiFileUploadAdapter();
      let markingGuideFileUri: string;

      const existingUri = await getAssessmentGeminiMarkingGuideUri(assessmentId);
      if (
        existingUri?.gemini_marking_guide_uri &&
        existingUri?.gemini_marking_guide_uploaded_at &&
        fileUploader.isValid(
          new Date(existingUri.gemini_marking_guide_uploaded_at)
        )
      ) {
        markingGuideFileUri = existingUri.gemini_marking_guide_uri;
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
          assessmentId,
          guideRef.uri,
          guideRef.uploadedAt
        );
      }

      // ---------------------------------------------------------------
      // Step 4: LLM_EXTRACTION — Extract questions via Gemini
      // ---------------------------------------------------------------
      const engine = new GeminiExtractionEngine();
      const extractionResult = await engine.extract(markingGuideFileUri);

      // ---------------------------------------------------------------
      // Step 5: VALIDATION — Validate extracted questions
      // ---------------------------------------------------------------
      const validation = validateExtraction(extractionResult);

      if (!validation.overallValid) {
        const failedQuestions = validation.questions
          .filter((q) => !q.isValid)
          .map((q) => `Q${q.question.question_number}: ${q.issues.join("; ")}`)
          .join(" | ");

        throw new AbortTaskRunError(
          `EXTRACTION_INVALID: ${failedQuestions}`
        );
      }

      // ---------------------------------------------------------------
      // Step 6: DATA_WRITE — Write assessment_json_ai and questions
      // ---------------------------------------------------------------
      const assessmentQuestions = extractionResult.questions.map((q) => ({
        question_number: q.question_number,
        question_text: q.question_text,
        question_category: q.question_category,
        question_subtype: q.question_subtype,
        question_type: q.question_type,
        marks: q.marks,
        criteria: q.criteria,
        confidence: q.confidence,
      }));

      const jsonAi: AssessmentJsonAi = {
        questions: assessmentQuestions,
        extraction_notes: extractionResult.extractionNotes,
        total_marks: extractionResult.totalMarks,
        has_low_confidence: validation.hasLowConfidenceQuestions,
        thinking_summary: extractionResult.thinkingSummary,
      };

      // Only set assessment_type if it's currently null
      const inferredType =
        assessment.assessment_type === null
          ? extractionResult.assessmentTypeInferred
          : undefined;

      await updateAssessmentJsonAi(assessmentId, jsonAi, inferredType);

      await replaceAssessmentQuestions(
        assessmentId,
        assessmentQuestions.map((q) => ({
          question_number: q.question_number,
          question_text: q.question_text,
          question_category: q.question_category,
          question_subtype: q.question_subtype,
          question_type: q.question_type,
          marks: q.marks,
          criteria: q.criteria,
        }))
      );

      // ---------------------------------------------------------------
      // Step 7: COMPLETE — Set status to REVIEW
      // ---------------------------------------------------------------
      await updateAssessmentStatus(assessmentId, "REVIEW");

      return {
        success: true,
        assessmentId,
        questionsExtracted: extractionResult.questions.length,
        totalMarks: extractionResult.totalMarks,
        assessmentTypeInferred: extractionResult.assessmentTypeInferred,
        hasLowConfidence: validation.hasLowConfidenceQuestions,
        lowConfidenceCount: validation.questions.filter((q) => q.lowConfidence)
          .length,
        totalMarksMatch: validation.totalMarksMatch,
        extractionNotes: extractionResult.extractionNotes,
      };
    } catch (error) {
      // Update assessment status on failure (unless it's already in a terminal state)
      if (!(error instanceof AbortTaskRunError)) {
        await updateAssessmentStatus(assessmentId, "FAILED").catch(() => {});
      } else {
        // For AbortTaskRunError, also mark as failed so teacher can retry
        await updateAssessmentStatus(assessmentId, "FAILED").catch(() => {});
      }

      throw error;
    }
  },
});

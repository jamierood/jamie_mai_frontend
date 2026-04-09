import { z } from "zod";
import type {
  ExtractionResponse,
  ExtractionValidationResult,
  QuestionValidationResult,
} from "@/types/assessment-processing";

const CONFIDENCE_THRESHOLD = 0.7;

// Zod schema for per-question validation
const extractedQuestionSchema = z.object({
  question_number: z.string().min(1),
  question_text: z.string().min(1),
  question_category: z.enum(["objective", "subjective"]),
  question_subtype: z.enum([
    "short_answer",
    "multiple_choice",
    "true_false",
    "calculation",
    "extended_response",
    "essay",
  ]),
  marks: z.number().int().min(0),
  criteria: z.string().min(1),
  confidence: z.number().min(0).max(1),
});

/**
 * Validates the extraction response.
 *
 * Checks:
 * - Each question passes Zod schema validation
 * - No duplicate question numbers
 * - Total marks from individual questions vs LLM total_marks
 * - Flags low-confidence questions (< 0.7)
 *
 * Does NOT reject low-confidence questions — only flags them.
 */
export function validateExtraction(
  response: ExtractionResponse
): ExtractionValidationResult {
  const seenNumbers = new Set<string>();
  const questionResults: QuestionValidationResult[] = [];

  for (const question of response.questions) {
    const issues: string[] = [];

    // Zod validation
    const parseResult = extractedQuestionSchema.safeParse({
      question_number: question.question_number,
      question_text: question.question_text,
      question_category: question.question_category,
      question_subtype: question.question_subtype,
      marks: question.marks,
      criteria: question.criteria,
      confidence: question.confidence,
    });

    if (!parseResult.success) {
      for (const err of parseResult.error.errors) {
        issues.push(`${err.path.join(".")}: ${err.message}`);
      }
    }

    // Duplicate check
    if (seenNumbers.has(question.question_number)) {
      issues.push(`Duplicate question number: ${question.question_number}`);
    }
    seenNumbers.add(question.question_number);

    // Confidence flag
    const lowConfidence = question.confidence < CONFIDENCE_THRESHOLD;

    questionResults.push({
      question,
      isValid: issues.length === 0,
      issues,
      lowConfidence,
    });
  }

  const totalMarksFromQuestions = response.questions.reduce(
    (sum, q) => sum + q.marks,
    0
  );
  const totalMarksMatch = totalMarksFromQuestions === response.totalMarks;
  const hasLowConfidenceQuestions = questionResults.some((r) => r.lowConfidence);

  // Overall valid if all questions pass and no duplicates
  const overallValid = questionResults.every((r) => r.isValid);

  return {
    questions: questionResults,
    totalMarksFromQuestions,
    totalMarksFromLLM: response.totalMarks,
    totalMarksMatch,
    hasLowConfidenceQuestions,
    overallValid,
  };
}

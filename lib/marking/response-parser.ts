import { z } from "zod";
import type {
  MarkingResponse,
  PerQuestionResult,
  QuestionForMarking,
  StrategyGroup,
  ValidatedMarkRecord,
  ValidationFlag,
} from "@/types/marking";
import { applyCalibration } from "./calibration";

// Zod schema for per-question result validation
const perQuestionSchema = z.object({
  questionNumber: z.string(),
  studentAnswer: z.string(),
  mark: z.number(),
  markBreakdown: z.string(),
  studentFeedback: z.string(),
  pageNos: z.array(z.number()),
  answerIsDiagram: z.boolean(),
});

/**
 * Parses and validates LLM responses from multiple strategy groups.
 * Merges results, validates per-question, applies calibration, and flags issues.
 *
 * Returns an array of ValidatedMarkRecord ready for database write.
 */
export function parseAndValidateResponses(
  groupResults: Array<{ group: StrategyGroup; response: MarkingResponse }>,
  allQuestions: QuestionForMarking[]
): ValidatedMarkRecord[] {
  // Merge results from all groups, detecting conflicts
  const mergedResults = mergeGroupResults(groupResults);

  // Build a question lookup by question_number
  const questionLookup = new Map<string, QuestionForMarking>();
  for (const q of allQuestions) {
    questionLookup.set(q.questionNumber, q);
  }

  const records: ValidatedMarkRecord[] = [];

  // Process each merged result
  for (const merged of mergedResults) {
    const flags: ValidationFlag[] = [...merged.flags];
    const question = questionLookup.get(merged.result.questionNumber);
    const maxMarks = question?.marks ?? 0;

    // Drop questions the LLM returned that we didn't ask about.
    // These are unsolicited results (the LLM read extra questions from the PDF)
    // and have no mark_total, no question_id — they would corrupt the summary.
    if (!question) {
      continue;
    }

    // Validate with Zod
    const parseResult = perQuestionSchema.safeParse(merged.result);
    if (!parseResult.success) {
      flags.push("SCHEMA_ERROR");
    }

    // Check empty answer
    if (!merged.result.studentAnswer || merged.result.studentAnswer.trim() === "") {
      flags.push("EMPTY_ANSWER");
    }

    // Apply calibration
    const calibrated = applyCalibration(
      merged.result,
      merged.strategy.calibration,
      question
    );

    // Check mark in range (post-calibration)
    let finalMark = calibrated.markAwarded;
    if (finalMark < 0) {
      finalMark = 0;
      flags.push("MARK_OUT_OF_RANGE");
    }
    if (maxMarks > 0 && finalMark > maxMarks) {
      finalMark = maxMarks;
      flags.push("MARK_OUT_OF_RANGE");
    }

    records.push({
      questionNumber: merged.result.questionNumber,
      questionId: question?.questionId ?? null,
      studentAnswer: merged.result.studentAnswer || null,
      markAwarded: finalMark,
      markAwardedPreCalibration: calibrated.markAwardedPreCalibration,
      markTotal: maxMarks,
      markBreakdown: merged.result.markBreakdown || null,
      studentFeedback: merged.result.studentFeedback || null,
      pageNos: merged.result.pageNos ?? [],
      answerIsDiagram: merged.result.answerIsDiagram,
      strategyId: merged.strategy.strategyId,
      calibrationApplied: calibrated.calibrationApplied,
      flags,
      requiresReview: flags.length > 0,
      thinkingSummary: merged.thinkingSummary,
    });
  }

  // Check for missing questions (QUESTION_NOT_MARKED)
  const markedNumbers = new Set(records.map((r) => r.questionNumber));
  for (const q of allQuestions) {
    if (!markedNumbers.has(q.questionNumber)) {
      records.push({
        questionNumber: q.questionNumber,
        questionId: q.questionId ?? null,
        studentAnswer: null,
        markAwarded: 0,
        markAwardedPreCalibration: 0,
        markTotal: q.marks,
        markBreakdown: null,
        studentFeedback: null,
        pageNos: [],
        answerIsDiagram: false,
        strategyId: "",
        calibrationApplied: null,
        flags: ["QUESTION_NOT_MARKED"],
        requiresReview: true,
        thinkingSummary: null,
      });
    }
  }

  return records;
}

interface MergedResult {
  result: PerQuestionResult;
  strategy: {
    strategyId: string;
    calibration: import("@/types/database").CalibrationConfig | null;
  };
  thinkingSummary: string | null;
  flags: ValidationFlag[];
}

/**
 * Merges results from parallel strategy groups.
 * Detects duplicates and routing conflicts.
 */
function mergeGroupResults(
  groupResults: Array<{ group: StrategyGroup; response: MarkingResponse }>
): MergedResult[] {
  const seen = new Map<string, MergedResult>();
  const merged: MergedResult[] = [];

  for (const { group, response } of groupResults) {
    for (const result of response.perQuestion) {
      const qNum = result.questionNumber;

      if (seen.has(qNum)) {
        // Routing conflict — same question from multiple groups
        // Keep existing (higher priority group was processed first), flag it
        const existing = seen.get(qNum)!;
        if (!existing.flags.includes("ROUTING_CONFLICT")) {
          existing.flags.push("ROUTING_CONFLICT");
        }
        continue;
      }

      // Check for duplicate question numbers within the same group
      const flags: ValidationFlag[] = [];
      const duplicateInGroup = response.perQuestion.filter(
        (r) => r.questionNumber === qNum
      );
      if (duplicateInGroup.length > 1) {
        flags.push("DUPLICATE_QUESTION");
      }

      const entry: MergedResult = {
        result,
        strategy: {
          strategyId: group.strategy.strategyId,
          calibration: group.strategy.calibration,
        },
        thinkingSummary: response.thinkingSummary,
        flags,
      };

      seen.set(qNum, entry);
      merged.push(entry);
    }
  }

  return merged;
}

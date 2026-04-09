import type { CalibrationConfig } from "@/types/database";
import type { PerQuestionResult, QuestionForMarking } from "@/types/marking";

export interface CalibratedMark {
  markAwarded: number;
  markAwardedPreCalibration: number;
  calibrationApplied: unknown | null;
}

/**
 * Applies calibration adjustments to a mark.
 * - Looks up the question's subtype in the calibration config
 * - Applies additive adjustment
 * - Enforces cap_at_max: adjusted mark cannot exceed question max marks
 * - Records pre-calibration mark for audit trail
 *
 * If calibration is null or no matching adjustment exists, passes through unchanged.
 */
export function applyCalibration(
  result: PerQuestionResult,
  calibration: CalibrationConfig | null,
  question: QuestionForMarking | undefined
): CalibratedMark {
  const preCal = result.mark;

  if (!calibration || !calibration.adjustments || calibration.adjustments.length === 0) {
    return {
      markAwarded: preCal,
      markAwardedPreCalibration: preCal,
      calibrationApplied: null,
    };
  }

  const questionSubtype = question?.questionSubtype;
  if (!questionSubtype) {
    return {
      markAwarded: preCal,
      markAwardedPreCalibration: preCal,
      calibrationApplied: null,
    };
  }

  const adjustment = calibration.adjustments.find(
    (a) => a.question_subtype === questionSubtype
  );

  if (!adjustment) {
    return {
      markAwarded: preCal,
      markAwardedPreCalibration: preCal,
      calibrationApplied: null,
    };
  }

  let adjusted = preCal + adjustment.adjustment;

  // Floor at 0
  if (adjusted < 0) adjusted = 0;

  // Cap at max if configured
  if (adjustment.cap_at_max && question && question.marks > 0) {
    adjusted = Math.min(adjusted, question.marks);
  }

  return {
    markAwarded: Math.round(adjusted),
    markAwardedPreCalibration: preCal,
    calibrationApplied: {
      questionSubtype: adjustment.question_subtype,
      adjustment: adjustment.adjustment,
      capAtMax: adjustment.cap_at_max,
    },
  };
}

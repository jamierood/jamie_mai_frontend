import type { CalibrationConfig } from "./database";

// ---------------------------------------------------------------------------
// Domain types for the marking pipeline
// ---------------------------------------------------------------------------

/** A question prepared for marking, with all metadata needed for routing and LLM calls */
export interface QuestionForMarking {
  questionNumber: string;
  questionText: string;
  questionCategory: string;
  questionSubtype: string;
  questionType?: string;
  marks: number;
  criteria: unknown;
  questionId?: string;
}

/** Strategy as snapshotted at job start */
export interface StrategySnapshot {
  strategyId: string;
  name: string;
  routingKey: string;
  promptTemplate: string;
  responseSchema: object;
  modelId: string;
  thinkingBudget: number;
  calibration: CalibrationConfig | null;
}

/** A group of questions assigned to a single strategy for one LLM call */
export interface StrategyGroup {
  strategy: StrategySnapshot;
  questions: QuestionForMarking[];
}

/** The payload sent to a MarkingEngine implementation */
export interface MarkingPayload {
  submissionFileUri: string;
  markingGuideFileUri: string | null;
  assessmentType: "essay" | "exam_style";
  questions: QuestionForMarking[];
  feedbackStructurePrompt: string | null;
  strategy: StrategySnapshot;
  questionData: unknown;
}

/** What comes back from the engine */
export interface MarkingResponse {
  perQuestion: PerQuestionResult[];
  thinkingSummary: string | null;
  rawResponse: unknown;
}

/** Per-question result from the LLM */
export interface PerQuestionResult {
  questionNumber: string;
  studentAnswer: string;
  mark: number;
  markBreakdown: string;
  studentFeedback: string;
  pageNos: number[];
  answerIsDiagram: boolean;
}

/** A validated mark record ready for database write */
export interface ValidatedMarkRecord {
  questionNumber: string;
  questionId: string | null;
  studentAnswer: string | null;
  markAwarded: number;
  markAwardedPreCalibration: number;
  markTotal: number;
  markBreakdown: string | null;
  studentFeedback: string | null;
  pageNos: number[];
  answerIsDiagram: boolean;
  strategyId: string;
  calibrationApplied: unknown | null;
  flags: ValidationFlag[];
  requiresReview: boolean;
  thinkingSummary: string | null;
}

/** File reference from upload adapter */
export interface FileReference {
  provider: "gemini" | "openai" | "claude";
  uri: string;
  uploadedAt: Date;
}

/** Validation flags for per-question issues */
export type ValidationFlag =
  | "SCHEMA_ERROR"
  | "MARK_OUT_OF_RANGE"
  | "EMPTY_ANSWER"
  | "QUESTION_NOT_MARKED"
  | "DUPLICATE_QUESTION"
  | "ROUTING_CONFLICT"
  | "UNEXPECTED_QUESTION";

/** Pipeline error codes */
export type PipelineErrorCode =
  | "PREREQUISITE_NOT_MET"
  | "FILE_NOT_FOUND"
  | "FILE_EMPTY"
  | "FILE_TOO_LARGE"
  | "FILE_UPLOAD_FAILED"
  | "NO_ACTIVE_STRATEGY"
  | "LLM_CALL_FAILED"
  | "RESPONSE_PARSE_FAILED"
  | "DUPLICATE_JOB";

/** Active strategy config row with joined strategy */
export interface ActiveStrategyWithDetails {
  routingKey: string;
  strategyId: string;
  priority: number;
  routingRule: Record<string, unknown>;
  isFallback: boolean;
  strategy: StrategySnapshot;
}

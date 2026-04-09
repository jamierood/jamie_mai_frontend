// ---------------------------------------------------------------------------
// Types for the assessment processing pipeline (question extraction)
// ---------------------------------------------------------------------------

/** What the extraction LLM returns for each question */
export interface ExtractedQuestion {
  question_number: string;
  question_text: string;
  question_category: "objective" | "subjective";
  question_subtype:
    | "short_answer"
    | "multiple_choice"
    | "true_false"
    | "calculation"
    | "extended_response"
    | "essay";
  question_type?: string;
  marks: number;
  criteria: string;
  confidence: number; // 0.0 - 1.0
}

/** The full extraction response from the LLM */
export interface ExtractionResponse {
  questions: ExtractedQuestion[];
  assessmentTypeInferred: "exam_style" | "essay";
  totalMarks: number;
  extractionNotes: string;
  thinkingSummary: string | null;
  rawResponse: unknown;
}

/** Validation result for a single extracted question */
export interface QuestionValidationResult {
  question: ExtractedQuestion;
  isValid: boolean;
  issues: string[];
  lowConfidence: boolean; // confidence < 0.7
}

/** Overall extraction validation */
export interface ExtractionValidationResult {
  questions: QuestionValidationResult[];
  totalMarksFromQuestions: number;
  totalMarksFromLLM: number;
  totalMarksMatch: boolean;
  hasLowConfidenceQuestions: boolean;
  overallValid: boolean;
}

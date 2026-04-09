// Database types — manually defined to match migration schema.
// Can be replaced with auto-generated types via `npm run db:gen-types`.

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  feedback_structure_prompt: string | null;
  created_at: string;
  updated_at: string;
}

export interface Assessment {
  id: string;
  user_id: string | null;
  title: string;
  assessment_type: "essay" | "exam_style" | null;
  assessment_json_ai: AssessmentJsonAi | null;
  marking_guide_file_path: string | null;
  gemini_marking_guide_uri: string | null;
  gemini_marking_guide_uploaded_at: string | null;
  marking_status: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface AssessmentJsonAi {
  questions: AssessmentQuestion[];
  [key: string]: unknown;
}

export interface AssessmentQuestion {
  question_number: string;
  question_text: string;
  question_category: string;
  question_subtype: string;
  question_type?: string;
  marks: number;
  criteria?: unknown;
  [key: string]: unknown;
}

export interface Question {
  id: string;
  assessment_id: string;
  question_number: string;
  question_text: string | null;
  question_category: string | null;
  question_subtype: string | null;
  question_type: string | null;
  marks: number | null;
  criteria: unknown | null;
  created_at: string;
}

export interface Submission {
  id: string;
  assessment_id: string;
  user_id: string | null;
  student_name: string | null;
  file_path: string | null;
  gemini_file_uri: string | null;
  gemini_file_uploaded_at: string | null;
  status: string;
  progress: number;
  has_flagged_marks: boolean;
  marking_completed_at: string | null;
  marking_failed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MarkingStrategy {
  id: string;
  name: string;
  description: string | null;
  routing_key: string;
  prompt_template: string;
  response_schema: object;
  model_id: string;
  thinking_budget: number;
  calibration: CalibrationConfig | null;
  promoted_from_eval: string | null;
  created_at: string;
  created_by: string | null;
}

export interface ActiveStrategyConfig {
  routing_key: string;
  strategy_id: string;
  priority: number;
  routing_rule: Record<string, unknown>;
  is_fallback: boolean;
  updated_at: string;
  promoted_by: string | null;
  // Joined relation
  marking_strategies?: MarkingStrategy;
}

export interface MarkingJob {
  id: string;
  submission_id: string;
  trigger_job_id: string | null;
  status: "QUEUED" | "PROCESSING" | "COMPLETE" | "FAILED" | "CANCELLED";
  strategy_snapshot: unknown | null;
  last_pipeline_step: string | null;
  started_at: string;
  completed_at: string | null;
  failed_at: string | null;
  error_code: string | null;
  error_message: string | null;
  created_at: string;
}

export interface MarkingJobInsert {
  submission_id: string;
  trigger_job_id?: string;
  status?: string;
  strategy_snapshot?: unknown;
  last_pipeline_step?: string;
}

export interface SubmissionMark {
  id: string;
  submission_id: string;
  marking_job_id: string;
  question_number: string;
  question_id: string | null;
  student_answer: string | null;
  mark_awarded: number | null;
  mark_awarded_pre_calibration: number | null;
  mark_total: number | null;
  mark_breakdown: string | null;
  student_feedback: string | null;
  page_nos: number[] | null;
  answer_is_diagram: boolean;
  strategy_id: string | null;
  calibration_applied: unknown | null;
  flags: string[];
  requires_review: boolean;
  thinking_summary: string | null;
  created_at: string;
  teacher_reviewed_at: string | null;
  teacher_mark_override: number | null;
  teacher_override_reason: string | null;
}

export interface SubmissionMarkInsert {
  submission_id: string;
  marking_job_id: string;
  question_number: string;
  question_id?: string | null;
  student_answer?: string | null;
  mark_awarded?: number | null;
  mark_awarded_pre_calibration?: number | null;
  mark_total?: number | null;
  mark_breakdown?: string | null;
  student_feedback?: string | null;
  page_nos?: number[] | null;
  answer_is_diagram?: boolean;
  strategy_id?: string | null;
  calibration_applied?: unknown | null;
  flags?: string[];
  requires_review?: boolean;
  thinking_summary?: string | null;
}

export interface SubmissionMarkingSummary {
  id: string;
  submission_id: string;
  marking_job_id: string;
  total_mark_awarded: number;
  total_mark_available: number;
  percentage: number;
  questions_flagged: number;
  created_at: string;
  marking_completed_at: string | null;
}

export interface SubmissionMarkingSummaryInsert {
  submission_id: string;
  marking_job_id: string;
  total_mark_awarded: number;
  total_mark_available: number;
  percentage: number;
  questions_flagged: number;
  marking_completed_at?: string;
}

export interface CalibrationConfig {
  adjustments: CalibrationAdjustment[];
}

export interface CalibrationAdjustment {
  question_subtype: string;
  adjustment: number;
  cap_at_max: boolean;
}

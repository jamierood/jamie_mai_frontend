-- Migration 002: Marking pipeline tables
-- marking_strategies, active_strategy_config, marking_jobs,
-- submission_marks, submission_marking_summary

-- -------------------------------------------------------------------------
-- marking_strategies — immutable log of all strategies ever created
-- -------------------------------------------------------------------------
CREATE TABLE marking_strategies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  routing_key TEXT NOT NULL,
  prompt_template TEXT NOT NULL,
  response_schema JSONB NOT NULL,
  model_id TEXT NOT NULL,
  thinking_budget INTEGER NOT NULL DEFAULT 4096,
  calibration JSONB,
  promoted_from_eval TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES profiles(id)
);

CREATE INDEX idx_marking_strategies_routing_key ON marking_strategies(routing_key);

-- -------------------------------------------------------------------------
-- active_strategy_config — routing table mapping slots to active strategies
-- -------------------------------------------------------------------------
CREATE TABLE active_strategy_config (
  routing_key TEXT PRIMARY KEY,
  strategy_id UUID NOT NULL REFERENCES marking_strategies(id),
  priority INTEGER NOT NULL,
  routing_rule JSONB NOT NULL DEFAULT '{}',
  is_fallback BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  promoted_by UUID REFERENCES profiles(id)
);

-- -------------------------------------------------------------------------
-- marking_jobs — one row per marking job run
-- -------------------------------------------------------------------------
CREATE TABLE marking_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES submissions(id),
  trigger_job_id TEXT,
  status TEXT NOT NULL DEFAULT 'QUEUED'
    CHECK (status IN ('QUEUED', 'PROCESSING', 'COMPLETE', 'FAILED', 'CANCELLED')),
  strategy_snapshot JSONB,
  last_pipeline_step TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,
  error_code TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_marking_jobs_submission_id ON marking_jobs(submission_id);
CREATE INDEX idx_marking_jobs_status ON marking_jobs(status);

-- -------------------------------------------------------------------------
-- submission_marks — one row per question per submission
-- -------------------------------------------------------------------------
CREATE TABLE submission_marks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES submissions(id),
  marking_job_id UUID NOT NULL REFERENCES marking_jobs(id),
  question_number TEXT NOT NULL,
  question_id UUID REFERENCES questions(id),
  student_answer TEXT,
  mark_awarded INTEGER,
  mark_awarded_pre_calibration INTEGER,
  mark_total INTEGER,
  mark_breakdown TEXT,
  student_feedback TEXT,
  page_nos INTEGER[],
  answer_is_diagram BOOLEAN NOT NULL DEFAULT false,
  strategy_id UUID REFERENCES marking_strategies(id),
  calibration_applied JSONB,
  flags TEXT[] NOT NULL DEFAULT '{}',
  requires_review BOOLEAN NOT NULL DEFAULT false,
  thinking_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  teacher_reviewed_at TIMESTAMPTZ,
  teacher_mark_override INTEGER,
  teacher_override_reason TEXT,
  UNIQUE(submission_id, marking_job_id, question_number)
);

CREATE INDEX idx_submission_marks_submission_id ON submission_marks(submission_id);
CREATE INDEX idx_submission_marks_job_id ON submission_marks(marking_job_id);
CREATE INDEX idx_submission_marks_requires_review ON submission_marks(requires_review)
  WHERE requires_review = true;

-- -------------------------------------------------------------------------
-- submission_marking_summary — aggregate per submission
-- -------------------------------------------------------------------------
CREATE TABLE submission_marking_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL REFERENCES submissions(id),
  marking_job_id UUID NOT NULL REFERENCES marking_jobs(id),
  total_mark_awarded INTEGER NOT NULL,
  total_mark_available INTEGER NOT NULL,
  percentage FLOAT NOT NULL,
  questions_flagged INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  marking_completed_at TIMESTAMPTZ,
  UNIQUE(submission_id, marking_job_id)
);

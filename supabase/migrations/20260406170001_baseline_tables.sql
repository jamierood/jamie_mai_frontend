-- Migration 001: Baseline tables for the marking pipeline
-- These are minimal versions of core tables. Future migrations will add
-- the full set of columns from the core data model brief.

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -------------------------------------------------------------------------
-- profiles (maps to Supabase auth.users)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  feedback_structure_prompt TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -------------------------------------------------------------------------
-- assessments
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  title TEXT NOT NULL,
  assessment_type TEXT CHECK (assessment_type IN ('essay', 'exam_style')),
  assessment_json_ai JSONB,
  marking_guide_file_path TEXT,
  gemini_marking_guide_uri TEXT,
  gemini_marking_guide_uploaded_at TIMESTAMPTZ,
  marking_status TEXT NOT NULL DEFAULT 'NOT_STARTED',
  status TEXT NOT NULL DEFAULT 'DRAFT',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -------------------------------------------------------------------------
-- questions (extracted from assessment, allows FK from marks)
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  question_number TEXT NOT NULL,
  question_text TEXT,
  question_category TEXT,
  question_subtype TEXT,
  question_type TEXT,
  marks INTEGER,
  criteria JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(assessment_id, question_number)
);

-- -------------------------------------------------------------------------
-- submissions
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  student_name TEXT,
  file_path TEXT,
  gemini_file_uri TEXT,
  gemini_file_uploaded_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'UNPROCESSED',
  progress FLOAT NOT NULL DEFAULT 0.0,
  has_flagged_marks BOOLEAN NOT NULL DEFAULT false,
  marking_completed_at TIMESTAMPTZ,
  marking_failed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -------------------------------------------------------------------------
-- Indexes
-- -------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_assessments_user_id ON assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_questions_assessment_id ON questions(assessment_id);
CREATE INDEX IF NOT EXISTS idx_submissions_assessment_id ON submissions(assessment_id);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON submissions(status);

-- -------------------------------------------------------------------------
-- Auto-update updated_at trigger
-- -------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_assessments_updated_at
  BEFORE UPDATE ON assessments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_submissions_updated_at
  BEFORE UPDATE ON submissions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Migration 004: Add missing marking timestamp columns to assessments
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS marking_started_at TIMESTAMPTZ;
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS marking_completed_at TIMESTAMPTZ;

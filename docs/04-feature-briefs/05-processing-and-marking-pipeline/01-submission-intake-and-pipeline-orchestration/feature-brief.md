# Submission Intake and Pipeline Orchestration

## 1. Metadata

| Item | Value |
|------|-------|
| Feature name | Submission Intake and Pipeline Orchestration |
| Parent stage | Stage 5: Processing and Marking Pipeline |
| Sub-stage | Pipeline Entry Point and Job Management |
| Status | Draft |
| Priority | Critical |
| Owner | Marking.ai Product |

---

## 2. Purpose and context

This feature covers how a submission enters the marking pipeline and how the end-to-end marking job is orchestrated. It is the entry point for all AI marking in Marking.ai V3.

When a teacher triggers marking — either for a single submission or a batch — a Trigger.dev job is enqueued. That job coordinates the full pipeline: file preparation, marking engine execution, response parsing, and result storage. All pipeline logic lives in Trigger.dev jobs. Supabase is the system of record; Trigger.dev is the executor.

This brief defines the job structure, the data assembled at intake, and the handoff points between pipeline stages.

---

## 3. User problem

A teacher uploads student submissions and wants them marked. Marking is computationally expensive and must not block the UI. The teacher needs to know their submissions are queued, see progress in real time, and be confident results will appear reliably — even if a single submission fails, the rest should complete.

---

## 4. Trigger points

Marking is triggered in three scenarios:

1. **Single submission**: Teacher marks one submission manually from the submission detail view.
2. **Batch marking**: Teacher marks all unprocessed submissions for an assessment at once.
3. **Reprocess**: Teacher or support retriggers marking for a submission that previously failed or whose results need refreshing (e.g. after a marking guide update).

All three entry points call the same underlying Trigger.dev job. The difference is upstream logic that decides which submission IDs to enqueue.

---

## 5. What is assembled at intake

Before the marking job runs, the following data must be available in Supabase. The job reads these at job start — it does not accept them as parameters, to ensure it always works from the current system of record.

| Data | Source |
|------|--------|
| Submission PDF storage path | `submissions.file_path` |
| Assessment structured data | `assessments.assessment_json_ai` |
| Assessment type | `assessments.assessment_type` (`essay` / `exam_style`) |
| Questions with marks and types | Derived from `assessment_json_ai` |
| Teacher feedback structure prompt | `profiles.feedback_structure_prompt` |
| Active strategy config | `active_strategy_config` (full table, loaded once per job) |

If any required field is missing (e.g. `assessment_json_ai` is null because assessment processing has not completed), the job fails immediately with a `PREREQUISITE_NOT_MET` error and does not proceed.

---

## 6. Job structure

The marking job is a Trigger.dev task defined in `lib/jobs/markSubmission.ts`. Its execution steps map to the pipeline briefs that follow:

```
markSubmission(submissionId)
  1. Load submission and assessment data from Supabase
  2. Validate prerequisites (assessment processed, no active job already running)
  3. Set submission status → PROCESSING, progress → 0.0
  4. Upload submission PDF to Gemini Files API → receive file URI       [Brief 02]
  5. Load active strategy config, classify questions, group by strategy  [Brief 03]
  6. Execute LLM marking calls (parallel per strategy group)             [Brief 03]
  7. Parse and validate LLM responses                                    [Brief 04]
  8. Apply calibration adjustments                                       [Brief 04]
  9. Write mark records to Supabase                                      [Brief 04]
  10. Update submission status → COMPLETE, progress → 1.0
  11. Trigger downstream jobs (feedback formatting, notifications)
```

Progress is updated at each step (see Brief 06 for the full status and progress model).

---

## 7. Batch orchestration

For batch marking, a parent Trigger.dev task (`batchMarkAssessment`) fans out individual `markSubmission` jobs — one per submission. Each runs independently. A failure in one submission does not cancel others. The parent job tracks how many children have completed or failed and updates the assessment-level status accordingly.

```
batchMarkAssessment(assessmentId)
  1. Load all submissions with status UNPROCESSED or FAILED for this assessment
  2. Enqueue markSubmission(submissionId) for each
  3. Monitor child jobs
  4. On all complete → set assessment marking_status → COMPLETE
  5. On any failure → set assessment marking_status → PARTIAL_COMPLETE with failure count
```

---

## 8. Duplicate job prevention

Before enqueuing, the system checks for an already-running job for the same submission. If one is active (status `PROCESSING`), the new enqueue request is rejected with a clear message. This prevents double-marking caused by impatient re-clicks or retry triggers firing while a job is still running.

The check uses `marking_jobs.status` in Supabase, which is the system of record for job state (not Trigger.dev's internal state, which may not be immediately queryable).

---

## 9. Data model

**marking_jobs**

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | PK |
| submission_id | UUID | FK → submissions |
| trigger_job_id | text | Trigger.dev run ID |
| status | enum | `QUEUED`, `PROCESSING`, `COMPLETE`, `FAILED`, `CANCELLED` |
| strategy_snapshot | JSONB | Copy of active_strategy_config at job start — for auditability |
| started_at | timestamptz | |
| completed_at | timestamptz | nullable |
| failed_at | timestamptz | nullable |
| error_code | text | nullable |
| error_message | text | nullable |
| created_at | timestamptz | |

`strategy_snapshot` captures the exact strategies that were active when the job ran. This means if strategies are updated later, the historical record is preserved — support and teachers can see exactly which strategy produced each set of marks.

---

## 10. Acceptance criteria

1. Triggering marking for a submission enqueues a Trigger.dev job and immediately sets submission status to `PROCESSING`.
2. Batch marking fans out individual jobs; a failure in one submission does not prevent others from completing.
3. If a submission is already being processed, a duplicate job is not enqueued.
4. If prerequisites are missing (assessment not yet processed), the job fails immediately with `PREREQUISITE_NOT_MET` — no partial execution.
5. The `strategy_snapshot` on the `marking_jobs` record captures the exact config used at runtime.
6. All job state transitions are written to `marking_jobs` in Supabase, not only to Trigger.dev's dashboard.

---

## 11. Dependencies

**Depends on:**
- Stage 3: Assessment Creation (assessment must be processed and `assessment_json_ai` populated)
- Stage 4: Submission Intake (submission must be uploaded and `file_path` set)
- Brief 02: File Preparation (next step in pipeline)
- `active_strategy_config` table populated (at least one fallback strategy active)

**Feeds into:**
- Brief 02: File Preparation
- Brief 03: Marking Engine
- Brief 06: Status Model and Progress Reporting

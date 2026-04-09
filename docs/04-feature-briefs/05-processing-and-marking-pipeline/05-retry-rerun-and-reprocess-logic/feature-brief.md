# Retry, Rerun and Reprocess Logic

## 1. Metadata

| Item | Value |
|------|-------|
| Feature name | Retry, Rerun and Reprocess Logic |
| Parent stage | Stage 5: Processing and Marking Pipeline |
| Sub-stage | Pipeline Resilience |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

---

## 2. Purpose and context

Marking jobs interact with external APIs (Gemini Files API, LLM providers) that can fail transiently. A network timeout, a rate limit response, or a malformed LLM reply should not permanently fail a submission — it should be retried automatically. When automatic retries are exhausted, the system must provide a clear path for a teacher or support agent to manually retrigger the job.

This brief covers three distinct scenarios:

- **Automatic retry**: transient failures handled silently during the job run
- **Manual rerun**: teacher or support retriggers a job that permanently failed
- **Reprocess**: teacher requests a full re-mark after a marking guide update or strategy change

---

## 3. Automatic retry

Trigger.dev provides native retry with configurable backoff. The `markSubmission` job is configured with:

```typescript
export const markSubmission = task({
  id: "mark-submission",
  retry: {
    maxAttempts: 3,
    factor: 2,
    minTimeoutInMs: 5000,
    maxTimeoutInMs: 60000,
  },
  run: async (payload) => { ... }
})
```

**What triggers automatic retry:**

| Error type | Retry? |
|------------|--------|
| LLM provider timeout | Yes |
| LLM rate limit (429) | Yes — with backoff |
| LLM invalid JSON response | Yes |
| Gemini Files API upload failure | Yes |
| Supabase connection error | Yes |
| `PREREQUISITE_NOT_MET` (assessment not processed) | No — retrying will not fix this |
| `FILE_NOT_FOUND` (submission missing from storage) | No |
| Validation failure on parsed response | No — partial results written with flags |

Errors that cannot be fixed by retrying (missing files, unprocessed assessments) fail immediately on the first attempt and are written to `marking_jobs` as permanent failures. This prevents burning retry budget on unrecoverable states.

---

## 4. Idempotency

Because jobs can be retried, the pipeline must be idempotent — running the same job twice for the same submission must not produce duplicate mark records.

The write step (Brief 04) uses an upsert strategy: if mark records already exist for the `(submission_id, marking_job_id)` pair, they are overwritten rather than duplicated. The `marking_job_id` is set at job start and remains stable across retry attempts.

Before the file upload step (Brief 02), the job checks whether a valid Gemini file URI already exists. If it does, the upload is skipped. This prevents re-uploading the same file on each retry attempt.

---

## 5. Manual rerun

When all automatic retries are exhausted, the job is marked `FAILED` in `marking_jobs`. The submission status is set to `FAILED` in the `submissions` table.

A failed submission can be manually retriggered by:

- **The teacher** from the submission detail view — a "Retry marking" button appears when a submission has `status = FAILED`
- **Support** via an internal admin action (when available) or directly via the Trigger.dev dashboard

A manual rerun creates a **new `marking_jobs` record** with a new `trigger_job_id`. The previous failed record is retained for audit purposes. The new job runs through the full pipeline from the beginning, re-reading the current `active_strategy_config` (in case strategies have been updated since the failure).

---

## 6. Reprocess (re-mark)

Reprocess is distinct from retry. A reprocess is intentional — the teacher wants the submission marked again, typically because:

- The marking guide was updated after initial marking
- A new strategy has been promoted and the teacher wants to apply it to an already-marked submission
- The teacher suspects the initial marking was incorrect and wants a fresh result

Reprocess is triggered by the teacher from the submission detail view. It is only available for submissions with `status = MARKED` or `status = FAILED`.

A reprocess job:

1. Archives the existing mark records (sets `archived_at` timestamp, does not delete)
2. Creates a new `marking_jobs` record with `job_type = REPROCESS`
3. Runs the full pipeline with the current `active_strategy_config`
4. Writes new mark records

The teacher's mark overrides from the previous run are **not** carried forward. The reprocess produces a clean AI result that the teacher can then review and override again if needed. This is intentional: a reprocess is a request for fresh AI marking, not a patch on top of the old result.

---

## 7. Batch retry and reprocess

For batch jobs, retry and reprocess operate at the individual submission level. A failed submission in a batch can be retried without affecting other submissions. A teacher can trigger "Retry all failed" from the assessment view, which enqueues individual retry jobs for all submissions with `status = FAILED`.

There is no "reprocess all" in V1. This is intentional — bulk reprocessing of already-marked submissions is a high-impact action that should require deliberate per-submission or explicit bulk confirmation.

---

## 8. Rate limit handling

LLM providers enforce rate limits on both requests per minute and tokens per minute. During batch marking of large cohorts, the job orchestrator must respect these limits.

Trigger.dev's concurrency and rate limit controls are used to cap the number of parallel marking jobs:

```typescript
export const markSubmission = task({
  id: "mark-submission",
  concurrencyLimit: 10, // max 10 submissions marking simultaneously per workspace
  ...
})
```

When a 429 (rate limit) response is received from the LLM provider, the job pauses and retries with exponential backoff. The pause duration respects the `Retry-After` header if present.

For V1, the concurrency limit is set conservatively (10 per workspace). This will be tuned based on observed throughput and provider quota in production.

---

## 9. Acceptance criteria

1. Transient failures (timeouts, 429s, invalid JSON) are retried automatically up to 3 times with exponential backoff.
2. Permanent failure conditions (`PREREQUISITE_NOT_MET`, `FILE_NOT_FOUND`) fail immediately on the first attempt — they do not consume retry budget.
3. The pipeline is idempotent: retrying a job for the same submission does not create duplicate mark records.
4. A permanently failed submission can be retriggered by the teacher from the UI.
5. A manual rerun creates a new `marking_jobs` record; the previous failed record is retained.
6. A reprocess archives existing marks before writing new ones; archived marks are never deleted.
7. Batch retry ("retry all failed") enqueues individual retry jobs for each failed submission in an assessment.

---

## 10. Dependencies

**Depends on:**
- Brief 01: Submission Intake (job structure and `marking_jobs` table)
- Brief 03: Marking Engine (LLM calls that may fail)
- Brief 04: Response Parsing and Storage (idempotent write behaviour)
- Trigger.dev retry configuration

**Feeds into:**
- Brief 06: Status Model and Progress Reporting (failed/retrying status)
- Brief 07: Failure Handling and Supportability (persistent failure visibility)

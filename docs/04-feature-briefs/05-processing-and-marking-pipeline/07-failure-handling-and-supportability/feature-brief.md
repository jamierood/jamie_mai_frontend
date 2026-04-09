# Failure Handling and Supportability

## 1. Metadata

| Item | Value |
|------|-------|
| Feature name | Failure Handling and Supportability |
| Parent stage | Stage 5: Processing and Marking Pipeline |
| Sub-stage | Pipeline Resilience and Support Tooling |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

---

## 2. Purpose and context

Marking jobs will occasionally fail. When they do, the system must make it easy to understand why, provide actionable information to teachers, and give support agents (and eventually an internal admin interface) the tools to investigate and resolve issues without needing direct database access.

This brief covers: error classification, failure visibility for teachers and support, logging standards for the marking pipeline, and the data that must be preserved to support post-failure investigation.

---

## 3. Error classification

Every failure in the marking pipeline is assigned an error code. Error codes fall into two categories: **retriable** (transient, automatic retry appropriate) and **permanent** (will not resolve on retry).

### Permanent errors

| Error code | Cause | Resolution |
|------------|-------|------------|
| `PREREQUISITE_NOT_MET` | Assessment not yet processed; `assessment_json_ai` is null | Wait for assessment processing to complete, then retry |
| `FILE_NOT_FOUND` | Submission file missing from Supabase Storage | Re-upload submission file |
| `FILE_EMPTY` | Submission file is 0 bytes | Re-upload submission file |
| `FILE_TOO_LARGE` | Submission file exceeds upload limit | Check file integrity; compress if needed |
| `ASSESSMENT_TYPE_UNKNOWN` | `assessment_type` not set or unrecognised | Update assessment type; reprocess |
| `NO_ACTIVE_STRATEGY` | No active strategy in `active_strategy_config` (not even a fallback) | Add a fallback strategy row to config |
| `DUPLICATE_JOB` | A job is already actively running for this submission | Wait for active job to complete |

### Retriable errors

| Error code | Cause |
|------------|-------|
| `LLM_TIMEOUT` | LLM provider did not respond within timeout |
| `LLM_RATE_LIMIT` | Provider returned 429 |
| `LLM_INVALID_RESPONSE` | Response was not valid JSON or did not match schema |
| `LLM_EMPTY_RESPONSE` | Provider returned an empty or null response |
| `FILE_UPLOAD_FAILED` | Gemini Files API upload failed |
| `DB_CONNECTION_ERROR` | Supabase connection failed during write |

---

## 4. What is logged per failure

When a marking job fails (permanently or after retries exhausted), the following are written to `marking_jobs`:

| Field | Content |
|-------|---------|
| `status` | `FAILED` |
| `error_code` | One of the error codes above |
| `error_message` | Human-readable description |
| `failed_at` | Timestamp |
| `retry_count` | Number of attempts made |
| `strategy_snapshot` | The strategy config active at the time of failure |
| `last_pipeline_step` | Which step the job failed at (e.g. `FILE_UPLOAD`, `LLM_CALL`, `DB_WRITE`) |

This information is surfaced in the Trigger.dev Cloud dashboard for support and engineering, and is also queryable via Supabase for any future internal admin tooling.

---

## 5. Logging standards

All marking pipeline logs are structured (JSON) using Pino (consistent with the platform observability brief). Every log entry includes:

```json
{
  "level": "error",
  "submissionId": "uuid",
  "markingJobId": "uuid",
  "workspaceId": "uuid",
  "pipelineStep": "LLM_CALL",
  "errorCode": "LLM_TIMEOUT",
  "modelId": "gemini-2.5-pro",
  "strategyId": "uuid",
  "attemptNumber": 2,
  "durationMs": 30041,
  "message": "LLM call timed out after 30s on attempt 2 of 3"
}
```

Log levels in the pipeline:
- `info`: Normal progress checkpoints (job started, file uploaded, LLM response received)
- `warn`: Retriable errors, validation flags on individual questions, calibration applied
- `error`: Job-level failures, LLM errors after retries exhausted, unexpected exceptions

Logs are sent to Sentry for error alerting. `warn` logs do not trigger Sentry alerts. `error` logs do — but are deduplicated so a single bad submission does not generate repeated alerts.

---

## 6. Support-accessible data

When a teacher contacts support about a failed or suspicious marking result, the following information must be accessible to the support agent without needing to query raw SQL:

| Information | Where it lives |
|-------------|---------------|
| Why the job failed | `marking_jobs.error_code`, `error_message` |
| Which strategy was used | `submission_marks.strategy_id` → `marking_strategies.name` |
| What the LLM actually returned | `submission_marks.mark_breakdown`, `thinking_summary` |
| Whether calibration was applied | `submission_marks.calibration_applied` |
| Which questions are flagged | `submission_marks` where `requires_review = true` |
| Teacher overrides | `submission_marks.teacher_mark_override`, `teacher_override_reason` |
| Full job timeline | `marking_jobs` record |

In V1, this data is accessible via the Trigger.dev Cloud dashboard and direct Supabase queries. A dedicated internal admin interface is deferred (see platform observability brief).

---

## 7. Teacher-facing failure messaging

When a submission fails and the teacher sees the failure in the UI, the message must be:

- **Actionable**: tell the teacher what they can do (e.g. "Retry marking" button, or "Please contact support with job ID: xxx")
- **Not technical**: do not expose error codes, stack traces, or internal identifiers to teachers
- **Honest**: if the failure is waiting for assessment processing to complete, say so

Example failure messages per error code:

| Error code | Teacher-facing message |
|------------|----------------------|
| `PREREQUISITE_NOT_MET` | "This submission can't be marked yet — the assessment is still being processed. Try again in a moment." |
| `FILE_NOT_FOUND` | "We couldn't find this submission file. Please re-upload the submission and try again." |
| `LLM_TIMEOUT` (after retries) | "Marking timed out. Please retry — if the problem persists, contact support." |
| `NO_ACTIVE_STRATEGY` | "Marking is temporarily unavailable. Please contact support." |

The job ID (`marking_jobs.id`) is shown to teachers in technical detail views so they can quote it to support.

---

## 8. Alerting

Sentry error alerts are configured for:

- Any `error`-level log from the marking pipeline
- More than 5 submissions in a single workspace failing within 10 minutes (potential systemic issue)
- `NO_ACTIVE_STRATEGY` errors (configuration error that blocks all marking)

Alerts go to the engineering on-call channel. Batch failure alerts include the workspace ID and assessment ID so the scope of impact is immediately clear.

---

## 9. Acceptance criteria

1. Every failure writes a structured error code and message to `marking_jobs` before the job terminates.
2. `last_pipeline_step` is always recorded so support knows exactly where in the pipeline the failure occurred.
3. Permanent errors fail immediately on the first attempt without consuming retry budget.
4. Teacher-facing failure messages are plain English, actionable, and do not expose technical internals.
5. All `error`-level pipeline events trigger a Sentry alert.
6. Support agents can reconstruct the full context of a failed marking job from `marking_jobs` and `submission_marks` records alone — without needing to read Trigger.dev's internal logs.

---

## 10. Dependencies

**Depends on:**
- Brief 01: Submission Intake (`marking_jobs` table)
- Brief 05: Retry, Rerun and Reprocess Logic (retry exhaustion triggers permanent failure)
- Brief 06: Status Model (failure states)
- Sentry (error alerting)
- Trigger.dev Cloud dashboard (job inspection)

**Feeds into:**
- Internal admin tooling (future)
- Stage 6: Marking Review (teacher sees failure state and retry option)

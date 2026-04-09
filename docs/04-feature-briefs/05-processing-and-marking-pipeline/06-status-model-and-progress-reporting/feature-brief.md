# Status Model and Progress Reporting

## 1. Metadata

| Item | Value |
|------|-------|
| Feature name | Status Model and Progress Reporting |
| Parent stage | Stage 5: Processing and Marking Pipeline |
| Sub-stage | Pipeline Observability (User-Facing) |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

---

## 2. Purpose and context

Marking is an async background operation that can take several seconds to several minutes depending on submission size and LLM latency. Teachers must be able to see what is happening to their submissions in real time — which are being processed, which are done, and which have failed.

This brief defines the submission status model, progress tracking, and how status is surfaced in the teacher-facing UI. It is distinct from the internal observability tooling (Sentry, Trigger.dev dashboard) covered in the platform observability brief — this brief is about what teachers see.

---

## 3. Submission status model

Each submission has a `status` field that represents its current state in the marking lifecycle:

| Status | Meaning |
|--------|---------|
| `UNPROCESSED` | Submission uploaded; not yet queued for marking |
| `QUEUED` | Marking job enqueued in Trigger.dev; not yet started |
| `PROCESSING` | Marking job actively running |
| `MARKED` | Marking complete; results available for teacher review |
| `FAILED` | Marking failed after all retries exhausted |
| `CANCELLED` | Job cancelled by teacher or system before completion |

Status transitions are always forward-moving except for `FAILED` → `QUEUED` (when a teacher triggers a retry) and `MARKED` → `QUEUED` (when a teacher triggers a reprocess).

---

## 4. Progress tracking

In addition to status, each submission has a `progress` field (float, 0.0–1.0) that provides granular visibility within the `PROCESSING` state. This maps directly to how the V2 n8n workflow tracked progress — a numeric value updated incrementally as each pipeline step completes.

Progress checkpoints are written to `submissions.progress` at each meaningful step:

| Pipeline step | Progress value |
|--------------|---------------|
| Job started | 0.05 |
| File upload to Gemini complete | 0.20 |
| Strategy config loaded, questions classified | 0.30 |
| LLM call(s) dispatched | 0.40 |
| LLM response(s) received | 0.70 |
| Validation and calibration complete | 0.85 |
| Marks written to database | 0.95 |
| Job complete, status updated | 1.00 |

For batch submissions, progress at the assessment level is derived from the proportion of individual submissions that have reached `MARKED` status. This is calculated on read rather than stored, to avoid a write-heavy fan-out on every individual completion.

---

## 5. Assessment-level status

Assessments have their own `marking_status` field that aggregates the state of all their submissions:

| Status | Meaning |
|--------|---------|
| `NOT_STARTED` | No submissions have been queued for marking |
| `IN_PROGRESS` | At least one submission is in `QUEUED` or `PROCESSING` |
| `COMPLETE` | All submissions are `MARKED` |
| `PARTIAL_COMPLETE` | Some submissions are `MARKED`, others are `FAILED` or `UNPROCESSED` |
| `FAILED` | All submitted submissions have `FAILED` status |

Assessment marking status is written by the `batchMarkAssessment` parent job as children complete. It is also recalculated when an individual submission status changes (e.g. teacher retries a failed submission).

---

## 6. Real-time updates

The teacher's submissions list and submission detail view update in real time as marking progresses. This is implemented using Supabase Realtime subscriptions on the `submissions` table, filtered by `assessment_id`.

The UI subscribes to changes on:
- `submissions.status`
- `submissions.progress`
- `submissions.has_flagged_marks`

When any of these change, the relevant submission row updates in the UI without a full page refresh. No polling.

The subscription is scoped to the teacher's workspace via RLS — teachers only receive updates for submissions in their workspace.

---

## 7. Teacher-facing status display

### 7.1 Submissions list view

Each submission row in the assessment's submissions list shows:

- **Status badge**: colour-coded (`PROCESSING` = blue with spinner, `MARKED` = green, `FAILED` = red, `UNPROCESSED` = grey)
- **Progress bar** (during `PROCESSING`): fills 0–100% based on `submissions.progress`
- **Flagged indicator**: warning icon if `has_flagged_marks = true`
- **Mark and percentage**: shown once `status = MARKED`

### 7.2 Submission detail view

- Full progress timeline (step-by-step, as above) visible during `PROCESSING`
- Clear failure message and "Retry marking" CTA when `status = FAILED`
- Timestamp of when marking completed

### 7.3 Assessment overview

- "X of Y submissions marked" progress indicator
- Breakdown: how many are marked, processing, unprocessed, failed
- "Mark all" button disabled while any submissions are `PROCESSING`
- "Retry all failed" button appears when any submissions are `FAILED`

---

## 8. Data model

Additions to the `submissions` table:

| Column | Type | Notes |
|--------|------|-------|
| status | enum | See status model above |
| progress | float | 0.0–1.0; only meaningful during PROCESSING |
| has_flagged_marks | boolean | True if any marks have requires_review = true |
| marking_completed_at | timestamptz | nullable — when status last became MARKED |
| marking_failed_at | timestamptz | nullable — when status last became FAILED |

Additions to the `assessments` table:

| Column | Type | Notes |
|--------|------|-------|
| marking_status | enum | Assessment-level aggregate status |
| marking_started_at | timestamptz | nullable — when first submission began processing |
| marking_completed_at | timestamptz | nullable — when all submissions reached terminal state |

---

## 9. Acceptance criteria

1. Submission status transitions through the defined states in order; invalid transitions are rejected.
2. `submissions.progress` is updated at each pipeline checkpoint during `PROCESSING`.
3. The teacher's submissions list updates in real time via Supabase Realtime — no polling.
4. Assessment-level `marking_status` reflects the aggregate state of all submissions and updates as individual submissions complete.
5. Failed submissions display a clear failure message and a "Retry marking" CTA.
6. Submissions with flagged marks are visually distinguished in the submissions list.

---

## 10. Dependencies

**Depends on:**
- Brief 01: Submission Intake (status transitions driven by job lifecycle)
- Brief 05: Retry, Rerun and Reprocess Logic (FAILED → QUEUED transitions)
- Supabase Realtime (for live UI updates)

**Feeds into:**
- Stage 6: Marking Review (teacher navigates to review once status = MARKED)
- Brief 07: Failure Handling (support uses status fields for triage)

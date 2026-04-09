# Response Parsing and Storage

## 1. Metadata

| Item | Value |
|------|-------|
| Feature name | Response Parsing and Storage |
| Parent stage | Stage 5: Processing and Marking Pipeline |
| Sub-stage | LLM Output Validation and Persistence |
| Status | Draft |
| Priority | Critical |
| Owner | Marking.ai Product |

---

## 2. Purpose and context

After the marking engine receives a response from the LLM, that response must be validated, any calibration adjustments applied, and the resulting mark records written to Supabase. This brief covers everything that happens between the raw LLM JSON response and a fully persisted, teacher-reviewable marking result.

This stage is deliberately separate from the marking engine (Brief 03). The engine's responsibility ends when it returns a structured response. Parsing, validation, and storage are a distinct concern — and one that must be robust to LLM output quality issues without coupling that logic to the model invocation code.

---

## 3. What the LLM returns

Each strategy group produces a response conforming to the response schema defined on the strategy (see Brief 03, section 7.5). The canonical per-question structure is:

```json
{
  "per_question": [
    {
      "question_number": "1",
      "student_answer": "Photosynthesis is the process by which plants use light energy...",
      "mark": 3,
      "mark_breakdown": "1 mark: identifies light energy. 1 mark: mentions chlorophyll. 1 mark: refers to glucose production.",
      "student_feedback": "Good answer — you correctly identified all three key components.",
      "page_nos": [2, 3],
      "answer_is_diagram": false
    }
  ]
}
```

When multiple strategy groups run in parallel (e.g. one for objective questions, one for subjective), their responses are merged by `question_number` before validation.

---

## 4. Validation

The parser validates each question result against the following rules before writing anything to the database. If any question fails validation, that question is flagged for review rather than silently accepted.

| Validation | Rule | Failure action |
|------------|------|---------------|
| Schema conformance | All required fields present and correct types | Flag question with `SCHEMA_ERROR` |
| Mark within range | `mark >= 0` and `mark <= question.max_marks` (post-calibration) | Flag with `MARK_OUT_OF_RANGE`; cap at max |
| Student answer non-empty | `student_answer` is not blank | Flag with `EMPTY_ANSWER` |
| Question coverage | Every question in the assessment has a result | Flag missing questions with `QUESTION_NOT_MARKED` |
| No duplicate question numbers | Each `question_number` appears exactly once | Flag duplicates with `DUPLICATE_QUESTION` |

Validation failures do not abort the job. All valid question results are written. Flagged questions are written with their `flag` field populated and a `requires_review: true` marker. The teacher is notified to review flagged questions in the marking review interface.

A wholesale response failure (unparseable JSON, empty response, wrong schema entirely) is treated as a job-level failure and triggers the retry logic in Brief 05.

---

## 5. Calibration application

Calibration adjustments (defined on the strategy — see Brief 03, section 8) are applied at this stage, after schema validation and before writing to the database. The calibration step:

1. Reads the `calibration` field from the active strategy for each question group
2. Identifies which questions match the calibration condition (e.g. `question_subtype: "essay"`)
3. Applies the adjustment to the `mark` field
4. Enforces `cap_at_max: true` where specified — the adjusted mark cannot exceed `question.max_marks`
5. Records the pre-calibration mark alongside the final mark for traceability

Calibration is logged per question so the evals platform and support tooling can see exactly what was adjusted and by how much.

---

## 6. Merging parallel results

When multiple strategy groups run in parallel, their results arrive as separate arrays keyed by `question_number`. Before validation, these are merged into a single flat array ordered by question number.

If two groups return a result for the same question number (which should not happen if routing rules are correct but must be handled defensively), the conflict is flagged with `ROUTING_CONFLICT` and the result from the higher-priority strategy group is used.

---

## 7. Writing to the database

All mark records for a submission are written in a single database transaction. Either all succeed or none are written — there are no partial results for a submission.

**`submission_marks` table** — one row per question per submission:

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | PK |
| submission_id | UUID | FK → submissions |
| marking_job_id | UUID | FK → marking_jobs |
| question_number | text | As returned by LLM |
| question_id | UUID | nullable FK → questions (resolved by question_number lookup) |
| student_answer | text | Verbatim from LLM response |
| mark_awarded | integer | Post-calibration |
| mark_awarded_pre_calibration | integer | Raw LLM mark before adjustment |
| mark_total | integer | Max marks for this question |
| mark_breakdown | text | LLM's per-criterion breakdown |
| student_feedback | text | LLM-generated feedback |
| page_nos | integer[] | Page references from LLM |
| answer_is_diagram | boolean | |
| strategy_id | UUID | FK → marking_strategies — which strategy produced this result |
| calibration_applied | JSONB | nullable — what calibration was applied |
| flags | text[] | Validation flags, if any |
| requires_review | boolean | True if any flags present |
| thinking_summary | text | nullable — Gemini thought process |
| created_at | timestamptz | |
| teacher_reviewed_at | timestamptz | nullable |
| teacher_mark_override | integer | nullable — if teacher changed the mark |
| teacher_override_reason | text | nullable |

**`submission_marking_summary` table** — one row per submission, written after all question records:

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | PK |
| submission_id | UUID | FK → submissions |
| marking_job_id | UUID | FK → marking_jobs |
| total_mark_awarded | integer | Sum of mark_awarded across all questions |
| total_mark_available | integer | Sum of mark_total across all questions |
| percentage | float | (awarded / available) × 100 |
| questions_flagged | integer | Count of questions with requires_review = true |
| created_at | timestamptz | |
| marking_completed_at | timestamptz | |

---

## 8. Post-write actions

After successful write, the job:

1. Updates `submissions.status` → `MARKED`
2. Updates `submissions.progress` → `1.0`
3. Updates `marking_jobs.status` → `COMPLETE`
4. If any questions have `requires_review: true`, updates `submissions.has_flagged_marks` → `true` so the teacher's dashboard can surface these without querying the marks table
5. Triggers any downstream jobs (e.g. notification dispatch, export pre-generation)

---

## 9. Teacher override

Mark records are not immutable after storage. Teachers can review and override individual marks through the marking review interface. An override writes to `teacher_mark_override` and `teacher_override_reason` on the `submission_marks` row, and updates the `submission_marking_summary` totals accordingly.

Overrides are never applied by the pipeline — only by teacher action in the UI. The original AI mark is always preserved in `mark_awarded` even after an override.

---

## 10. Acceptance criteria

1. Every question in the assessment has a mark record after the job completes, or is flagged with a specific error if missing.
2. Marks that fail validation (out of range, schema error, etc.) are written with flags and `requires_review: true` — the job does not abort.
3. A response that cannot be parsed at all (invalid JSON, empty response) triggers a job-level retry, not a per-question flag.
4. All mark records for a submission are written in a single transaction — no partial results.
5. The pre-calibration mark is stored alongside the final mark for every question where calibration was applied.
6. `strategy_id` is stored on every mark record so historical marks are traceable to the exact strategy version that produced them.
7. Teacher mark overrides do not modify `mark_awarded` — they write to `teacher_mark_override` only.

---

## 11. Dependencies

**Depends on:**
- Brief 03: Marking Engine (provides raw LLM response)
- Assessment question data (for validation — max marks per question, question count)

**Feeds into:**
- Stage 6: Marking Review and Feedback Refinement (teacher sees results)
- Brief 05: Retry, Rerun and Reprocess Logic (on parsing failure)
- Brief 06: Status Model and Progress Reporting (status updates)

# Re-mark and Regeneration Actions

## 1. Feature Metadata

| Item | Value |
|------|-------|
| Feature name | Re-mark and Regeneration Actions |
| Parent stage | Stage 6: Review and Mark Details Workspace |
| Sub-stage | Marking Corrections and Updates |
| Status | Draft |
| Priority | Medium |
| Owner | Marking.ai Product |

---

## 2. Overview

### What is this feature?

Re-marking is the ability for teachers to trigger the marking engine to re-process a submission (or individual questions) with the current rubric and extraction. This feature solves the problem of outdated marks when the rubric changes, the extraction is improved, or the teacher wants a fresh assessment.

Teachers can:
- Click "Re-mark submission" to trigger re-marking of all questions in the submission
- Click "Re-mark question" to trigger re-marking of a single question
- See previous marks alongside new marks (visual diff/comparison)
- Accept or reject the new marks
- Understand why marks changed (before/after comparison)
- Resume the marking workflow after re-marking completes

Re-marking is an async process — it shows progress and may take seconds or minutes depending on submission complexity and system load.

### Why are we building it?

Teachers need the ability to refresh marks when:
- The rubric is updated after initial marking
- Extraction quality is improved (student submission images are de-skewed or clarified)
- The teacher wants a fresh AI assessment (marking engine is updated or improved)
- The initial mark seems wrong and the teacher wants to try again

Without re-marking capability, marks become stale and teachers cannot benefit from improvements to the system.

### Primary user

Classroom teacher who notices that marks may be outdated and wants to refresh them with an improved rubric or extraction.

### Secondary users

- School administrator who updates a rubric and wants to re-mark all submissions at once (bulk re-marking — not V1)

---

## 3. Problem to Solve

### User problem

Teachers update a rubric after initial marking, but the marks remain based on the old rubric. Or, extraction quality is improved but marks don't reflect the better extraction. Teachers want to refresh marks but have no way to do so without manually re-doing all the work.

### User outcome

Teachers can click "Re-mark" and the marking engine re-processes the submission with the current rubric and extraction. They see how marks changed, compare old and new, and accept or reject the new marks. This allows marks to stay current with rubric and system improvements.

### Business / product outcome

- Marks stay current (teachers can refresh when rubric or extraction improves)
- Reduces manual re-marking work (AI does the re-assessment)
- Improves marking accuracy (benefits from improved rubric and extraction)
- Demonstrates system value (shows that improvements translate to better marks)
- Reduces teacher frustration with stale marks

---

## 4. Product Context

### Where this sits in the workflow

Re-marking is triggered from the mark details page while reviewing a submission. Teachers:
1. Notice a mark seems wrong or outdated (e.g. rubric was changed)
2. Click "Re-mark" button
3. System initiates an async marking job
4. Teacher sees progress indicator
5. When job completes, new marks are shown with comparison to old marks
6. Teacher reviews and accepts new marks (or keeps old marks if they prefer)

Re-marking is not part of the primary marking flow — it's an occasional action when marks need to be refreshed.

### Dependencies

- **Stage 5 (Marking Pipeline)**: Must support async marking job initiation for re-marking (same endpoint as initial marking, but triggered by teacher action).
- **Mark Details Page**: Re-mark button and progress indication integrated here.
- **Mark Editing**: After re-marking completes, marks can be edited like normal (if teacher disagrees with new mark).
- **Approval Workflow**: Re-marking may revert approval status (marks changed, need re-review).

### Related product areas

- **Rubric updates** (Stage 4): When rubric is updated, teachers may want to re-mark affected submissions.
- **Extraction quality improvements** (Stage 3): When extraction is improved, re-marking benefits.
- **Bulk re-marking** (future): Allow teacher to re-mark all submissions for an assessment at once (not V1).

---

## 5. Scope

### In scope for V1

- **Single submission re-marking**: Click "Re-mark submission" to trigger re-marking of all questions
- **Single question re-marking**: Click "Re-mark question" to trigger re-marking of one question only
- **Progress indication**: Show spinner/progress indicator while re-marking is in flight (may take seconds to minutes)
- **Before/after comparison**: Show previous marks and new marks side-by-side so teacher can see what changed
- **Visual diff indicators**: Highlight questions where marks changed (green for improvement, orange for decrease, grey for no change — optional colour coding)
- **Accept new marks**: Teacher can accept the new marks (replace old with new)
- **Reject new marks**: Teacher can keep old marks and discard new assessment
- **Re-mark reason/context**: Optional text field where teacher can note why they're re-marking (for audit)
- **Status reset**: After re-marking, submission status reverts from approved to marked (requires re-review before sharing)
- **Error handling**: If re-mark fails, show error and offer retry

### Out of scope for V1

- **Bulk re-marking**: Re-marking all submissions for an assessment at once (can be added as a batch feature later)
- **Scheduled re-marking**: Auto-re-mark submissions on a schedule (not needed)
- **Conditional re-marking**: Auto-re-mark only submissions matching certain criteria (not V1)
- **Explanation of what changed**: "AI marked question 1 differently because the rubric changed in section B" (would be nice but requires complex logic)
- **Partial acceptance**: Accept new marks for some questions and keep old for others (each question is atomic: old or new, not mixed in V1)
- **Mark history**: Show all previous marks ever assigned to this submission (complex, not V1)

### V1 product decisions

1. **Atomic question re-marking**: Each question's re-mark is atomic (all old or all new). Cannot accept new mark on question 1 and keep old mark on question 2 in a single re-mark (they are separate jobs).

2. **Re-mark reverts approval**: When marks change due to re-marking, submission reverts from approved to marked, signalling that marks need re-review and re-approval before sharing.

3. **New marks replace old immediately**: After teacher accepts new marks, the old marks are stored in audit log but not displayed by default. Only the latest mark is shown (unless viewing edit history).

4. **No automatic re-marking**: All re-marking is teacher-initiated. No automatic re-marking when rubric changes or system improves (future feature).

---

## 6. User Stories

**US-001**: As a teacher, I want to re-mark a submission so that I can update marks if the rubric has changed.

**US-002**: As a teacher, I want to re-mark just one question so that I don't have to re-mark the entire submission.

**US-003**: As a teacher, I want to see the previous marks and new marks side-by-side so that I can understand what changed.

**US-004**: As a teacher, I want to see which marks improved or decreased so that I can quickly assess the re-marking.

**US-005**: As a teacher, I want to accept the new marks so that they replace the old marks in my records.

**US-006**: As a teacher, I want to reject the new marks so that I can keep the original marks if I prefer them.

**US-007**: As a teacher, I want to see progress while re-marking is happening so that I know the system is working and how long to wait.

**US-008**: As a teacher, I want to note why I'm re-marking so that there's a record of the reason (for my own reference and support).

**US-009**: As a teacher, I want the system to prevent accidentally overwriting approved marks so that I have to explicitly choose to re-mark.

**US-010**: As a teacher, I want clear error messaging if re-marking fails so that I can retry or contact support.

---

## 7. Functional Requirements

### Core behaviour

1. **Re-mark submission button**:
   - Button: "Re-mark submission" (or "Refresh marks")
   - Visible on the mark details page (e.g. in the submission action buttons)
   - Clicking opens a dialog or inline section for re-marking confirmation

2. **Re-mark question button**:
   - Button: "Re-mark question" (or "Refresh question")
   - Visible on each question section (e.g. on hover or in a question menu)
   - Clicking triggers re-marking for that question only

3. **Re-mark confirmation dialog**:
   - Title: "Re-mark submission?" (or "Refresh marks?")
   - Message: "This will reprocess the submission with the current rubric. Previous marks will be shown for comparison."
   - Optional: Dropdown or text field to select/enter reason ("Rubric updated", "Extraction improved", "Manual refresh", "Other: [text]")
   - Optional: Checkbox: "Notify me when complete" (if re-marking is expected to take time)
   - Buttons: "Yes, re-mark" / "Cancel"

4. **Re-mark progress indication**:
   - After confirmation, show spinner and message: "Re-marking in progress..."
   - If expected to take >10 seconds, show a progress estimate: "This may take a minute or two"
   - Allow teacher to navigate away or close the dialog if desired (re-marking continues in background)
   - Show completion notification when done (or teacher can navigate back to the page and see results)

5. **Before/after mark display**:
   - After re-marking completes, show previous marks and new marks in a comparison format
   - Format options:
     - Side-by-side: "Old: 6/10" → "New: 8/10" with arrow or diff highlight
     - Stacked: Old mark in grey, new mark in colour, with visual indicator of change
     - Table: Row for each question with Old, New, Change columns
   - Visual highlights:
     - Green highlight or arrow-up: Mark improved (new > old)
     - Orange/yellow highlight or arrow-down: Mark decreased (new < old)
     - Grey: Mark unchanged (new = old)

6. **Accept new marks**:
   - Button: "Accept new marks" (or "Update to new marks")
   - Clicking replaces old marks with new marks
   - Confirmation: "Update marks to new values?"
   - On confirmation, marks are updated, status reverts to marked, and UI shows success message
   - Success message: "Marks updated. Please review and re-approve before sharing."

7. **Reject new marks**:
   - Button: "Keep previous marks" (or "Discard new marks")
   - Clicking closes the comparison view and reverts to displaying original marks
   - Confirmation optional: "Keep the previous marks? New assessment will be discarded."

8. **Edit marks after re-marking**:
   - If teacher wants to blend old and new marks (e.g. keep old on question 1, new on question 2), they must use the normal editing workflow
   - After re-marking completes, teacher can edit individual marks like normal
   - No special "merge" functionality in V1

9. **Status update after re-marking**:
   - If submission was approved, re-marking reverts it to marked
   - (Optionally to reviewed, if the re-mark and original mark are identical)
   - Submission must be re-reviewed and re-approved before sharing

10. **Error handling**:
    - If re-marking fails, show error message: "Re-marking failed. Try again?"
    - Provide retry button or link
    - Log the error for support

11. **Reason/context logging**:
    - If teacher provides a reason for re-marking (e.g. "Rubric updated"), log it in the audit trail
    - Teacher can optionally view their past re-marking reasons (nice-to-have, not required in V1)

12. **Bulk re-marking** (out of scope for V1, but architecture should support it):
    - Note: Cannot implement in V1, but the backend job system should support re-marking multiple submissions in a batch (for future feature)

### Rules and constraints

1. **Re-mark approved submissions**: Warn if re-marking an approved submission ("This submission is approved. Re-marking and accepting new marks will require re-approval.").

2. **Re-mark processing submissions**: Do not allow re-marking while the submission is still being initially marked. Wait for initial marking to complete first.

3. **Atomic question re-marks**: When re-marking a single question, do not affect other questions. Their marks remain unchanged.

4. **Preserve edit history**: If a teacher manually edited a mark previously, and then re-marks and accepts, the manual edit is replaced by the new AI mark. The audit log preserves the previous manual edit.

5. **No cascading re-marks**: If question 1 is re-marked and mark changes, do not automatically re-mark related questions. Each question is independent.

---

## 8. Data and System Implications

### Core entities involved

- **MarkingJob**: Create a new marking job (re-mark job) for the submission or individual question
- **MarkingResult**: Previous marks are preserved (or stored in an audit log). New marks replace them.
- **MarkAuditLog**: Log all mark changes (due to re-marking, manual edits, etc.) with before/after values
- **SubmissionReview**: Status reverts to marked after re-marking

### Data inputs

- Submission ID, Question ID (for question-level re-mark)
- Reason for re-marking (optional)
- Current rubric and extraction (system automatically uses latest)

### Data outputs

- New marking job created and initiated
- New marks generated
- Old marks preserved in audit log
- Submission status updated
- Reason logged (if provided)

### Schema / backend implications

Queries/mutations must support:
- **Create re-marking job**: Submit a job to re-mark a submission or question with current rubric/extraction
- **Query re-mark job status**: Poll or subscribe to job progress
- **Update marks from re-mark job**: Replace old marks with new (atomically)
- **Mark audit trail**: Query previous mark values and re-marking history
- **Reason storage**: Store optional re-mark reason in a related table or job metadata

### Permissions / access rules

- Only the teacher who owns the assessment can re-mark submissions.
- Administrators cannot re-mark (unless they own the assessment — not V1).

### Privacy / security considerations

- Reasons for re-marking are internal (not visible to students).
- Mark audit trail is sensitive — only visible to teacher and admin/support staff.

---

## 9. Edge Cases and Failure Modes

1. **Re-mark submission that's already being marked**: If initial marking is still in progress, prevent re-marking. Show message: "Initial marking is in progress. Wait for it to complete before re-marking."

2. **Re-mark fails due to extraction error**: Show error: "Re-marking failed because of extraction error. The original extraction may be invalid. Please check the submission."

3. **New marks are identical to old marks**: Show comparison as normal. Teacher can still click "Accept" (no harm, just replaces with same value). Or optionally show "No changes" and skip the accept/reject dialog.

4. **Teacher re-marks, starts editing other questions, then re-mark completes**: Async re-marking completes while teacher is editing a different question. Show notification but do not interrupt editing. Teacher can accept/reject the re-mark results when ready.

5. **Re-mark completes but page was closed**: Re-mark job completes in the background, but teacher has closed the page. When teacher returns to the submission, show notification or indicator that re-marking results are available for review.

6. **Teacher re-marks multiple times in succession**: Teacher clicks re-mark, waits for results, re-marks again (e.g. because rubric was updated again). System should handle multiple re-mark jobs correctly (no data corruption, latest results are shown).

7. **Re-mark of an approved submission changes marks significantly**: New marks are very different from old (e.g. 5/10 → 10/10). Show a prominent warning: "Marks changed significantly. Carefully review before re-approving."

8. **Question re-mark fails but other questions succeed**: If re-marking multiple questions in parallel and one fails, show partial results (some questions succeeded, one failed). Offer to retry just the failed question.

---

## 10. Screen Impact

### New screens required

None. Re-marking is integrated into the mark details page.

### Existing screens impacted

- **Mark Details Page**: Add "Re-mark submission" and "Re-mark question" buttons. Add before/after comparison view. Add accept/reject options.

### New UI states introduced

- **Re-marking in progress**: Spinner and progress message.
- **Before/after comparison**: Two sets of marks displayed (old and new).
- **Accept/reject options**: Buttons to accept or reject new marks.
- **Status changed**: Status indicator updates (approved → marked).

### Screen briefs to create or update

- **Screen brief: 02-mark-details-page** (update with re-marking UI)
  - Re-mark button placement and design
  - Re-mark confirmation dialog layout
  - Before/after comparison view design
  - Accept/reject button design
  - Progress indicator design

---

## 11. Component Implementation Notes

### Reuse guidance

- **Confirmation dialog**: Reuse the existing `ConfirmationDialog` or `Modal` component.
- **Button component**: Reuse `Button` for re-mark and accept/reject buttons.
- **Progress indicator**: Reuse `Spinner` or `ProgressBar` for re-marking progress.
- **Mark display**: Reuse existing mark rendering components with modification for comparison view.

### Likely reusable patterns

- **ComparisonView**: Create a component to display before/after values side-by-side (can be reused for other comparisons).
- **useRemarkingJob**: Create a custom hook that handles re-marking job initiation, polling/subscription, and state management.
- **useDiffHighlight**: Create a hook or utility to calculate and apply visual highlighting for mark differences (improvement, decrease, no change).
- **RemarkingConfirmation**: Create a component that wraps the re-marking confirmation dialog and reason input.

### Implementation strategy

1. Create re-mark confirmation dialog component.
2. Add re-mark button to mark details page.
3. Integrate re-marking job initiation (call backend API).
4. Implement progress indication (spinner, message, optional estimate).
5. Create before/after comparison view component.
6. Add accept/reject options and logic.
7. Handle mark update and status revert.
8. Add error handling and retry logic.
9. Test with various scenarios (single question, full submission, failures, rapid re-marks).

---

## 12. Observability and Supportability

### Logging / monitoring needs

- **Re-mark initiation**: Log when a teacher initiates a re-mark (submission ID, question ID, reason if provided).
- **Re-mark job completion**: Log successful re-mark completion (marks changed, status update).
- **Re-mark failures**: Log re-mark job failures (extraction error, marking engine error, etc.).
- **Re-mark duration**: Log how long re-marking takes (identify slow jobs or system issues).
- **Accept/reject decisions**: Log whether teacher accepted or rejected re-mark results.
- **Mark changes due to re-marking**: Log what marks changed (old → new values).

### Support / admin considerations

- Support staff should be able to view re-marking history for a submission (when it was re-marked, why, by whom, what changed).
- Teachers may report "re-marking is slow" — log job duration to identify system bottlenecks.
- Administrators may want to see which teachers are using re-marking (adoption metric).

### Audit trail requirements

- **Re-mark audit log**: Record every re-mark action (initiation, completion, result, accept/reject).
- Entries include: submission/question ID, user ID, timestamp, reason, old marks, new marks, accept/reject decision.
- Must be immutable and queryable by submission.

---

## 13. Acceptance Criteria

1. **Re-mark button works**: Clicking "Re-mark submission" opens confirmation dialog. Confirming initiates async re-marking job.

2. **Re-mark progress is shown**: While re-marking is in flight, progress indicator is displayed. Teacher can see the job is running.

3. **Before/after comparison is displayed**: When re-marking completes, old and new marks are shown side-by-side or in a clear comparison format.

4. **Mark changes are highlighted**: Questions where marks changed are visually highlighted (green for improvement, orange for decrease).

5. **Accept new marks works**: Clicking "Accept new marks" replaces old marks with new, updates submission status to marked, and shows success message.

6. **Reject new marks works**: Clicking "Keep previous marks" discards new marks and reverts to showing original marks.

7. **Status is reverted**: After accepting new marks, submission status changes from approved to marked.

8. **Question-level re-mark works**: Clicking "Re-mark question" re-marks only that question, not affecting others.

9. **Errors are handled**: If re-marking fails, error message is shown with retry option.

10. **Audit log is recorded**: Re-mark actions and mark changes are logged (verifiable via database or admin panel).

---

## 14. QA Scenarios

### Happy path

1. Teacher opens mark details page.
2. Rubric was updated after this submission was marked.
3. Teacher clicks "Re-mark submission" button.
4. Confirmation dialog: "Re-mark submission?" with optional reason dropdown.
5. Teacher selects "Rubric updated" and clicks "Yes, re-mark".
6. Spinner shows "Re-marking in progress..."
7. After a few seconds, results appear showing before/after marks.
8. Question 1 mark changed from 6/10 to 8/10 (highlighted in green).
9. Question 3 mark changed from 9/10 to 8/10 (highlighted in orange).
10. Other marks unchanged.
11. Teacher reviews and clicks "Accept new marks".
12. Confirmation: "Update marks to new values?"
13. Teacher confirms.
14. Marks are updated. Status changes to "Marked" (reverted from "Approved").
15. Success message: "Marks updated. Please review and re-approve before sharing."

### Edge cases

1. **Re-mark with no mark changes**: Initiate re-mark. New marks are identical to old. Show comparison as normal (no changes), but allow teacher to click "Accept" (no harm). Or show "No changes detected" and skip dialog.

2. **Re-mark single question**: Click "Re-mark question" on question 5 only. Progress shown. Comparison displayed for question 5 only. Accept/reject only affects question 5. Other questions remain unchanged.

3. **Re-mark an approved submission**: Click re-mark on an approved submission. Dialog warns: "This submission is approved. Re-marking and accepting new marks will require re-approval." Teacher confirms. After accepting, status reverts to marked.

4. **Re-mark fails**: Initiate re-mark. After a delay, error message: "Re-marking failed. Try again?" Teacher clicks retry. Re-mark job is resubmitted and succeeds.

### Permission / security checks

1. **Cannot re-mark another teacher's submission**: Log in as teacher A. Attempt to re-mark teacher B's submission. Confirm access is denied.

---

## 15. Open Questions

1. **Reason/context mandatory?**: Should providing a reason be mandatory, or optional? Recommend: optional (nice to have, but not required for MVP).

2. **Explanation of changes**: Should the system explain why marks changed (e.g. "AI marked differently because rubric was updated")? Recommend: not in V1. Complex logic to determine what caused the change. Add in later iteration if needed.

3. **Mixed old/new marks**: Can teacher accept new marks for some questions and keep old marks for others? Recommend: no in V1. Each question is atomic (all old or all new). Teacher can manually edit individual questions after re-mark if they want to blend.

4. **Bulk re-marking**: Should teachers be able to re-mark all submissions for an assessment at once? Recommend: not in V1. Can be added as a batch operation later.

5. **Auto re-marking on rubric change**: Should the system auto-re-mark all submissions when the rubric is updated? Recommend: not in V1. Teachers can manually re-mark submissions as needed. Auto-re-marking can be added as a workspace feature later.

---

## 16. Final Implementation Brief

**Re-marking is the feature that keeps marks fresh and relevant.** When teachers update a rubric or extraction improves, re-marking allows marks to benefit from those improvements without manual re-work.

**Key implementation priorities:**

1. **Clear before/after comparison**: Teachers must easily see what changed and decide whether to accept. Visual highlighting (green for improvement, orange for decrease) helps.

2. **Progress visibility**: Re-marking is async and may take seconds to minutes. Show clear progress indication so teachers know the system is working.

3. **Risk mitigation**: Warn when re-marking approved submissions (marks are changing, re-approval will be needed). Allow reject if teacher disagrees with new marks.

4. **Audit trail**: Every re-mark action and mark change must be logged. This is critical for understanding marking history and supporting appeals.

5. **Non-blocking**: Allow re-marking to happen asynchronously. Teacher can navigate away or start on another submission while re-marking is in progress. Notify when complete.

**Do not over-engineer.** A re-mark button, confirmation dialog, before/after comparison, and accept/reject options are sufficient for V1. Bulk re-marking, auto re-marking, and explanations can be added later.

**Re-marking bridges the gap between static marks and a system that improves over time. Build it carefully and make the results clear.**

# Mark Editing

## 1. Feature Metadata

| Item | Value |
|------|-------|
| Feature name | Mark Editing |
| Parent stage | Stage 6: Review and Mark Details Workspace |
| Sub-stage | Inline Mark and Feedback Editing |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

---

## 2. Overview

### What is this feature?

Mark Editing is the ability for teachers to directly adjust mark values, edit or replace AI-generated rationale, add or edit teacher feedback, and manage question/submission status from within the mark details page. This feature supports the core workflow: "I read the mark and the explanation, and sometimes I need to change it."

Teachers can:
- Click on a mark value (e.g. "7/10") to edit it inline
- Adjust the numeric value (0 to max mark for that question)
- Confirm the edit with Enter or blur
- See the change saved with visual confirmation
- Optionally undo recent edits
- Edit teacher feedback (distinct from AI rationale)
- Override confidence flags
- Mark questions as reviewed or flagged for follow-up

All edits are saved reliably with audit trails. The editing experience must be fast and non-disruptive — inline block editing, not modals or page reloads.

### Why are we building it?

Teachers cannot trust marks they cannot edit. If a mark is incorrect but locked, teachers are frustrated and lose confidence in the system. Mark editing is not optional — it is fundamental to teacher trust.

Editing must be fast and low-friction because it happens frequently during marking. Clicking a mark value, changing the number, and pressing Enter should take 3-5 seconds. If it takes longer, teachers will feel blocked.

### Primary user

Classroom teacher correcting marks on the mark details page during marking workflow.

### Secondary users

- Teaching assistant checking teacher's marks (if co-marking — not V1)
- Student viewing teacher feedback (read-only, not editing — separate feature)

---

## 3. Problem to Solve

### User problem

Teachers find errors in AI marks and need to correct them quickly. Without mark editing:
- teachers must manually record changes somewhere (error-prone, not persistent)
- marks remain incorrect in the system (confusing, unreliable)
- teachers lose confidence that marks are editable
- workflow is broken (teacher sees a problem but cannot fix it in-place)

Teachers also need to add their own guidance or clarification to marks. AI-generated rationale is useful evidence, but teachers need to provide actionable feedback to students.

### User outcome

Teachers can correct marks in seconds (click, type, Enter) without leaving the page. Corrections are immediately saved and reflected in the submission record. Teachers feel empowered to use AI as a starting point but maintain ultimate control over accuracy.

### Business / product outcome

- Increases teacher trust in AI marks (marks are auditable and correctable)
- Improves marking accuracy (errors can be fixed immediately)
- Enables teachers to add value (their feedback + AI rationale = better student guidance)
- Reduces support burden (fewer "my marks are wrong" complaints)
- Provides audit trail (all edits logged for compliance and insights)

---

## 4. Product Context

### Where this sits in the workflow

Mark editing occurs on the mark details page while a teacher is reviewing a submission. The teacher:
1. Opens the mark details page for a student
2. Reads the mark, rationale, and original answer
3. Decides if the mark is correct
4. If not, clicks the mark value to edit it
5. Enters the corrected value and saves

Mark editing is tightly integrated with the mark details page (feature 02). It is not a separate page or modal.

### Dependencies

- **Stage 1 (Data Model & Realtime)**: Requires a durable, auditable marking_result record with fields for mark, teacher_feedback, edited_at, edited_by.
- **Stage 5 (Marking Pipeline)**: Marks must be initially available from the marking job. Teacher edits do not overwrite the original AI mark — they supplement it (original and edited values may both be logged).
- **Mark Details Page**: Editing happens inline on this page. Cannot edit without accessing the page first.
- **Approval Workflow**: Editing may affect approval status (e.g. editing a mark reverts submission from approved back to reviewed).

### Related product areas

- **Audit and revision history** (Stage 8 or later): Edit history must be captured and queryable. Supports compliance, support, and insights.
- **Student-facing marks/feedback** (future): When marks are shared with students, both AI rationale and teacher feedback are visible (but original AI rationale is typically hidden from students — only teacher's final assessment is shown).
- **Re-marking**: If teacher initiates a re-mark after making edits, the system must decide: preserve teacher edits, or overwrite with new AI marks? (Recommend: warn teacher that re-mark may overwrite edits.)

---

## 5. Scope

### In scope for V1

- **Inline mark editing**: Click mark value, type new value, Enter/blur to save
- **Mark input validation**: Prevent invalid values (negative, above max mark)
- **Save confirmation**: Show visual confirmation (toast, inline checkmark, "saved" indicator) when mark is successfully saved
- **Error handling**: Show error message if save fails, revert to previous value, offer retry
- **Teacher feedback editing**: Textarea to add or edit teacher-written feedback/comments
- **Feedback auto-save**: Save feedback on blur or on explicit save button click
- **Edit attribution**: Log who made the edit and when (for audit trail)
- **Question status toggling**: Allow teacher to mark questions as reviewed, flagged, needs review (click status indicator to change)
- **Visual distinction**: Show which content is AI-generated (rationale) vs. teacher-edited (feedback), using typography, colour, or icons
- **Unsaved changes warning** (optional): Warn if teacher tries to leave the page with unsaved changes

### Out of scope for V1

- **Edit history display**: Do not show a list of previous values or who changed what (can be added in later version for transparency).
- **Undo button**: Do not implement a UI undo button in V1. Edits are immediately saved. (Can be added later if needed.)
- **Rationale editing**: Teachers cannot edit the AI-generated rationale directly. They add their own feedback instead, keeping the distinction clear.
- **Bulk editing**: Editing multiple questions' marks at once from the index (not V1, can be added later).
- **Remark explanations**: When a re-mark happens, do not display "AI changed the mark from 7 to 8 because X" — just show the new mark. (Can be added in later iteration.)
- **Rich-text feedback**: Plain text or basic markdown only in V1. No embeds, images, or complex formatting in teacher feedback.
- **Conditional fields**: Do not hide/show feedback fields based on mark value. All questions have a feedback section.

### V1 product decisions

1. **Inline editing only**: No modals, no separate edit pages. Click to edit inline on the mark details page.

2. **No undo UI**: Edits are immediately saved to the database. No undo button. If teacher makes a mistake, they can re-edit. (This keeps the implementation simple and emphasizes the persistence of edits.)

3. **Feedback separate from rationale**: Teachers cannot edit the AI rationale. They can add their own feedback, which is displayed separately. This preserves the AI's explanation as evidence.

4. **Auto-save feedback**: Feedback auto-saves on blur (no explicit save button required in V1). This keeps the flow fast.

5. **Mark save is explicit**: Mark edits require pressing Enter or clicking a save button (not auto-save). This gives the teacher a moment to review the change before committing. (Alternatively, auto-save with confirmation. Recommend: explicit save for clarity.)

6. **Edit status doesn't require re-review**: In V1, editing a mark does not automatically revert the submission from approved to marked. However, recommend a product decision: editing an approved submission should reset status to reviewed (to ensure explicit re-approval after edits).

---

## 6. User Stories

**US-001**: As a teacher, I want to click on a mark value to edit it so that I can correct incorrect marks quickly.

**US-002**: As a teacher, I want to see the valid range for a mark (0 to max) so that I don't enter an invalid value.

**US-003**: As a teacher, I want to press Enter to save a mark edit so that I can confirm and move on quickly.

**US-004**: As a teacher, I want to see confirmation when a mark is saved so that I know the change was successful.

**US-005**: As a teacher, I want to add my own feedback for a question so that I can explain my reasoning or provide guidance to the student.

**US-006**: As a teacher, I want my feedback to auto-save so that I don't lose it if I accidentally close the page.

**US-007**: As a teacher, I want to see which parts of the marking are from AI and which are my own commentary so that I understand what the student will see.

**US-008**: As a teacher, I want to mark a question as reviewed or flag it for follow-up so that I can track my progress.

**US-009**: As a teacher, I want to see an error message if mark save fails so that I know to try again or contact support.

**US-010**: As a teacher, I want to see who made an edit and when so that there is a clear audit trail.

---

## 7. Functional Requirements

### Core behaviour

1. **Mark editing interaction**:
   - Clicking on the mark value (e.g. "7/10") enters edit mode
   - The numeric portion becomes an editable input field (remove the "/10" temporarily or show in the label)
   - Input field is auto-focused and pre-filled with the current mark value
   - Teacher types the new value
   - Pressing Enter or clicking outside (blur) triggers save

2. **Mark input validation**:
   - Input must be a non-negative integer
   - Input must not exceed the maximum mark for this question
   - If teacher enters invalid value (e.g. "11" for a max of 10), show error message: "Mark must be between 0 and 10."
   - Do not save invalid values

3. **Mark save confirmation**:
   - Show inline checkmark or brief "Saved" message next to the mark (e.g. green checkmark appears for 2 seconds)
   - Or show a toast notification: "Mark updated to 8/10"
   - Confirmation should not block interaction — teacher can continue editing immediately

4. **Mark save error handling**:
   - If save fails (network error, permission error, etc.), show error toast: "Failed to save mark. Try again?"
   - Revert the input field to the previous value
   - Provide a retry button or link in the error message
   - Log the error for debugging

5. **Teacher feedback section**:
   - For each question, display a section labeled "Your Feedback"
   - Textarea or contenteditable div for teacher to write feedback (not limited to inline editing)
   - Initially empty or showing existing feedback
   - Placeholder text: "Click to add teacher feedback"

6. **Feedback auto-save**:
   - When teacher blurs the textarea (clicks out or tabs out), auto-save the feedback
   - Show brief "Saved" indicator next to the feedback section
   - If save fails, show error and provide retry option
   - Do not lose feedback text if save fails

7. **Visual distinction between AI and teacher content**:
   - AI-generated rationale is displayed in a distinct visual style (e.g. grey background, or "AI explanation" label)
   - Teacher feedback is displayed in normal or slightly different style (e.g. "Your feedback" label)
   - Use typography, colour, or icons to make the distinction clear at a glance

8. **Question status toggling**:
   - Question has a status indicator (marked, reviewed, needs_review, flagged)
   - Clicking the status indicator opens a small menu or cycles through valid statuses
   - Valid status transitions: marked → reviewed, reviewed → needs_review, any status → flagged
   - Changing status updates the database and reflects on the index

9. **Unsaved changes warning** (optional, recommend including):
   - If teacher attempts to navigate away from the mark details page with unsaved changes (e.g. edited mark but didn't save), show confirmation dialog: "You have unsaved changes. Leave page?"
   - If teacher clicks "Stay", return to the page. If "Leave", discard changes and navigate.
   - (Note: This assumes explicit mark save, not auto-save. If mark auto-saves, this warning is less critical.)

10. **Edit metadata logging**:
    - When a mark is edited, log: old value, new value, who edited it (user ID), when (timestamp), question ID, submission ID
    - Make this data queryable for audit purposes (not displayed to teacher in V1, but available to support/admin)

11. **Mark editing on approved submission**:
    - In V1, decide: prevent editing or allow with warning?
    - Recommend: allow editing but show a warning: "This submission is approved. Editing marks requires re-approval."
    - After edit, change submission status back to `reviewed` (trigger re-approval workflow)

### Rules and constraints

1. **Mark bounds**: 0 <= mark <= maximum_mark for the question. Validate on input and reject invalid values.

2. **Feedback length**: No hard limit in V1 (or soft limit of 2000 characters with warning). Character counter optional.

3. **Mark edit requires authentication**: Only authenticated teachers can edit marks. Anonymous or guest users cannot.

4. **Mark edit permission**: Teachers can only edit marks for submissions they own (own assessment). Cannot edit other teachers' marks (unless workspace feature allows it).

5. **Rationale is read-only**: Teachers cannot directly edit the AI-generated rationale. They must add their own feedback instead.

6. **Approved marks**: Decide in product: can approved marks be edited? Recommend: yes, but with warning and status reset to reviewed.

7. **Keyboard accessibility**: Mark edit input must be keyboard accessible (Tab to focus, Enter to save). Textarea must be writable via keyboard.

### Status / lifecycle behaviour

1. **Before edit**: Mark is displayed as "X/Y" (e.g. "7/10"). Click to edit.

2. **During edit**: Input field is focused and editable. Old value is selected (or cursor is at end of value).

3. **Save triggered**: Press Enter, click save button, or blur away from the input.

4. **Saving in flight**: Show brief spinner or disable input while saving (optional).

5. **Save successful**: Mark is updated in the database. Display confirmation (checkmark, "Saved" text, or toast). Revert to display mode ("X/Y").

6. **Save failed**: Show error message. Input field remains in edit mode so teacher can retry or cancel (press Escape to cancel).

7. **Feedback saved**: Auto-save on blur. Show "Saved" indicator briefly. Return to display mode.

---

## 8. Data and System Implications

### Core entities involved

- **MarkingResult**: Per-question mark awarded by AI, now supplemented with teacher edits
- **TeacherFeedback**: Teacher-written feedback for each question
- **EditAuditLog**: Immutable log of all mark edits (who, what, when, old value, new value)
- **SubmissionReview**: Submission-level state (affected if marks are edited)

### Data inputs

- Current mark value (from marking result)
- New mark value (from teacher input)
- Feedback text (from textarea)
- Question maximum mark (from assessment definition)

### Data outputs

- Updated mark value (to database)
- Updated feedback text (to database)
- Edit audit log entry (who, what, when)
- Updated submission review status (if applicable)

### Schema / backend implications

Queries/mutations must support:
- **Update mark**: Atomic update of mark value. Must record old value for audit. Must update edited_at and edited_by.
- **Update feedback**: Atomic update of teacher feedback text. Must record changed timestamp.
- **Query edit audit log**: Retrieve all edits for a submission or question (for compliance).
- **Update submission status**: If a mark is edited on an approved submission, may need to revert status.

### Permissions / access rules

- Only the teacher who owns the assessment can edit marks for that assessment.
- Administrators cannot edit marks (unless they have explicit permission — workspace feature).
- Once a submission is shared with a student, marks may still be editable by teacher but not visible as "changed" to the student (or show "corrected" flag — product decision).

### Privacy / security considerations

- Edit audit log is sensitive — contains user IDs and timestamp data. Ensure it's only accessible to authorised users.
- Teacher feedback is internal — not exposed in error messages or logs.
- Mark values are sensitive — do not expose in analytics or exports without permission.

---

## 9. Edge Cases and Failure Modes

1. **Very large mark value**: Teacher enters "999" when max is 10. Show validation error immediately. Do not allow save.

2. **Negative mark**: Teacher enters "-5". Show validation error. Do not allow save.

3. **Decimal mark**: Teacher enters "7.5" when system only accepts integers. Either reject with error, or round/truncate silently. (Recommend: reject with error to be explicit.)

4. **Mark is already at max**: If mark is 10/10, teacher can still edit it (e.g. to 9/10 if they change their mind). Do not disable editing.

5. **Mark is zero**: If teacher sets mark to 0/10, this is valid. Do not show warning or special handling.

6. **Very long feedback text**: Teacher pastes a 5000-word document into feedback. Feedback section may expand or scroll, but should not break layout. Recommend: soft character limit (e.g. 2000) with warning.

7. **Feedback with line breaks and special formatting**: Teacher pastes text with line breaks, tabs, or special characters. Preserve formatting in display. Handle escaping for database storage.

8. **Save fails due to network error**: Show error. Teacher can retry by clicking save button again (or pressing Enter again if input is still focused).

9. **Save fails due to permission error**: Show error: "You don't have permission to edit this mark." Suggest contacting support. Revert to previous value.

10. **Submission was just approved by another user**: If another teacher (or the same teacher via another device) approves the submission while editing is happening, warn before saving edits: "This submission is now approved. Continue editing?"

11. **Input validation is too strict**: If validation rejects a value the teacher believes is valid, show the specific reason (e.g. "Mark must be between 0 and 10, not 12").

12. **Unsaved changes on multiple questions**: Teacher edits mark on question 1, then mark on question 3, then tries to leave. Warn about unsaved changes. (Depends on auto-save strategy: if all changes auto-save, this warning is not needed.)

---

## 10. Screen Impact

### New screens required

None. Mark editing is integrated into the existing Mark Details Page (feature 02).

### Existing screens impacted

- **Mark Details Page**: Add inline edit UI for marks, feedback textarea, status toggle.
- **Marks and Submissions Index**: May show "edited" indicator if marks have been edited (optional in V1).

### New UI states introduced

- **Mark edit mode**: Input field focused, old value highlighted or selected.
- **Mark saving state**: Spinner or disabled input while save is in flight (optional).
- **Mark save success**: Checkmark or "Saved" indicator.
- **Mark save error**: Error message with retry option.
- **Feedback editing state**: Textarea focused.
- **Feedback saving state**: Spinner (optional).
- **Unsaved changes state**: Visual indication (e.g. red dot, asterisk) next to mark or feedback.

### Screen briefs to create or update

- **Screen brief: 02-mark-details-page** (update existing screen brief with editing UI and interactions)
  - Mark input field design, validation messaging, save confirmation
  - Feedback textarea design, auto-save confirmation
  - Visual distinction between AI rationale and teacher feedback
  - Status toggle interaction
  - Unsaved changes warning design (if included)

---

## 11. Component Implementation Notes

### Reuse guidance

- **Inline edit component**: If not already available, create a reusable `InlineEditValue` or `EditableInput` component that wraps a value and provides click-to-edit, validation, and auto-save patterns. Reuse this for mark editing.
- **Textarea with auto-save**: Create a `AutoSaveTextarea` component or custom hook (`useAutoSaveField`) that wraps a textarea with auto-save logic. Reuse for feedback sections.
- **Validation error message**: Reuse the `FormError` or `ErrorMessage` component from the design system for displaying validation errors.
- **Save confirmation**: Reuse or create a standard "save success" toast or inline indicator. Should be consistent across the app.
- **Status badge**: Reuse the `StatusBadge` component for status indicators.

### Likely reusable patterns

- **MarkEditInput**: Create a component that wraps the mark value in a click-to-edit input field with validation and save confirmation.
- **FeedbackSection**: Create a component that wraps the feedback textarea with auto-save, label, and placeholder.
- **useFieldAutoSave**: Create a hook that handles auto-save logic for form fields (textarea, input) with loading, error, and success states.
- **useMarkValidation**: Create a hook that validates mark values (must be integer, within bounds) and returns error messages.

### Implementation strategy

1. Create inline edit component (`InlineEditValue` or similar) with input validation and save handling.
2. Create feedback textarea component with auto-save.
3. Integrate mark editing into the question section component on the mark details page.
4. Integrate feedback section into the question section component.
5. Add visual distinction styling (label, background, icon) for AI vs. teacher content.
6. Add status toggle for question status.
7. Implement unsaved changes warning (if included in scope).
8. Add proper error handling and retry logic.
9. Test with various validation scenarios (out of bounds, negative, decimal, empty).

---

## 12. Observability and Supportability

### Logging / monitoring needs

- **Mark edit events**: Log every mark edit (old value, new value, user, timestamp, question, submission). This is critical for audit.
- **Mark edit failures**: Log save failures (network error, permission error, validation failure). Include error message and stack trace.
- **Mark edit latency**: Log time taken to save mark edits (identify slow saves).
- **Feedback save events**: Log feedback changes (optional detail, but capture timestamp).
- **Validation failure frequency**: Log how often teachers enter invalid marks and hit validation errors (identify if validation rules are too strict).
- **Status change events**: Log when teachers change question/submission status.

### Support / admin considerations

- Support staff need access to edit audit log to investigate "a teacher says they corrected a mark" disputes.
- Administrators need to monitor edit patterns (e.g. "Which questions are teachers most frequently correcting?") to identify AI marking issues.
- Teachers may report "my mark save failed" — log save failures so support can investigate.

### Audit trail requirements

- **Immutable edit log**: Every mark edit must be recorded permanently. Cannot be deleted. Must include: old value, new value, user ID, timestamp, question ID, submission ID.
- **Queryable by submission**: Support/admin must be able to view all edits for a submission.
- **Queryable by user**: Support/admin must be able to view all edits by a teacher (to identify patterns).
- **Queryable by question**: Identify which questions are most frequently edited (indicates AI marking issues).

---

## 13. Acceptance Criteria

1. **Mark can be edited inline**: Clicking a mark value opens an input field. Teacher can type a new value. Pressing Enter saves the mark. The new value is persisted to the database and displayed on the page.

2. **Mark validation works**: Entering a value outside the valid range (0 to max mark) shows an error message. Invalid marks cannot be saved. Previous value is retained.

3. **Mark save confirmation is shown**: After successfully saving a mark, a confirmation message or indicator is displayed (checkmark, "Saved" toast, or similar). Confirmation lasts at least 1 second and does not block further interaction.

4. **Mark save errors are handled gracefully**: If save fails, an error message is displayed. The input field remains editable so teacher can retry. Previous value is retained until new value is successfully saved.

5. **Feedback can be added and saved**: Teacher can click in the feedback section and type feedback. Feedback is auto-saved when the teacher blurs the input. Confirmation is shown. Feedback persists on page reload.

6. **Feedback is visually distinct from AI rationale**: AI-generated rationale is clearly labeled or styled differently (e.g. "AI explanation" label, grey background, or different font). Teacher feedback is labeled "Your Feedback" and styled normally.

7. **Question status can be toggled**: Teacher can click the question status indicator to change it. Valid status transitions work. Status change is persisted and reflected on the index.

8. **Unsaved changes warning works** (if included): If teacher edits a mark but doesn't save, and attempts to navigate away, a confirmation dialog is shown. Clicking "Stay" returns to page. Clicking "Leave" discards changes.

9. **Edit audit log is recorded**: After a mark is edited, the audit log contains an entry with correct old/new values, user ID, and timestamp. (Verify via database query or admin panel, not necessarily visible to teacher.)

10. **Keyboard shortcuts work**: Tab to focus mark input, Enter to save, Escape to cancel. Tab to focus feedback textarea, save on blur. All editing actions must be keyboard accessible.

---

## 14. QA Scenarios

### Happy path

1. Teacher opens mark details page.
2. Reads the first question: AI marked it 6/10, but the answer is actually better.
3. Clicks the mark value "6/10".
4. Input field appears with "6" pre-filled.
5. Teacher clears the field and types "8".
6. Presses Enter.
7. Save is successful. Display reverts to "8/10" and a checkmark appears briefly.
8. Teacher scrolls to feedback section and clicks in the textarea.
9. Types feedback: "Good explanation, but could have included more examples."
10. Clicks away from the textarea (or presses Tab).
11. Feedback auto-saves. Brief "Saved" indicator appears.
12. Teacher moves to next question and repeats.

### Edge cases

1. **Boundary values**: Mark the question as 0/10 (minimum), then 10/10 (maximum). Confirm both save correctly without validation errors.

2. **Invalid input then valid input**: Try to enter "15" in a 10-point question. See error message. Clear and enter "8". See it save successfully.

3. **Rapid edits**: Edit mark, then immediately edit again before first save completes (or completes). Confirm only the final value is saved.

4. **Very long feedback**: Paste 3000 words of feedback. Confirm textarea doesn't break layout and feedback saves (with optional warning about length).

5. **Edit then navigate away**: Edit a mark but don't save. Click next submission button or navigate away. Confirm unsaved changes warning appears.

6. **Edit on an approved submission**: Edit a mark on an approved submission. Confirm warning or re-approval requirement is shown (per product decision). Confirm status is updated correctly.

### Permission / security checks

1. **Cannot edit another teacher's marks**: Log in as teacher A. Try to open and edit teacher B's submission. Confirm access is denied or mark cannot be edited.

2. **Validation prevents invalid marks**: Attempt to enter negative, decimal, or out-of-range marks. Confirm validation rejects them.

3. **Edit history is logged**: Edit a mark. Check the audit log (if visible in admin panel) to confirm the old/new values, user ID, and timestamp are recorded correctly.

### Failure / recovery checks

1. **Save fails due to network error**: Simulate network failure during mark save. Confirm error message is shown. Confirm input field remains editable. Click retry button (or press Enter again). Confirm save succeeds on retry.

2. **Save fails due to permission error**: Simulate permission denied error from server. Confirm error message is shown. Confirm teacher is prompted to contact support.

3. **Feedback auto-save fails**: Simulate network failure during feedback auto-save. Confirm error is shown. Confirm feedback text is not lost. Confirm manual retry is possible.

4. **Input validation is strict**: Enter a decimal mark (e.g. "7.5") in a question that only accepts integers. Confirm clear error message is shown explaining the requirement.

---

## 15. Open Questions

1. **Auto-save vs. explicit save for marks**: Should marks auto-save (like feedback) or require explicit save (Enter key)? Recommend: explicit save for marks (Enter/click) to give teacher a moment to review. Auto-save for feedback (blur trigger) to reduce friction. Rationale: marks are critical, feedback is supporting detail.

2. **Decimal marks**: Should the system support decimal marks (e.g. 7.5/10) or only integers? Recommend: integers for V1 (simpler validation and display). Can add decimal support later if rubrics require it.

3. **Mark history display**: Should teachers see a list of previous mark values and who changed them? Recommend: no in V1. Add as an optional transparency feature in later iteration.

4. **Undo button**: Should there be a UI undo button to revert the last mark edit? Recommend: no in V1. Edits are immediately persisted. Teachers can re-edit if they make a mistake. Can add undo in later iteration if needed.

5. **Feedback character limit**: Should there be a hard limit (e.g. 2000 chars) or soft limit (with warning)? Recommend: soft limit (e.g. 2000 chars) with optional character counter. No hard limit to avoid frustrating teachers.

6. **Rich text in feedback**: Should feedback support bold, italic, lists, or other formatting? Recommend: plain text in V1. Markdown support (bold `**text**`, lists) could be added in V1 as a nice-to-have, but not required.

7. **Feedback visibility to student**: When marks are shared with students, should they see the teacher feedback? Recommend: yes. Teacher feedback is the primary value to students. AI rationale is optional (can be shown or hidden per product decision).

---

## 16. Final Implementation Brief

**Mark editing is the feature that empowers teachers to own their marks.** Marks are not fixed — they are starting points that teachers can refine. This feature must feel fast, responsive, and reliable. Teachers must trust that their edits are saved and will not be lost.

**Key implementation priorities:**

1. **Speed above all**: Click mark → type new value → Enter → saved. Should take 3-5 seconds. No modals, no page reloads, no unnecessary confirmations.

2. **Clear feedback on save**: Teachers must know their edits were saved. Use a brief visual indicator (checkmark, "Saved" text, or toast). Do not rely on text that fades too quickly to be readable.

3. **Robust error handling**: If save fails, show the error reason and provide a retry mechanism. Revert to the previous value so teacher can see what went wrong.

4. **Trust through transparency**: Show which content is AI-generated and which is teacher-written. Distinguish through styling, labelling, or icons. This helps teachers understand what students will see.

5. **Accessibility**: All editing must be keyboard accessible. Tab between fields. Enter to save. Escape to cancel. Textarea must be writable via keyboard.

6. **Audit trail**: Every edit must be logged permanently. This is critical for compliance and investigating disputes.

**Do not over-engineer.** Inline click-to-edit for marks and auto-save textarea for feedback is the core. Error handling and validation are non-negotiable. Extras like undo buttons, edit history display, or rich-text formatting can be added later.

**This feature is where teacher trust is earned. Build it carefully and test it thoroughly.**

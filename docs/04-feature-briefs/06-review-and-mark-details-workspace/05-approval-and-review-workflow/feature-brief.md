# Approval and Review Workflow

## 1. Feature Metadata

| Item | Value |
|------|-------|
| Feature name | Approval and Review Workflow |
| Parent stage | Stage 6: Review and Mark Details Workspace |
| Sub-stage | Submission Review and Approval States |
| Status | Draft |
| Priority | Medium |
| Owner | Marking.ai Product |

---

## 2. Overview

### What is this feature?

The Approval and Review Workflow defines how teachers formally transition submissions through states of review and approval. The workflow ensures marks are reviewed by a human before being shared with students, and provides a clear hand-off point between "marking in progress" and "marks ready to share."

Submissions progress through states:
- `marked`: AI has marked the submission, teacher has not yet reviewed
- `reviewed`: Teacher has reviewed the submission and is satisfied with marks
- `approved`: Teacher has formally approved marks; they are locked and ready to share with students

Teachers can:
- Mark a submission as reviewed (signal: "I've looked at these marks, they look correct")
- Approve a submission (signal: "I'm happy to share these marks with the student")
- Bulk-approve multiple submissions from the index (feature 01)
- Undo approval (revert back to reviewed state if needed)
- See progress tracking (e.g. "15 of 30 approved")

Review and approval are distinct workflow steps, not the same action.

### Why are we building it?

Without formal review/approval states:
- unclear when marks are ready to share (teacher may accidentally share incomplete marking)
- no audit trail of who approved what (compliance issue)
- no clear hand-off between marking and sharing (workflow is ambiguous)
- difficult to track marking progress (how many submissions are really ready?)

The workflow provides structure, clarity, and accountability.

### Primary user

Classroom teacher managing their marking queue and preparing to share marks with students.

### Secondary users

- School administrator reviewing approval status across teachers (not V1)
- Student viewing only approved marks (separate feature)

---

## 3. Problem to Solve

### User problem

Teachers mark submissions using AI but need a way to formally review and approve them before sharing. Without a clear workflow:
- marks might be shared before they're actually reviewed
- there's no clear checkpoint where the teacher takes ownership
- difficult to track which submissions are ready vs. still in progress

### User outcome

Teachers can clearly mark submissions as reviewed, approve them, and see at a glance how many are approved vs. still in progress. The workflow feels intentional and provides a clear hand-off point between marking and sharing.

### Business / product outcome

- Reduces risk of sharing incomplete or unreviewed marks (compliance, trust)
- Provides audit trail of approval (who approved, when)
- Clarifies workflow stages (makes progress tracking possible)
- Enables "approved marks" as a prerequisite for sharing/export
- Improves teacher confidence (explicit checkpoint before sharing)

---

## 4. Product Context

### Where this sits in the workflow

The approval workflow is integrated into the mark details page (feature 02) and the submissions index (feature 01). Teachers:
1. Review marks for a submission on the mark details page
2. Mark the submission as reviewed
3. Approve the submission
4. The status is reflected on the index and becomes a prerequisite for sharing

Dependencies:
- **Mark Details Page**: Review/approve actions are buttons on this page
- **Marks and Submissions Index**: Status column shows current state (marked, reviewed, approved)
- **Bulk actions**: Bulk approve action on the index depends on this workflow
- **Sharing/export**: Marked/approved status may be a prerequisite (only approved submissions can be shared — decide in product)

### Related product areas

- **Sharing marks with students** (Stage 7): Only approved submissions can be shared (recommended prerequisite).
- **Re-marking workflow** (feature 06): Re-marking may revert status from approved back to marked.
- **Workspace and permissions** (future): Multiple teachers may need to approve (not V1).

---

## 5. Scope

### In scope for V1

- **Review state**: Submissions can be marked as reviewed by the teacher
- **Approval state**: Submissions can be approved by the teacher (locks marks from further marking engine changes, though teacher edits are still allowed)
- **State buttons on mark details page**: "Mark as Reviewed" and "Approve" buttons on the submission details page
- **Bulk approval on index**: Checkbox selection and "Approve selected" action on the submissions index
- **Status display**: Submissions index shows current state (marked, reviewed, approved) for each submission
- **Progress tracking**: Progress indicator showing "X of Y approved"
- **State transitions**: Clear transitions between states (marked → reviewed → approved, or directly from marked → approved if allowed)
- **Undo approval**: Allow reverting from approved back to reviewed (to handle changes after approval)
- **Confirmation dialogs**: Confirm before approving (especially for bulk actions)
- **Visual state distinction**: Different colours/icons for each state

### Out of scope for V1

- Multiple approvers (workspace feature — not V1)
- Conditional approval (e.g. "approve only if all questions are marked") — manual workflow
- Approval comments or notes (nice-to-have, not required)
- Approval history/audit log display to the teacher (logged, but not shown in V1)
- Approval workflows with multiple stages (simple two-stage: reviewed/approved in V1)
- Automatic approval (always manual)
- Re-approval reminders (not needed)

### V1 product decisions

1. **Two-stage workflow**: In V1, use simple two-stage workflow: reviewed → approved. Marked state is implicit (before review).

2. **No approval without review**: Optionally, enforce that a submission must be marked as reviewed before approval. (Or allow skipping review. Recommend: require review first for clarity.)

3. **Approval is not automatic**: Teachers must explicitly approve; there is no auto-approval based on rubric matching or other rules.

4. **Marks can be edited after approval** (with warning): In V1, allow teachers to edit marks even after approval (with a warning: "This submission is approved. You can edit, but remember to re-approve after editing."). In later iterations, may lock marks after approval.

5. **Bulk approval uses selected submissions**: Bulk approve action only applies to submissions currently selected in the index. No "approve all" without explicit selection.

---

## 6. User Stories

**US-001**: As a teacher, I want to mark a submission as reviewed so that I can track which submissions I've looked at.

**US-002**: As a teacher, I want to approve a submission so that marks are locked and ready to share with the student.

**US-003**: As a teacher, I want to see a confirmation dialog before approving so that I don't accidentally approve unmarked submissions.

**US-004**: As a teacher, I want to bulk-approve multiple submissions so that I don't have to approve each one individually.

**US-005**: As a teacher, I want to see how many submissions are approved so that I know my progress.

**US-006**: As a teacher, I want to undo an approval if I made a mistake so that I can re-review or re-mark before approving again.

**US-007**: As a teacher, I want the status to be displayed clearly so that I know at a glance which submissions are marked, reviewed, or approved.

**US-008**: As a teacher, I want to see which submissions still need review so that I can prioritise my work.

**US-009**: As a teacher, I want an undo option after bulk-approving so that I can undo if I selected the wrong submissions.

**US-010**: As a teacher, I want the workflow to prevent accidentally sharing unapproved marks so that I don't expose students to incomplete marking.

---

## 7. Functional Requirements

### Core behaviour

1. **Review submission**:
   - Button: "Mark as Reviewed"
   - Clicking marks the submission as reviewed (transitions from `marked` → `reviewed` state)
   - Visual confirmation shown (status updates, button may change or disappear)
   - Submission can be marked as reviewed multiple times without side effects (idempotent)

2. **Approve submission**:
   - Button: "Approve" (or "Approve Submission")
   - Visible only when submission is in `reviewed` state (or available from both marked and reviewed states — decide in product)
   - Clicking shows a confirmation dialog: "Approve this submission? Marks will be locked and ready to share."
   - Teacher confirms: "Yes, approve" or "Cancel"
   - On confirmation, submission transitions to `approved` state
   - Visual confirmation shown (status updates, button changes to "Approved" or disappears)
   - Once approved, marks are locked (display only, not editable, or editable with warning)

3. **Undo approval**:
   - If submission is approved, show "Undo Approval" button (or click approved status to revert)
   - Clicking reverts submission back to `reviewed` state
   - Optional confirmation: "Revert to reviewed? You can edit and approve again."
   - Useful if teacher approves by mistake or wants to re-edit

4. **Bulk approval on index**:
   - Teachers can select multiple submissions in the index (checkboxes)
   - When submissions are selected, a toolbar appears with "Approve selected" button
   - Clicking shows confirmation: "Approve X submissions?"
   - Confirmation shows list of submissions being approved (if reasonable number, e.g. < 100)
   - On confirmation, all selected submissions are approved in batch
   - Success message: "X submissions approved"
   - Undo option: "Undo" link in the success message reverts the bulk approval

5. **Status display**:
   - On the index: Status column shows current state with icon/colour
     - `marked`: "Marked" label, grey icon, neutral colour
     - `reviewed`: "Reviewed" label, blue icon
     - `approved`: "Approved" label, green icon/checkmark
   - On mark details page: Status shown in header or prominent section
   - Status is always clear and actionable (if marked, "Review and approve" button is visible)

6. **Progress tracking**:
   - Index shows summary: "X of Y approved" or "Y to approve" or progress bar
   - Updated in real-time as teacher approves submissions
   - Visible at the top or bottom of the index
   - Clicking the progress text may filter to show only unapproved submissions (optional nice-to-have)

7. **Approval workflow on mark details page**:
   - Buttons appear in a prominent location (header, or sticky footer)
   - Flow: "Mark as Reviewed" button → user clicks → button changes to "Approved?" or new section appears with "Approve" button
   - Alternative flow: Both "Mark as Reviewed" and "Approve" buttons are always visible, user clicks either
   - Recommend: Show a two-step flow with clear progression (review first, then approve)

8. **State transitions**:
   - Valid transitions:
     - `marked` → `reviewed` → `approved`
     - `marked` → `approved` (skip review, if allowed)
     - `approved` → `reviewed` (undo approval)
   - Invalid transitions are prevented (cannot transition from `reviewed` to `marked`, for example)

9. **Confirmation dialogs**:
   - Approval confirmation is always shown (for single approval)
   - Bulk approval confirmation shows:
     - Count: "Approve X submissions?"
     - Optional: List of submissions
     - Options: "Yes, approve" / "Cancel"
   - Undo confirmation (optional): "Revert X submissions to reviewed?"

10. **Locked marks after approval**:
    - Once approved, mark values should indicate they are locked (e.g. grey text, no edit input)
    - Or, allow editing but show warning: "This submission is approved. You can edit, but will need to re-approve after changes."
    - Recommend: Show warning in V1 and allow editing. Lock marks in later version if product needs stricter control.

11. **Approval audit trail** (logged, not displayed to teacher in V1):
    - Record: who approved, when, submission ID, whether bulk or single approval
    - Available for compliance and support queries

### Rules and constraints

1. **Approval prerequisite for sharing**: (Recommend, decide in product) Only approved submissions can be shared with students. Unapproved submissions cannot be exported or included in reports.

2. **Teacher ownership**: Only the teacher who owns the assessment can review/approve submissions. Cannot approve another teacher's marking.

3. **State persistence**: Once a submission is approved, the state persists until explicitly undone. Closing the page or navigating away does not affect the state.

4. **No forced approval**: Do not auto-approve submissions. All approval is manual and explicit.

5. **Bulk operations are atomic**: Bulk approve either succeeds for all submissions or fails and rolls back (or fails for some and succeeds for others, with clear feedback about which ones succeeded).

---

## 8. Data and System Implications

### Core entities involved

- **SubmissionReview**: Submission-level review state (marked, reviewed, approved, timestamp, approved_by user ID)
- **Submission**: Already has a status field that tracks this state
- **ApprovalAuditLog**: Immutable log of approval actions (who approved, when, submission ID, action: approved/undone)

### Data inputs

- Submission ID and Assessment ID (to identify which submission to approve)
- User ID (teacher approving)
- Bulk submission IDs (for bulk approval)

### Data outputs

- Updated submission status (marked → reviewed → approved, or undo)
- Approval metadata (who, when)
- Audit log entry

### Schema / backend implications

Mutations must support:
- **Update submission review state**: Set status field to marked/reviewed/approved. Record timestamp and user ID.
- **Bulk update**: Efficiently update multiple submissions in one operation.
- **Query by approval status**: Filter submissions by status (needed for index and progress tracking).
- **Query approval audit log**: Retrieve all approvals for a submission or by a user (for compliance).

### Permissions / access rules

- Only the teacher who owns the assessment can approve submissions for that assessment.
- Administrators can approve (if they have permission — not V1).
- Once a submission is approved and shared, the teacher should not be able to revoke the approval without consequences (warn them — not V1, but architecture should support audit).

### Privacy / security considerations

- Approval status is sensitive (indicates teacher's confidence in marks). Do not expose to students or public.
- Approval audit log is sensitive. Only available to the teacher, administrators, and compliance/audit staff.

---

## 9. Edge Cases and Failure Modes

1. **Approve without reviewing first**: Teacher clicks "Approve" without clicking "Review" first. Behavior: Either prevent (require review first), or allow with warning ("This submission hasn't been marked as reviewed. Continue?"). Recommend: Allow, but show warning.

2. **Bulk approve with mixed statuses**: Select submissions with different statuses (some marked, some reviewed, some approved). Clicking bulk approve: Approve all (those already approved remain approved, no change). Confirm this is the desired behavior.

3. **Approve fails due to network error**: Show error toast and ask to retry. Submission state reverts to previous state. Provide manual retry.

4. **Undo approval fails**: Show error and suggest contacting support.

5. **Concurrent approval by another user**: If two teachers (or the same teacher on two devices) try to approve the same submission, the second approval may fail with a conflict error. Handle gracefully (reload state and inform teacher).

6. **Approve submission with re-marking in progress**: If a submission is being re-marked and teacher tries to approve, prevent approval until re-mark completes. Or queue the approval and apply it after re-mark.

7. **Undo approval then re-approve repeatedly**: Teacher undoes an approval, re-approves, undoes again. System should handle this correctly (no data corruption, audit log records all actions).

8. **Bulk undo**: If teacher selects "Undo bulk approval" after bulk-approving, undo reverts all approved submissions back to reviewed. Confirm this is the desired behavior and that the undo is reversible (can redo the approvals).

---

## 10. Screen Impact

### New screens required

None. Approval workflow is integrated into existing screens (mark details page, submissions index).

### Existing screens impacted

- **Mark Details Page**: Add "Mark as Reviewed" and "Approve" buttons. Add visual status indicator.
- **Marks and Submissions Index**: Add approval status column. Add bulk approval toolbar. Add progress indicator.

### New UI states introduced

- **Approval buttons state**: Visible/hidden depending on current submission status.
- **Confirmation dialog**: Modal or toast for approval confirmation.
- **Progress indicator**: Showing approved vs. total submissions.
- **Bulk selection toolbar**: Appears when submissions are selected.
- **Undo option**: Appears in success message after bulk approval.

### Screen briefs to create or update

- **Screen brief: 02-mark-details-page** (update with approval buttons and status display)
  - Button placement and design for "Mark as Reviewed" and "Approve"
  - Status indicator design and positioning
  - Confirmation dialog layout and messaging

- **Screen brief: 01-marks-and-submissions-index** (update with status column and bulk approval)
  - Status column design and colour coding
  - Bulk selection checkboxes and toolbar design
  - Progress indicator design and placement
  - Confirmation dialog for bulk approval

---

## 11. Component Implementation Notes

### Reuse guidance

- **Confirmation dialog**: Reuse the existing `ConfirmationDialog` or `Modal` component from the design system.
- **Button component**: Reuse `Button` for approval buttons.
- **Status badge**: Reuse `StatusBadge` component for status display.
- **Progress bar**: Reuse `ProgressBar` if available, or use a simple text indicator.
- **Toolbar**: Reuse `Toolbar` or `ActionBar` component for bulk action toolbar.

### Likely reusable patterns

- **ApprovalWorkflow**: Create a component or hook that encapsulates the approval workflow (review, approve, undo states and transitions).
- **useApprovalState**: Create a custom hook that tracks approval state and provides mutation functions (approve, review, undo).
- **ApprovalConfirmation**: Create a reusable confirmation component for approval actions.
- **ProgressTracker**: Create a component that displays approval progress (X of Y approved).

### Implementation strategy

1. Add approval state to submission data model (if not already present).
2. Create approval button component with state logic.
3. Create confirmation dialog component.
4. Integrate buttons into mark details page.
5. Add status display to index and mark details page.
6. Add bulk approval toolbar and logic to index.
7. Add progress indicator to index.
8. Add approval audit logging.
9. Test state transitions, undo, and bulk operations.

---

## 12. Observability and Supportability

### Logging / monitoring needs

- **Approval events**: Log every approval action (who, when, submission, bulk or single).
- **Review events**: Log every "mark as reviewed" action.
- **Undo events**: Log every undo approval action.
- **Approval failures**: Log approval failures (network error, permission error, etc.).
- **Progress tracking**: Log progress at different approval levels (how many teachers have 50% approved, 100% approved, etc.) for insights.

### Support / admin considerations

- Support staff should be able to view approval history for a submission (audit log).
- Teachers may report "I accidentally approved the wrong submissions" — provide easy undo.
- Administrators may want to see which teachers have completed marking (100% approved).

### Audit trail requirements

- **Immutable approval log**: Record every approval and undo. Cannot be deleted.
- Entries include: action (approved/undone), submission ID, user ID, timestamp, bulk vs. single, bulk size if applicable.
- Queryable by submission and by user.

---

## 13. Acceptance Criteria

1. **Mark as Reviewed works**: Clicking "Mark as Reviewed" changes submission status to `reviewed`. Status is persisted and reflected on the index.

2. **Approval confirmation shown**: Clicking "Approve" shows a confirmation dialog. Only on confirmation does the approval proceed.

3. **Approval works**: Confirmed approval changes submission status to `approved`. Status is persisted and reflected on the index.

4. **Undo approval works**: Clicking "Undo Approval" (on approved submissions) reverts status to `reviewed`.

5. **Bulk approval works**: Selecting multiple submissions and clicking "Approve selected" approves all selected submissions.

6. **Bulk approval confirmation shown**: Bulk approval shows confirmation with count of submissions.

7. **Bulk undo works**: After bulk approval, clicking "Undo" reverts all bulk-approved submissions.

8. **Status is displayed correctly**: Status column on index shows correct status for all submissions. Status on mark details page matches.

9. **Progress indicator is accurate**: Progress shows correct count of approved vs. total submissions. Updates when approvals change.

10. **Approval audit log is recorded**: Audit log contains correct entries for all approval and undo actions.

---

## 14. QA Scenarios

### Happy path

1. Teacher navigates to mark details page.
2. Reviews marks for the submission.
3. Decides marks are correct.
4. Clicks "Mark as Reviewed" button.
5. Button disappears (or changes to "Review confirmed").
6. Teacher clicks "Approve" button.
7. Confirmation dialog appears: "Approve this submission?"
8. Teacher clicks "Yes, approve".
9. Status changes to "Approved". Button changes to "Undo Approval" or disappears.
10. Teacher navigates back to index.
11. Status column for this submission shows "Approved" with green checkmark.
12. Progress indicator shows "X + 1 of Y approved".

### Edge cases

1. **Approve without reviewing**: Click "Approve" directly without clicking "Review". Behavior: Either prevented with error, or warning shown. If allowed, submission transitions directly to `approved`.

2. **Bulk approve many submissions**: Select 100 submissions and bulk approve. Confirm all are approved. Performance remains acceptable.

3. **Undo immediately after approval**: Approve a submission. Immediately click "Undo Approval". Confirm it reverts to `reviewed`.

4. **Rapid approve/undo cycles**: Approve, undo, approve, undo, etc. repeatedly. Confirm system handles correctly (no data corruption, audit log has all entries).

### Permission / security checks

1. **Cannot approve another teacher's submissions**: Log in as teacher A. Attempt to approve teacher B's submissions. Confirm access is denied.

2. **Audit log is not visible to students**: Share approved marks with a student. Confirm audit log (who approved, when) is not visible to the student.

---

## 15. Open Questions

1. **Require review before approval?**: Should the system prevent approving without reviewing first? Recommend: no hard requirement in V1, but warn if skipping review. Tighten in later version if needed.

2. **Mark editing after approval**: Can approved marks be edited? Recommend: yes, with warning. Lock after approval in later version if needed.

3. **Approval by multiple teachers**: If multiple teachers are marking the same assessment (future workspace feature), should approval require multiple sign-offs? Recommend: not in V1. Single teacher approval is sufficient.

4. **Re-marking reverts approval?**: If a submission is approved and then re-marked, does the status revert to marked? Recommend: yes, revert to marked to signal that the submission needs re-review.

5. **Automatic approval based on conditions**: Should marks auto-approve if certain conditions are met (e.g. all questions marked with high confidence)? Recommend: no auto-approval in V1. All approval is manual and explicit.

---

## 16. Final Implementation Brief

**The approval workflow is the checkpoint between marking and sharing.** It signals to teachers that they have made a conscious decision to release marks to students. This workflow must feel intentional, not automatic.

**Key implementation priorities:**

1. **Explicit and intentional**: Approval must require a deliberate action by the teacher. No auto-approval, no accidentally approving. Confirmation dialogs reinforce intentionality.

2. **Clear state visibility**: Teachers must always know if a submission is marked, reviewed, or approved. Status must be visible on both the index and the detail page.

3. **Undo capability**: Teachers must be able to undo approval if they made a mistake or change their mind. Undo must be fast and easy.

4. **Bulk efficiency**: Bulk approval allows teachers to efficiently approve many submissions at once (e.g. after reviewing a batch). Bulk undo ensures mistakes can be corrected.

5. **Progress tracking**: Teachers should see their progress ("15 of 30 approved") to stay motivated and maintain awareness.

**Do not over-engineer.** A simple two-stage workflow (reviewed → approved) with buttons and confirmation dialogs is sufficient for V1. Audit logging is essential (non-visible to teacher but required for compliance).

**This workflow is where teacher trust and accountability meet. Build it deliberately and clearly.**

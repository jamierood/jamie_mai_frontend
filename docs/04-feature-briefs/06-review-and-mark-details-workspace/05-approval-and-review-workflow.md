# Approval and Review Workflow

## 1. Metadata

| Property | Value |
|----------|-------|
| Feature ID | `approval-review-workflow` |
| Product Area | Review & Mark Details Workspace |
| Audience | Teachers |
| Status | Baseline Brief |
| Priority | Medium |
| Screen Brief Ref | `07-review-and-mark-details-screens` |
| Related Features | `01-marks-and-submissions-index`, `02-mark-details-page`, `06-re-mark-and-regeneration-actions` |
| Date Created | 2026-03-31 |

---

## 2. Overview

The Approval and Review Workflow defines the formal process by which teachers move a submission from marked state to reviewed to approved. This workflow exists to:

- Distinguish between AI-generated marks (which must always be reviewed) and teacher-validated marks.
- Prevent accidental re-marking of submissions that the teacher has already reviewed.
- Gate sharing, export, and student-facing actions to submissions that have been formally approved.
- Provide a clear progression through the marking queue (mark → review → approve).

The workflow is simple: a submission progresses through states **Needs Review** → **Reviewed** → **Approved**. Teachers can approve at any time (after reviewing or even without reviewing all questions, though this should be discouraged). Approval is reversible if corrections are needed.

---

## 3. Goals

1. **Establish a formal review checkpoint** between marking and sharing/export, ensuring teachers have made a conscious decision to approve marks before student-facing actions.

2. **Protect teacher edits from being overwritten** by re-marking jobs after approval (though teachers can still manually edit approved marks).

3. **Enable bulk approval workflows** where teachers can approve multiple submissions at once.

4. **Make approval state visible** on the marks index and mark details page, helping teachers understand their progress.

5. **Support partial approval** (if needed) where teachers can approve individual questions or require all questions to be approved before the submission is considered fully approved (to be specified in screen brief).

6. **Provide an audit trail** of when submissions were approved, by whom, and whether edits were made after approval (for future workspace/collaborative features).

---

## 4. Core Features

### 4.1 Submission Approval States

A submission progresses through the following states:

- **Needs Review**: Submission has been marked (by AI) but not yet reviewed or approved by the teacher.
- **Reviewed**: Teacher has reviewed the submission but has not yet formally approved it.
- **Approved**: Teacher has formally approved the submission. Marks are locked from re-marking but can still be manually edited by the teacher.

Teachers may skip the "Reviewed" state and go directly from "Needs Review" to "Approved" if they choose (though the UI should encourage reviewing before approving).

### 4.2 Approval Controls

On the mark details page, the following controls are visible:

#### "Mark as Reviewed" Button
- **Availability**: Available when submission is in "Needs Review" state.
- **Action**: Changes submission state to "Reviewed" without locking marks.
- **Use case**: Teacher has read through the submission but is not ready to fully approve (e.g. wants to consult with a colleague first).
- **Visual style**: Secondary button or link (not prominent).

#### "Approve" Button
- **Availability**: Available when submission is in "Needs Review" or "Reviewed" state.
- **Action**: Changes submission state to "Approved". Marks are locked from re-marking (but teacher can still manually edit if needed).
- **Confirmation**: No confirmation required (approval is reversible), but a brief message confirms the action: "Submission approved".
- **Visual style**: Primary button (prominent colour and placement).

#### "Unapprove" or "Revert to Reviewed" Button
- **Availability**: Available when submission is in "Approved" state.
- **Action**: Changes submission state back to "Reviewed" if the teacher needs to make corrections or reconsider.
- **Use case**: Teacher approved a submission, then realised a mark was incorrect and wants to re-mark or adjust.
- **Visual style**: Secondary button or link.
- **Confirmation**: Optional brief confirmation: "Reverting to reviewed will allow re-marking. Continue?" (User choice: to be specified in screen brief).

### 4.3 Per-Question Approval (Optional)

Some assessments may require per-question approval (e.g. essay rubrics where each question/criterion is scored separately). If per-question approval is supported:

- **Approve Question Button**: Appears next to each question's mark, allowing teachers to approve that question individually.
- **Question Approval State**: Each question shows its approval state (Needs Review, Reviewed, Approved).
- **Submission-level Approval**: The overall submission can be marked as "Approved" only if all questions are approved (or a specified threshold, e.g. 80%, is met).

**Note**: This is an optional refinement. The initial implementation may use only submission-level approval.

### 4.4 Bulk Approval

On the marks index, teachers can select multiple submissions and approve them in bulk:

- **Select submissions**: Checkboxes on each row or header select-all.
- **Bulk action menu**: When submissions are selected, an "Approve" action is available.
- **Confirmation**: Clicking "Approve" shows a dialog: "Approve [N] submissions? This action is reversible." with "Approve" and "Cancel" buttons.
- **Feedback**: After bulk approval, a message confirms: "[N] submissions approved".

Bulk approval can only be performed on submissions in "Needs Review" or "Reviewed" state, not on already-approved submissions.

### 4.5 Approval State Visibility

The approval state is displayed in multiple places:

#### On the Marks Index
- **Approval Status Column**: Shows submission's approval state as a badge (e.g. "Needs Review", "Reviewed", "Approved").
- **Visual styling**: Green for "Approved", yellow/orange for "Needs Review", grey for "Reviewed".
- **Filtering**: Teachers can filter by approval status to show only, e.g., "Approved" submissions.
- **Sorting**: Teachers can sort by approval state.

#### On the Mark Details Page
- **Header or footer**: Submission's current approval state is displayed prominently (e.g. "Status: Needs Review").
- **Approval controls**: Buttons are positioned in the header or a fixed footer, keeping them visible as the teacher scrolls.

#### In Progress Indicators
- **Marks Index progress row**: Shows counts: "Marked: 45/60 | Reviewed: 30/45 | Approved: 20/30" to help teachers see how many submissions remain in each state.

### 4.6 Re-marking and Approval Interaction

When a teacher triggers re-marking on an approved submission:

- **Warning**: "This submission is approved. Re-marking will generate new marks. Overwrite approved marks?" with options to "Re-mark anyway", "Keep approved marks", or "Cancel".
- **If re-marking proceeds**: The submission state reverts to "Needs Review" (because new marks have been generated). The teacher must re-review and re-approve.
- **If teacher keeps approved marks**: Re-marking does not occur; approved marks are protected.

This protects teachers from accidentally overwriting careful marking decisions.

### 4.7 Approval Timestamp and Metadata

The system should record (for audit purposes, even if not displayed in the UI):

- **Approval timestamp**: When the submission was approved.
- **Approver identity**: Which teacher (user ID) approved the submission.
- **Edit after approval**: If the teacher edited marks after approving, a note is made (e.g. "Edited after approval on [date/time]").

This metadata enables future audit trails and accountability features.

---

## 5. Information Architecture

```
Mark Details Page (Approval Sub-feature)
├── Header
│   ├── Submission Title
│   ├── Approval Status Badge (Needs Review / Reviewed / Approved)
│   ├── Progress Indicator (e.g. "3/10 questions reviewed")
│   └── Approval Controls
│       ├── Mark as Reviewed button (if Needs Review)
│       ├── Approve button (if Needs Review or Reviewed)
│       └── Unapprove / Revert button (if Approved)
├── Main Content
│   └── [Mark details and edits]
└── Footer (Optional)
    └── Approval Controls (duplicate or repositioned)

Marks Index (Approval Sub-feature)
├── Approval Status Column
│   └── Badge: Needs Review / Reviewed / Approved
├── Filter Controls
│   ├── Approval Status filter
│   └── [Other filters]
├── Bulk Selection & Actions
│   ├── Select all checkbox
│   ├── Selected count
│   └── Bulk Approve action (if submissions selected)
└── Progress Row (Optional)
    └── "Marked: 45/60 | Reviewed: 30/45 | Approved: 20/30"
```

---

## 6. Acceptance Criteria

1. **Submission approval states** are correctly implemented and transitioned: "Needs Review" → "Reviewed" → "Approved", with reversible transitions (Approved → Reviewed, Reviewed → Needs Review if needed).

2. **"Mark as Reviewed" button** is available when submission is in "Needs Review" state. Clicking it changes the state to "Reviewed" without locking marks.

3. **"Approve" button** is available when submission is in "Needs Review" or "Reviewed" state. Clicking it changes the state to "Approved" and displays a brief confirmation message.

4. **"Unapprove" or "Revert" button** is available when submission is in "Approved" state. Clicking it reverts the state to "Reviewed", allowing further edits or re-marking if needed.

5. **Approval status is visible** on the marks index as a column with a badge showing the submission's current state. Status can be filtered and sorted.

6. **Bulk approval** from the marks index: when multiple submissions are selected, an "Approve" action is available. Clicking it approves all selected submissions and shows a confirmation message.

7. **Re-marking and approval interaction**: If a teacher attempts to re-mark an approved submission, a warning dialog appears explaining the consequence (submission will revert to "Needs Review"). Teacher can choose to proceed, cancel, or keep approved marks.

8. **Progress indicators** on the marks index show the count of submissions in each state (Needs Review, Reviewed, Approved) so teachers can see their overall progress.

9. **Approval state transitions are logged** (in the backend, even if not displayed in UI) with timestamps and user identity, enabling future audit features.

10. **Empty state handling**: If there are no submissions to review, the index shows "All submissions have been reviewed" or similar.

11. **Approval is reversible**: A teacher can unapprove a submission if an error is discovered, without data loss.

12. **Keyboard accessibility**: Approval buttons are keyboard-accessible (Tab navigation, Enter to activate).

---

## 7. User Workflow

1. Teacher opens the marks index and sees 60 submissions marked, 0 reviewed, 0 approved.
2. Teacher clicks the first submission to review it.
3. Teacher reviews the marks and makes some edits.
4. Teacher is satisfied and clicks "Approve".
5. The submission is marked as "Approved". The page shows "Status: Approved" and the button is now "Unapprove".
6. Teacher navigates to the next submission.
7. This submission has a low-confidence mark. Teacher decides to review without approving yet.
8. Teacher clicks "Mark as Reviewed".
9. The submission state changes to "Reviewed". The "Mark as Reviewed" button is replaced by "Approve".
10. Teacher comes back to this submission later and clicks "Approve".
11. Teacher returns to the marks index and filters by "Needs Review" to see which submissions still need attention.
12. Teacher selects 5 submissions in the list and clicks bulk "Approve".
13. A confirmation dialog appears: "Approve 5 submissions?" Teacher clicks "Approve".
14. All 5 are now marked as "Approved" and the "Needs Review" count decreases.
15. Teacher continues reviewing and approving until all submissions are approved.

---

## 8. States

### Submission Approval States

- **Needs Review**: Submission has been marked (AI or teacher) but not yet reviewed or approved.
  - Actions available: Mark as Reviewed, Approve, Edit marks.
  - Re-marking: Allowed.

- **Reviewed**: Teacher has reviewed the submission.
  - Actions available: Approve, Unapprove (back to Needs Review), Edit marks.
  - Re-marking: Allowed.

- **Approved**: Teacher has formally approved the submission.
  - Actions available: Unapprove (revert to Reviewed), Edit marks (teacher-only, not via re-marking).
  - Re-marking: Blocked by warning; teacher must choose to proceed (which reverts approval) or keep approved marks.

### Button States

- **Mark as Reviewed**: Visible and enabled when state is "Needs Review"; disabled or hidden otherwise.
- **Approve**: Visible and enabled when state is "Needs Review" or "Reviewed"; disabled or hidden otherwise.
- **Unapprove**: Visible and enabled when state is "Approved"; disabled or hidden otherwise.

### Bulk Approval States

- **Bulk Approve available**: Only when 1+ submissions are selected.
- **Bulk Approve disabled**: If all selected submissions are already approved.

---

## 9. Edge Cases and Error Handling

1. **Partial submission approval** (if per-question approval is supported):
   - Teacher approves Q1–Q3 but not Q4–Q5.
   - Submission state shows "Partially approved" or a count: "3/5 questions approved".
   - Teacher cannot fully approve the submission until all questions are approved (or this requirement is waived).

2. **Approval with no marks**:
   - Teacher clicks "Approve" on a submission with no marks at all.
   - Warning: "This submission has no marks. Approve without marking?" with options "Approve anyway" or "Cancel".
   - This discourages but allows (in case the teacher is intentionally leaving a submission blank).

3. **Reverting from approved after edits**:
   - Teacher approves a submission.
   - Teacher later edits a mark.
   - The submission remains "Approved" but the edit is noted (metadata records "Edited after approval").
   - Clicking "Unapprove" shows a note: "This submission was edited after approval. Reverting will not undo the edits."

4. **Re-marking an already-approved submission**:
   - See section 4.6: Re-marking and Approval Interaction.
   - Teacher chooses to re-mark; submission reverts to "Needs Review" with new marks.
   - Teacher must re-review and re-approve.

5. **Bulk approval of mixed states**:
   - Teacher selects 5 submissions: 3 are "Needs Review", 2 are already "Approved".
   - Bulk approve action shows: "Approve 3 submissions? (2 are already approved and will be skipped.)"
   - Only the 3 "Needs Review" submissions are approved.

6. **Concurrent approval** (future workspace feature):
   - Two teachers both approve the same submission at the same time.
   - The second approval is ignored (or a message says "Already approved by [other teacher]").

---

## 10. Non-Goals

- **Comment or sign-off**: Teachers do not add a comment or signature when approving (that is out of scope for this brief).
- **Conditional approval** (e.g. "Approved pending admin review"): All submissions are approved or not approved; there is no intermediate state.
- **Approval quotas or policies** (e.g. "At least 5% of a class's submissions must be re-marked"): Out of scope.
- **Approval notifications**: Teachers do not receive notifications about submission approval status (future feature).

---

## 11. Dependencies

- **Marks Index** (`01-marks-and-submissions-index`): Approval status filtering and sorting depend on the index feature.
- **Mark Details Page** (`02-mark-details-page`): Approval controls are displayed on the mark details page.
- **Mark Editing** (`03-mark-editing`): Editing marks after approval is allowed but noted.
- **Re-marking Feature** (`06-re-mark-and-regeneration-actions`): Re-marking and approval interaction must be coordinated.
- **Persistence Layer**: Backend must store approval state and timestamp.
- **Design System**: Uses standard buttons, badges, and dialogs.

---

## 12. Technical Constraints

- **Approval state must be atomic**: A submission is either approved or not; there is no in-between state.
- **Approval timestamp**: Must be stored server-side to prevent tampering.
- **Audit trail**: Even if not displayed in the UI, approval changes must be logged in the database for future audit features.
- **Re-marking coordination**: When a re-marking job completes, the system must check if the submission was approved and handle accordingly (revert approval, warn, or skip).

---

## 13. Accessibility & Internationalisation

- **Accessibility**:
  - Approval buttons must be clearly labelled ("Mark as Reviewed", "Approve", "Unapprove").
  - Approval state badge must have sufficient colour contrast (not relying on colour alone).
  - State changes must be announced to screen readers: "Submission now approved" or similar.
  - Dialogs (e.g. for re-marking confirmation) must be accessible with keyboard and screen readers.

- **Internationalisation**:
  - All strings (button labels, state labels, confirmation messages, progress text) must be in translation keys.
  - Localised to British English initially.

---

## 14. Success Metrics

- **Approval completion**: Teachers complete the approval workflow for 80%+ of submissions (indicating confidence in the feature and workflow).
- **Bulk approval adoption**: Significant percentage of approvals are done in bulk (10%+), indicating that the feature is useful.
- **Mistake recovery**: If a teacher reverses an approval, it happens within a short time window (e.g. < 10 minutes after approval), suggesting occasional correction of errors.
- **Accessibility**: Approval workflow passes WCAG 2.1 AA keyboard navigation and screen reader testing.

---

## 15. Future Enhancements

- **Approval comments**: Teachers can add a comment when approving (e.g. "Ready for student view" or "Discussed with colleague").
- **Conditional approval gates**: Require approval of all questions before submission-level approval is allowed.
- **Approval notifications**: Notify co-teachers or administrators when a teacher has approved all submissions.
- **Approval workflow customisation**: Schools can define their own approval states and workflows (e.g. "Awaiting principal review" before final approval).
- **Approval analytics**: Dashboard showing approval progress over time (e.g. "30% approved by Friday").
- **Grade lock**: After approval, prevent any further edits to marks (teacher can still edit feedback, but not marks).

---

## 16. Handoff Notes

- **Approval as a lightweight checkpoint**: Approval should feel lightweight and not add friction to the workflow. It is a formal checkpoint but should require minimal additional effort from the teacher.
- **Balance between enforcing review and allowing speed**: The feature should encourage teachers to review before approving, but should not force them to spend excessive time reviewing if they are confident.
- **Re-marking coordination is critical**: Work closely with the re-marking feature to ensure that approved submissions are handled correctly (revert approval, warn teacher, etc.).
- **Audit trail for future workspace features**: Even though audit trails are not displayed in the UI initially, they should be recorded from the start, enabling future compliance and accountability features when workspaces are added.
- **Per-question approval** (optional enhancement): If per-question approval is added later, consider how it affects the submission-level approval logic. Can a submission be "Approved" if not all questions are approved? This should be clarified in a future spec.

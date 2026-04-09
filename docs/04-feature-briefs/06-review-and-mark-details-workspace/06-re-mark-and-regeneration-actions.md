# Re-mark and Regeneration Actions

## 1. Metadata

| Property | Value |
|----------|-------|
| Feature ID | `re-mark-regeneration` |
| Product Area | Review & Mark Details Workspace |
| Audience | Teachers |
| Status | Baseline Brief |
| Priority | Medium |
| Screen Brief Ref | `07-review-and-mark-details-screens` |
| Related Features | `02-mark-details-page`, `05-approval-and-review-workflow` |
| Date Created | 2026-03-31 |

---

## 2. Overview

Re-mark and Regeneration Actions allow teachers to re-run the marking engine on individual questions or entire submissions. Teachers might need to re-mark for several reasons:

- The extraction of the student's answer was poor or incorrect, and the teacher has manually corrected it.
- The marking guide (rubric) was updated after the initial marking.
- The teacher wants a second opinion on a difficult question.
- Previous marks are suspiciously low or high.

Re-marking should be fast, preserve previous marks for comparison, and clearly show what changed. The system must warn teachers if re-marking will overwrite teacher edits or approved marks.

---

## 3. Goals

1. **Enable flexible re-marking workflows** where teachers can re-run the marking engine on specific questions or entire submissions without re-uploading or re-extracting.

2. **Provide clear comparison** between old and new marks so teachers can see what changed and decide whether to accept the new mark.

3. **Protect teacher edits and approvals** by warning before overwriting them, and providing options to skip or proceed.

4. **Support rubric updates**: When the marking guide is updated, teachers can re-mark to apply the new rubric to existing submissions.

5. **Maintain marking audit trail**: Track that a mark was re-generated, when, and by whom.

6. **Handle failures gracefully**: If re-marking fails, show clear error messages and allow retry.

---

## 4. Core Features

### 4.1 Re-mark Triggers

Teachers can initiate re-marking from multiple places:

#### On the Mark Details Page
- **"Re-mark" button**: Located in the header or near the question.
  - **Re-mark this question**: Re-marks only the selected question.
  - **Re-mark entire submission**: Re-marks all questions in the submission.
- Both options should be available (single-question re-marking for targeted fixes, full-submission re-marking for bulk updates).

#### On the Marks Index
- **Bulk re-mark action**: When multiple submissions are selected, a "Re-mark" option appears in the bulk action menu.
- This re-marks all selected submissions in full (all questions for each submission).

### 4.2 Re-marking Dialog and Confirmation

Before re-marking, a confirmation dialog appears:

```
Re-mark Question 2?

This will send the question to the marking engine again.
Your previous mark (7/10) will be replaced.

[Show previous mark details]
[Previous rationale: "..."]

Continue?
[Cancel] [Re-mark]
```

If the teacher has edited marks or the submission is approved, the dialog shows additional warnings:

```
Re-mark Submission?

This submission has:
- Edited marks (Q1: teacher adjusted from 5 to 7)
- Approved status (will revert to "Needs Review" after re-marking)

Re-marking will generate new marks. Your edits may be overwritten.

Continue?
[Cancel] [Keep my edits] [Re-mark anyway]
```

### 4.3 Re-marking with Previous Edits

If the teacher has edited marks or rationale before re-marking:

#### Option A: "Keep my edits"
- The question is re-marked by the engine.
- The teacher's previously edited mark is preserved (not overwritten).
- The new AI mark is shown alongside for comparison (e.g. "Your mark: 7 | AI suggests: 8").

#### Option B: "Re-mark anyway"
- The question is re-marked by the engine.
- The new AI mark replaces the previous mark (whether it was AI or teacher-edited).
- The previous mark is still visible for comparison.

The dialog should make clear what will happen in each case.

### 4.4 Re-marking Approved Submissions

If the teacher attempts to re-mark an approved submission:

```
Re-mark approved submission?

This submission is approved. Re-marking will:
1. Generate new marks from the marking engine.
2. Revert the submission to "Needs Review" status.
3. Your approval will be cleared (but manual edits will be preserved).

Continue?
[Cancel] [Keep approved] [Re-mark anyway]
```

If the teacher chooses "Keep approved", re-marking does not occur. The approved submission is protected.

### 4.5 Re-marking Process

Once confirmed, the re-marking proceeds:

1. **Queue the job**: The re-mark request is sent to the marking engine queue.
2. **Loading indicator**: The page shows a brief loading state (e.g. "Re-marking... Question 2") while the job is in progress.
3. **Job completion**: The marking engine processes the question and returns the new mark.
4. **Results display**: The page shows the new mark and compares it to the old mark (see 4.6: Comparison).
5. **State update**: If the submission was approved, it reverts to "Needs Review". The teacher is notified.

Re-marking should typically complete within a few seconds (for a single question) to 30 seconds (for a full submission). Long-running jobs should show a progress indicator or estimated time remaining.

### 4.6 Comparison and Previous Mark Reference

After re-marking, the system displays the new mark alongside the previous mark for easy comparison:

#### Single Question
```
Question 2: The Mechanism

Previous mark: 7/10
New mark: 8/10

Previous rationale: "Student identified two key concepts..."
New rationale: "Student identified all three key concepts and explained the mechanism..."

[Accept] [Reject] [Edit]
```

#### Full Submission
A notification bar at the top of the page indicates that some questions have been re-marked:
```
"3 questions were re-marked. Review the changes below."
```

For each re-marked question, the comparison is shown inline (new mark on the right, previous on the left, with a visual highlight for changed questions).

### 4.7 Accept / Reject / Edit New Marks

After seeing the new marks, the teacher can:

#### Accept
- Confirms that the new mark should replace the old mark.
- If multiple questions were re-marked, can accept all at once ("Accept all new marks") or question by question.

#### Reject
- Discards the new mark and reverts to the previous mark.
- The marking engine's suggestion is not stored; only the previous mark is retained.

#### Edit
- Keeps the new mark but makes manual adjustments (e.g. "The AI suggested 8, but I'll mark it as 7 because...").
- Launches the mark editing interface (see `03-mark-editing`) with the new mark pre-filled.

### 4.8 Partial Re-marking Results

If re-marking partially fails (e.g. re-marking 3 questions, but only 2 succeed):

```
Re-mark partially failed.

Successfully re-marked:
- Question 1 (new mark: 6/10)
- Question 2 (new mark: 7/10)

Failed to re-mark:
- Question 3 (reason: Answer extraction uncertain. Please review manually.)

[Accept successful re-marks] [Retry failed] [Cancel]
```

The teacher can accept the successful results, retry the failed ones, or cancel everything.

### 4.9 Rubric Version Tracking

If the marking guide (rubric) was updated after the initial marking, the system could track which version of the rubric was used for each mark:

- **Initial rubric version**: "Rubric v1.0 (uploaded March 15)"
- **Current rubric version**: "Rubric v1.1 (updated March 20)"
- **Suggestion**: "Marks were generated with an earlier version of the rubric. [Re-mark with current rubric]"

This helps teachers understand whether a re-mark is necessary due to rubric changes.

---

## 5. Information Architecture

```
Mark Details Page (Re-mark Sub-feature)
├── Per-Question Block
│   ├── [Question content]
│   ├── Mark Section
│   │   ├── Current mark
│   │   ├── Previous mark (if re-marked)
│   │   └── [Re-mark button or icon]
│   └── Comparison Panel (if re-marked)
│       ├── Old mark / New mark side-by-side
│       ├── Old rationale / New rationale
│       └── [Accept / Reject / Edit buttons]
├── Page-Level Controls
│   ├── "Re-mark submission" button (in header)
│   └── "Re-mark single question" buttons (on each question)
└── Notification Bar
    └── "X questions were re-marked. Review the changes below."

Re-mark Confirmation Dialog
├── Question or submission identifier
├── Warning about edits / approval
├── Previous mark / rationale preview
├── Action options
│   ├── "Keep my edits" (if applicable)
│   ├── "Re-mark anyway"
│   └── "Cancel"
└── [Action buttons]

Re-mark Results
├── Loading indicator (during re-marking)
└── Comparison display (after completion)
    ├── Old mark
    ├── New mark
    ├── Old rationale
    ├── New rationale
    └── [Accept / Reject / Edit]
```

---

## 6. Acceptance Criteria

1. **Re-marking can be triggered** from the mark details page:
   - "Re-mark question" button on individual questions.
   - "Re-mark submission" button for the entire submission.
   - Bulk re-mark action from the marks index.

2. **Confirmation dialog appears before re-marking** showing:
   - The current mark and rationale.
   - Warnings if the submission has teacher edits or is approved.
   - Clear action options (Cancel, Keep edits, Re-mark anyway).

3. **Re-marking queues a marking engine job** and shows a loading indicator while processing.

4. **After re-marking completes**, the new mark and rationale are displayed alongside the previous ones for comparison.

5. **Teacher can accept, reject, or edit the new mark**:
   - "Accept" confirms the new mark.
   - "Reject" discards the new mark and reverts to the previous.
   - "Edit" opens the mark editing interface with the new value pre-filled.

6. **If re-marking fails**, an error message explains the reason (e.g. "Extraction uncertain") and offers retry or manual mark entry options.

7. **Re-marking an approved submission** shows a warning that approval will be cleared and reverts the submission to "Needs Review" status after re-marking.

8. **Partial re-mark failures** are handled gracefully: successful re-marks are shown separately from failed ones, and the teacher can accept, reject, or retry each independently.

9. **Bulk re-mark on multiple submissions** queues jobs for all selected submissions and shows overall progress.

10. **Previous mark is always accessible** after re-marking (shown in comparison view or via "View previous" link) so the teacher understands what changed.

11. **Re-mark is logged** (in the backend) with timestamp, which question/submission was re-marked, and the teacher who triggered it, enabling audit trails.

12. **Keyboard accessibility**: Re-mark buttons and confirmation dialogs are navigable with keyboard.

---

## 7. User Workflow

1. Teacher is reviewing a submission. Q3 has a mark of 5/10 with low confidence.
2. Teacher thinks the extraction may have been poor (the student's handwritten answer was unclear).
3. Teacher reviews the original image and confirms the extraction was incorrect.
4. Teacher clicks "Re-mark" on Q3.
5. A confirmation dialog appears: "Re-mark Question 3? Current mark: 5/10."
6. Teacher clicks "Re-mark".
7. A loading indicator shows "Re-marking... Question 3".
8. After a few seconds, the new mark appears: 8/10.
9. Teacher sees the comparison:
   - Old mark: 5/10 ("Answer unclear, possibly missing key concept")
   - New mark: 8/10 ("Student clearly explained the mechanism with good detail")
10. Teacher reviews the rationale and agrees with the new assessment.
11. Teacher clicks "Accept".
12. The mark is updated to 8/10 and the page closes the comparison view.

---

## Alternative Workflow: Rubric Change

1. Teacher uploads a marking guide (Rubric v1.0) and the marking engine marks all submissions.
2. Teacher and colleagues decide the rubric was too strict on a particular criterion.
3. Teacher updates the rubric and uploads Rubric v1.1.
4. Teacher wants to re-mark all submissions with the new rubric.
5. Teacher opens the marks index and selects all 60 submissions.
6. Teacher clicks bulk "Re-mark".
7. A dialog confirms: "Re-mark 60 submissions with the current rubric? This will replace existing marks."
8. Teacher clicks "Re-mark".
9. A progress bar appears as the marking engine queues and processes all jobs (may take several minutes for large cohorts).
10. Once complete, a notification shows "60 submissions re-marked. Review changes in the marks index."
11. Teacher returns to the marks index and filters by "Changed marks" to see which submissions have new marks.
12. Teacher reviews a few to ensure the new rubric is being applied correctly.
13. Teacher bulk-approves all 60 submissions.

---

## 8. States

### Re-mark Request States

- **Pending**: Re-mark has been requested but not yet queued.
- **Queued**: Job is in the marking engine queue.
- **In progress**: Marking engine is actively processing the question.
- **Completed (success)**: New mark generated successfully. Comparison shown to teacher.
- **Completed (failure)**: Marking engine could not generate a mark. Error message shown.

### Mark Display States (After Re-marking)

- **Previous mark visible**: The old mark is displayed alongside the new mark for comparison.
- **New mark highlighted**: Visual indicator (e.g. colour or border) shows the new mark to draw attention.
- **Accepted**: Teacher has confirmed the new mark. The old mark is no longer highlighted; the new mark becomes the current mark.
- **Rejected**: Teacher has rejected the new mark. The old mark is restored and remains current. The comparison is hidden or shown in history.

### Dialog States

- **Confirmation dialog**: Waiting for teacher to confirm re-marking or cancel.
- **Progress indicator**: Re-marking is in progress.
- **Comparison display**: Results are ready for teacher to accept/reject.
- **Closed**: Teacher has made a decision (accepted, rejected, or cancelled).

---

## 9. Edge Cases and Error Handling

1. **Re-marking fails**:
   - Reason: "Answer extraction is uncertain. Please review the original submission manually and enter a mark."
   - Teacher can either manually enter a mark or retry re-marking (if the extraction was corrected).

2. **Re-marking a question that has been manually edited**:
   - Dialog shows: "This question's mark has been edited by you. Re-marking may overwrite your edits. Continue?"
   - Teacher chooses to keep edits or re-mark anyway.

3. **Network failure during re-marking**:
   - Progress indicator shows: "Re-marking... if this takes longer than 30 seconds, your connection may be slow. [Retry] [Cancel]"
   - Teacher can retry or cancel.

4. **Re-marking multiple questions at once, some succeed and some fail**:
   - See section 4.8: Partial Re-marking Results.
   - Teacher can accept successful results and retry failed ones separately.

5. **Teacher re-marks the same question twice in quick succession**:
   - Second re-mark request overrides the first (or first completes, then second is queued).
   - Only the final result is shown to the teacher.

6. **Re-marking after rubric update but rubric was updated multiple times**:
   - System should use the latest rubric version for re-marking.
   - Optionally, show which rubric version is being used: "Re-marking with Rubric v1.1 (current)".

7. **Bulk re-mark of 100+ submissions**:
   - Show overall progress: "Re-marking: 25/100 completed".
   - Provide an option to cancel the bulk job (though it may not affect already-queued jobs).

---

## 10. Non-Goals

- **Automatic re-marking**: The system does not automatically re-mark submissions when the rubric is updated. Teachers must manually trigger re-marking.
- **A/B comparison of rubrics**: Teachers cannot see side-by-side marks generated with different rubric versions in the UI (though this could be logged in the backend).
- **Selective re-marking of approved submissions**: Teachers cannot re-mark only specific questions within an approved submission without reverting the whole submission's approval.

---

## 11. Dependencies

- **Mark Details Page** (`02-mark-details-page`): Re-mark controls are displayed on the mark details page.
- **Approval Workflow** (`05-approval-and-review-workflow`): Re-marking interacts with approval state (may revert approval).
- **Mark Editing** (`03-mark-editing`): Teachers can edit a re-marked mark after it is generated.
- **Marking Engine**: Backend must support re-marking individual questions or submissions.
- **Extraction Pipeline**: Must have already extracted the submission content for re-marking to work.
- **Rubric Management**: Backend must track rubric versions and support passing the current rubric to the marking engine for re-marking.
- **Design System**: Uses standard dialogs, buttons, loading indicators, and comparison layouts.

---

## 12. Technical Constraints

- **Re-marking latency**: Single-question re-marking should complete within 5–30 seconds (depends on marking engine performance).
- **Bulk re-marking**: Large bulk jobs (100+ submissions) may take several minutes. Progress must be shown, and the page should not freeze.
- **Job queuing**: Re-mark jobs should be queued and processed server-side, not blocking the web interface.
- **Comparison storage**: Previous marks must be stored (not just shown during the comparison) for audit and history purposes.
- **Concurrency**: If multiple teachers are marking the same submission and both trigger re-marking, the system must handle gracefully (e.g. second re-mark is queued after the first completes).

---

## 13. Accessibility & Internationalisation

- **Accessibility**:
  - Re-mark buttons must be clearly labelled ("Re-mark question", "Re-mark submission").
  - Confirmation dialogs must be keyboard-navigable and screen-reader-friendly.
  - Comparison views must clearly indicate which is the old mark and which is the new (not relying on layout alone).
  - Progress indicators must be announced to screen readers.
  - Focus management: after a comparison is displayed, focus should move to the accept/reject buttons for keyboard users.

- **Internationalisation**:
  - All strings (button labels, dialog text, status messages, error messages) must be in translation keys.
  - Localised to British English initially.

---

## 14. Success Metrics

- **Re-mark adoption**: A significant percentage of submissions are re-marked at least once (10%+), indicating that the feature is useful.
- **Re-mark acceptance rate**: A high percentage of re-marks are accepted by teachers (80%+), suggesting that the marking engine improvements are effective.
- **Rubric update impact**: When a rubric is updated, re-marking adoption increases, showing that teachers use re-marking to apply updated rubrics.
- **Error handling**: If re-marking fails, the failure rate is low (<5% of requests), and teachers successfully retry or work around failures.

---

## 15. Future Enhancements

- **Automatic re-marking trigger**: When a rubric is updated, optionally auto-queue re-marking for all submissions (with teacher confirmation).
- **Re-marking suggestions**: System suggests which submissions might benefit from re-marking (e.g. "25 submissions with low confidence marks").
- **Re-mark impact preview**: Before confirming a bulk re-mark, show a preview of how many marks would change.
- **Rubric version comparison**: Show side-by-side how marks would differ under different rubric versions.
- **Re-mark history**: A log showing all re-marks on a submission, with old and new marks, timestamps, and who triggered the re-mark.

---

## 16. Handoff Notes

- **Marking engine integration**: Coordinate with the backend team to ensure the marking engine supports re-marking individual questions and full submissions, and that it accepts a rubric version parameter.
- **Approval reversion**: When a re-marked submission is approved, confirm with the approval workflow feature that approval should be reverted automatically, and how state transitions should be handled.
- **Comparison display**: The comparison view is critical to helping teachers understand what changed. Invest in clear visual design here.
- **Error messages**: Be specific in error messages (e.g. "Extraction uncertain because of handwriting quality" rather than generic "Marking failed").
- **Bulk re-marking performance**: For large cohorts (100+ submissions), test that bulk re-marking doesn't cause performance issues or long blocking times. Use background job queuing and progress streaming if needed.
- **Marking engine reliability**: Re-marking relies on the marking engine being stable and performant. Ensure adequate monitoring and fallback mechanisms if the engine is slow or unavailable.

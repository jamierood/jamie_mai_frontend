# Mark Editing

## 1. Metadata

| Property | Value |
|----------|-------|
| Feature ID | `mark-editing` |
| Product Area | Review & Mark Details Workspace |
| Audience | Teachers |
| Status | Baseline Brief |
| Priority | High |
| Screen Brief Ref | `07-review-and-mark-details-screens` |
| Related Features | `02-mark-details-page`, `03-mark-editing` |
| Date Created | 2026-03-31 |

---

## 2. Overview

Mark Editing allows teachers to adjust marks, edit AI-generated rationale, and add custom feedback directly within the mark details page, using fast, lightweight inline editing patterns. Teachers should not need to open modals or leave the page to make changes.

Edits must save reliably (either auto-saved or explicitly saved), and the system must preserve an implicit record of what was changed. The editing experience should feel responsive, low-friction, and encourage teachers to review and refine marks confidently.

---

## 3. Goals

1. **Enable fast, inline mark adjustments** without modal dialogs or page reloads, supporting the speed required for teachers working through large marking queues.

2. **Support editing of marks, rationale, and feedback** as three distinct, editable elements, with clear visual separation between AI-generated and teacher-edited content.

3. **Provide clear feedback** on what has been changed and whether changes have been saved, building confidence in the edit experience.

4. **Preserve edit history implicitly** through change tracking, allowing future audit or undo features without requiring explicit version management in the UI.

5. **Handle edge cases gracefully**: prevent invalid marks, warn when re-marking might overwrite edits, and recover from save failures.

6. **Support both auto-save and explicit-save workflows**, depending on teacher preference and product design choice (to be made in screen brief).

---

## 4. Core Features

### 4.1 Mark Value Editing

Teachers can edit the awarded mark for any question by:

- **Clicking the mark value** in the mark details block, or clicking an "Edit" affordance next to the mark.
- **A number input field appears**, pre-filled with the current mark value.
- **The input accepts only valid numerical values** (0 to the question's maximum possible mark).
- **Validation feedback**: If the teacher enters an invalid value (e.g. negative, above maximum, non-numeric), a clear error message appears: "Mark must be between 0 and [max]".
- **Pressing Enter** or moving focus away (blur) confirms the edit and saves the change.
- **Pressing Escape** cancels the edit and reverts to the previous value.

The mark input should be large and easy to click/tap, with clear visual focus state.

### 4.2 Rationale Editing

Teachers can edit the AI-generated rationale (the explanation for the mark):

- **Clicking the rationale block** or clicking an "Edit" affordance enters edit mode.
- **A text area appears**, pre-filled with the current rationale.
- **The text area is large enough for brief text (typically 1–5 sentences)** but should not be overwhelming.
- **Basic formatting options** (optional): bold, italic, bullet points. These should be simple toolbar buttons or markdown-style shortcuts, not a complex editor.
- **Save on blur or explicit save**: Pressing Enter+Ctrl (or Cmd on Mac) or clicking a "Save" button confirms the edit.
- **Pressing Escape** cancels the edit and reverts to the previous rationale.
- **Character count or length hint** (optional): Show a light indicator like "200 characters" to help teachers write concisely.

Rationale edits should feel lightweight; avoid opening a modal or full-page editor.

### 4.3 Teacher Feedback Editing

Teachers can add or edit custom feedback comments for each question:

- **If no feedback exists**: A placeholder like "Add feedback for the student" invites input.
- **Clicking the feedback area** enters edit mode.
- **A text area appears** for the teacher to type or paste feedback.
- **Feedback can include multiple lines** and should support basic formatting (optional).
- **Save on blur or explicit save**: Same as rationale (Ctrl+Enter or Save button).
- **Pressing Escape** cancels and reverts.

Feedback should be visually distinct from the AI rationale (e.g. different background colour, icon, or label).

### 4.4 Visual Change Tracking

Once a field is edited by the teacher, the system should indicate the change visually:

- **Edited marks**: The mark value is highlighted (e.g. blue background or border) to show it differs from the AI suggestion. Optionally, show the original AI suggestion alongside: "Marked as 7 (AI suggested 5)".
- **Edited rationale**: The edited text is styled differently from the original (e.g. different background, italic text, or a "Edited by teacher" label).
- **Custom feedback**: Inherently different from AI rationale (already visually separate by design).

Visual change tracking helps teachers understand what they have modified and supports review before approval.

### 4.5 Save Mechanisms

The product should choose one of the following save strategies (to be specified in the screen brief):

#### Option A: Auto-Save

- Edits are saved automatically after a brief delay (e.g. 1–2 seconds) when the teacher stops typing or leaves the field.
- A brief visual indicator (e.g. "Saving..." or a small checkmark) appears during save.
- If save fails, an error message appears with a "Retry" button.
- Unsaved edits are clearly indicated (e.g. by a visual badge on the question or page).

#### Option B: Explicit Save

- Edits are held locally in the form until the teacher clicks a "Save changes" button.
- A "Save changes" button appears only when there are unsaved edits.
- Clicking "Save changes" sends all pending edits to the server at once.
- A confirmation message ("Changes saved") appears after successful save.
- If the teacher navigates away with unsaved edits, a confirmation dialog appears: "You have unsaved changes. Leave anyway?"

Auto-save is recommended for better UX and speed, but the choice depends on product philosophy and reliability requirements.

### 4.6 Unsaved Changes Handling

Regardless of save mechanism, the following must be true:

- **Unsaved edits are not lost** if the teacher navigates to another question (edits remain in the form).
- **Unsaved edits are warned about** if the teacher tries to leave the page or submission (via browser dialog or custom modal).
- **All edits for a question are saved together** (mark, rationale, feedback) to avoid inconsistency.

### 4.7 Original Mark Reference

When the teacher edits a mark, the system should make the original AI-generated mark visible for reference:

- **Show "AI suggested: X"** next to the new mark, or
- **Show a tooltip**: "Original AI mark: 5", or
- **Show before/after clearly**: "Changed from 5 to 7".

This helps teachers understand what the AI recommended and why they changed it, supporting accountability.

### 4.8 Re-marking Protection

If the teacher has edited marks and then triggers a re-marking action:

- **Warn the teacher**: "Re-marking will generate new marks from the marking engine. Your edits to [questions] will be overwritten. Continue?"
- **Offer options**:
  - "Replace all marks" (re-marking overwrites all marks).
  - "Keep my edits" (re-marking only marks currently unmarked questions).
  - "Cancel" (do not re-mark).

This prevents accidental loss of careful teacher edits.

### 4.9 Field Validation

- **Mark value**: Must be a non-negative integer or decimal (depending on rubric) and must not exceed the question's maximum mark. Validation occurs on blur or on save.
- **Rationale and feedback**: No validation required (any text is acceptable). Optional length limit (e.g. max 1000 characters) can be enforced with clear user feedback.
- **Missing mark**: If a teacher tries to approve a question without a mark, warn: "Question Q2 has no mark. Mark it before approving, or skip this question?"

---

## 5. Information Architecture

```
Mark Details Page (Mark Editing Sub-feature)
├── Per-Question Block
│   ├── Question Identifier
│   ├── Mark Section (Editable)
│   │   ├── Current mark (clickable / editable)
│   │   ├── Out of max
│   │   ├── Original AI suggestion (reference)
│   │   └── Edit affordance
│   ├── Confidence / Warning Indicators
│   ├── AI Rationale Section (Editable)
│   │   ├── Rationale text (clickable / editable)
│   │   ├── "AI Rationale" label
│   │   └── Edit affordance
│   ├── Teacher Feedback Section (Editable)
│   │   ├── Feedback text (or placeholder)
│   │   ├── "Teacher Feedback" label
│   │   └── Edit affordance
│   └── Save / Cancel Controls (if using explicit save)
└── Page-Level Controls
    ├── Save All Changes button (if using explicit save)
    ├── Unsaved changes indicator (if applicable)
    └── Save status / confirmation message
```

---

## 6. Acceptance Criteria

1. **Mark editing**: Teachers can click a mark to enter edit mode, modify the value, and save it. The input validates that the mark is within the allowed range (0 to max for the question). Visual feedback confirms the change (e.g. the mark is highlighted or styled differently).

2. **Rationale editing**: Teachers can click the AI rationale to enter edit mode and revise the text. The edited rationale is saved and displayed with clear indication that it was edited by the teacher.

3. **Teacher feedback editing**: Teachers can add or edit custom feedback comments for each question. Feedback is visually distinct from the AI rationale (different colour, label, or layout). Feedback can be edited multiple times without confusion.

4. **Visual change tracking**: Once a mark or rationale is edited by the teacher, it is styled or labelled to distinguish it from the original AI output. Optionally, the original AI value is shown alongside or accessible.

5. **Save reliability**: Edits are saved successfully (auto-save or explicit save). If a save fails, an error message appears with a retry mechanism. Edits are not lost if the save fails initially.

6. **Unsaved changes warning**: If the teacher attempts to navigate away from the page or submission with unsaved edits, a clear warning or confirmation dialog appears: "You have unsaved changes. Leave anyway?" or "Changes will be lost if you leave without saving."

7. **Re-marking protection**: If the teacher has edited marks and triggers re-marking, a warning dialog appears: "Re-marking will replace your edits to these questions. Continue?" with options to proceed, skip, or cancel.

8. **Mark field validation**: The mark input only accepts valid numerical values within the allowed range. Entering an invalid value (e.g. 25 when max is 10, or "abc") shows an error: "Mark must be between 0 and [max]".

9. **Feedback and rationale have no length validation** (or a generous limit with clear feedback if a limit is enforced). Teachers should not be frustrated by artificial constraints.

10. **Original mark reference**: When a mark is edited, the original AI-suggested mark is visible or accessible (shown as "AI suggested: X" or similar) to help teachers understand what changed and why.

11. **Multi-field edits are coordinated**: If a teacher edits mark and rationale for the same question, both changes are saved together in a single action (auto-save or one click of "Save").

---

## 7. User Workflow

1. Teacher is on the mark details page, reviewing Q2.
2. Teacher sees "Mark: 5/10" and the AI rationale: "Answer identified two key concepts but missed the mechanism explanation."
3. Teacher thinks the answer actually deserves 7 because the student showed good understanding despite the omission.
4. Teacher clicks the mark value (5).
5. An input field appears pre-filled with "5". Teacher changes it to "7" and presses Enter.
6. The mark updates to "7" with a blue highlight and shows "AI suggested: 5" below it.
7. Teacher clicks the rationale to edit it.
8. A text area appears. Teacher adds clarification: "Student identified two key concepts and showed good understanding. Minor deduction for missing mechanism explanation."
9. Teacher presses Ctrl+Enter (or clicks Save) to confirm the rationale edit.
10. The rationale updates and is styled to show it was edited.
11. Teacher adds teacher feedback: "Good work! Next time, ensure you explain the mechanism as well."
12. All edits are auto-saved (or teacher clicks "Save changes" if using explicit save).
13. Teacher navigates to Q3, and the Q2 edits are preserved.

---

## 8. States

### Field States (for each editable field)

- **View mode**: Field is read-only; clicking enters edit mode.
- **Edit mode**: Input or textarea is active and focused; teacher can type changes.
- **Unsaved (after edit)**: Field has been changed but not yet saved (visual indicator if using explicit save).
- **Saving**: Change is being sent to the server (brief visual feedback, e.g. "Saving...").
- **Saved**: Change has been successfully persisted (confirmation checkmark or brief message).
- **Error**: Save failed (error message with retry option).

### Page-Level States

- **No unsaved changes**: All edits have been saved. "Save changes" button (if using explicit save) is not visible.
- **Unsaved changes present**: Teacher has made edits that are not yet saved. Visual indicator on button or banner.
- **Saving all**: All pending edits are being sent to the server.
- **All saved**: Confirmation message: "All changes saved."

---

## 9. Edge Cases and Error Handling

1. **Invalid mark input**:
   - Teacher enters "abc" → Error message: "Mark must be a number."
   - Teacher enters "25" when max is 10 → Error message: "Mark must be between 0 and 10."
   - Teacher leaves field blank → Error message: "Mark is required." (or auto-revert to previous value).

2. **Rationale or feedback too long**:
   - If a length limit is enforced (e.g. max 1000 characters), show a warning as the teacher types: "250 characters remaining." and prevent submission if limit is exceeded.
   - Preferably, no limit or a very generous limit (5000+ characters) to avoid frustrating teachers.

3. **Save failure**:
   - Network timeout: Show error message: "Failed to save changes. Please check your connection and try again." with a "Retry" button.
   - Server error (e.g. 500): Show error message: "An error occurred while saving. Please try again later." Do not lose the unsaved edit.
   - Concurrency conflict (teacher and another process both edited): Show message: "This submission was updated by another user. Your changes may have been overwritten. Refresh?" (unlikely in single-user scenario, but good to plan for).

4. **Re-mark conflicts**:
   - Teacher edits mark for Q1 to 8.
   - Teacher clicks "Re-mark submission".
   - Warning appears: "Re-marking will overwrite your edits to Q1 (currently 8). Continue?" with options to "Replace all", "Keep my edits", or "Cancel".

5. **Navigation away with unsaved edits**:
   - Teacher clicks Next Submission while unsaved edits are pending.
   - Dialog appears: "You have unsaved changes on this submission. Do you want to save them before leaving?" with "Save and leave", "Leave without saving", "Cancel".

6. **Very large marks or decimal marks**:
   - If marks can be decimals (e.g. 7.5), the input should accept decimals and display them correctly.
   - If marks are always integers, only accept integers.
   - The acceptable range should be documented and validated.

7. **Read-only or locked marks**:
   - If a submission is approved, marks may be locked from re-marking but still editable by the teacher manually. Clicking to edit a locked mark should be allowed, but show a note: "This submission is approved. Editing will not affect approval status."

---

## 10. Non-Goals

- **Rich text editing**: Complex formatting (tables, embedded images, custom fonts) is out of scope. Basic text and optional markdown are sufficient.
- **Version history UI**: Teachers should not need to manually see or revert to previous versions; the system tracks changes implicitly for future audit features, but does not expose a version picker in the UI.
- **Comments/threading**: Collaborative comments or teacher-to-teacher notes on marks are out of scope for this brief.
- **Bulk editing**: Editing marks for multiple questions at once is out of scope; edits are per-question.

---

## 11. Dependencies

- **Mark Details Page** (`02-mark-details-page`): Mark editing is a sub-feature of the mark details page.
- **Approval Workflow** (`05-approval-and-review-workflow`): Approval state may restrict editing (e.g. approved marks can still be edited by teacher but not by re-marking).
- **Re-marking Feature** (`06-re-mark-and-regeneration-actions`): Conflict handling between teacher edits and re-marking.
- **Persistence layer**: A reliable backend to save edits (Supabase).
- **Design System**: Uses standard inputs, buttons, icons, and visual feedback components.

---

## 12. Technical Constraints

- **Save latency**: Auto-save must complete within 2 seconds of last keystroke. Explicit save must complete within 1 second.
- **Form state management**: Unsaved edits must be held in local state (React state or form library) until save is confirmed. Must not be lost on page navigation (use beforeunload or route guards if needed).
- **Validation**: Validation must occur on blur and on save. Mark validation is required; text validation is optional (length limit if enforced).
- **Concurrency handling**: The system should assume that a submission's marks may be updated by re-marking jobs while the teacher is viewing. If a re-marking job completes while the teacher is editing, handle gracefully (warn the teacher, preserve their edits, or refresh the page with a prompt).

---

## 13. Accessibility & Internationalisation

- **Accessibility**:
  - All inputs must be properly labelled (using `<label>` or ARIA labels).
  - Focus states must be clear (visible focus ring).
  - Error messages must be associated with the inputs they describe (using `aria-describedby` if needed).
  - "Save" buttons and affordances must be keyboard-accessible (Enter to confirm, Escape to cancel).
  - Screen readers must announce when a field is in edit mode and when changes are saved.

- **Internationalisation**:
  - All strings (labels, error messages, confirmations, "Saving..." message, success messages) must be in translation keys.
  - Localised to British English initially.

---

## 14. Success Metrics

- **Edit speed**: Teachers can edit a mark in under 5 seconds (click, change, save).
- **Error recovery**: If a save fails, teachers can retry and succeed within 3 additional seconds.
- **Confidence in edits**: No reports of lost edits or confusion about what was saved.
- **Usage patterns**: A high percentage of marks are edited by teachers (indicating that teachers are confidently refining AI marks), and feedback is commonly added (indicating engagement with the feature).

---

## 15. Future Enhancements

- **Undo / redo**: Teacher can undo or redo individual edits (Ctrl+Z, Ctrl+Shift+Z).
- **Edit history**: A sidebar or log showing all changes made to a submission, with timestamps and who made each change (useful for future collaborative marking).
- **Suggested edits**: System could suggest edits based on patterns (e.g. "Teachers usually adjust this question by +/- 2 marks"; "This feedback is unusually long for this type of answer").
- **AI rationale improvement**: System could offer alternative rationales if the teacher's manual edits suggest the original rationale was poor.

---

## 16. Handoff Notes

- **Auto-save vs explicit save**: The screen brief should clarify which save strategy is preferred. Auto-save provides better UX (faster, less friction) but requires robust error handling. Explicit save gives teachers more control but requires an extra action (click "Save changes").
- **Change tracking**: Implement change tracking in the backend (who edited what, when) even if not exposed in the UI. This enables future audit features and helps debug issues.
- **Mark validation rules**: Clarify whether marks are always integers or can be decimals. Update validation rules accordingly.
- **Re-mark workflow coordination**: Work closely with the re-marking feature (`06-re-mark-and-regeneration-actions`) to ensure the conflict warning and resolution are clear and reliable.
- **Form state library**: Consider using a form state management library (e.g. React Hook Form, Formik) to simplify unsaved changes tracking and validation.

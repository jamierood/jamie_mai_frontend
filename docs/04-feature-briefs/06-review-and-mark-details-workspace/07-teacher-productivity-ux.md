# Teacher Productivity UX

## 1. Metadata

| Property | Value |
|----------|-------|
| Feature ID | `teacher-productivity-ux` |
| Product Area | Review & Mark Details Workspace |
| Audience | Teachers |
| Status | Baseline Brief |
| Priority | Medium |
| Screen Brief Ref | `07-review-and-mark-details-screens` |
| Related Features | `01-marks-and-submissions-index`, `02-mark-details-page`, `04-question-navigation-and-context` |
| Date Created | 2026-03-31 |

---

## 2. Overview

Teacher Productivity UX comprises a suite of lightweight, quality-of-life features that help teachers work faster through their marking queue without losing control or accuracy. These are not major features but rather thoughtful UX patterns:

- Keyboard shortcuts for common actions.
- Batch approval and re-mark actions.
- Quick-edit patterns (inline, fast, low-modal).
- Progress visibility and estimated time remaining.
- Focus mode or distraction-free view.
- Smart defaults and progressive disclosure.

Together, these features help teachers feel in control, move quickly, and stay focused on marking. The goal is not to rush teachers into careless work, but to remove friction so careful teachers can work at their natural pace.

---

## 3. Goals

1. **Reduce time per submission** through keyboard shortcuts, quick-edit patterns, and batch actions, without sacrificing accuracy or review quality.

2. **Provide clear progress and time estimates** so teachers can plan their time and see progress as they work through a queue.

3. **Enable focus and minimise distractions** through optional focus mode and clear information hierarchy.

4. **Support power users** with keyboard shortcuts and advanced patterns while remaining accessible to casual users.

5. **Build confidence and momentum** by making the marking experience feel fast, responsive, and rewarding.

6. **Avoid cognitive overload** by progressively revealing advanced options and keeping the primary UX clean.

---

## 4. Core Features

### 4.1 Keyboard Shortcuts for Common Actions

Teachers can use keyboard shortcuts to speed up common workflows:

#### Question and Submission Navigation
- **Arrow Up / Arrow Down**: Move between questions.
- **Ctrl+Left / Ctrl+Right** (or Cmd on Mac): Previous / Next submission.
- **Home / End**: First / Last question.
- **Ctrl+Home / Ctrl+End**: First / Last submission in the batch.

#### Mark Editing
- **Enter** (when focus is on a mark field): Save the mark.
- **Escape**: Cancel mark edit and revert.
- **Tab**: Move between mark fields (forward), Shift+Tab (backward).

#### Approval and Actions
- **Ctrl+A** (or Cmd+A on Mac): Approve current submission.
- **Ctrl+R** (or Cmd+R on Mac): Re-mark current submission or question.
- **Ctrl+M** (or Cmd+M on Mac): Mark as reviewed (if in Needs Review state).

#### General
- **?** : Open keyboard shortcut reference / help menu.
- **Ctrl+/**: Toggle focus mode.

**Note**: Shortcuts should not conflict with browser defaults. If a conflict exists, provide an alternative shortcut and clearly document it.

### 4.2 Keyboard Shortcut Discovery and Help

Teachers discover shortcuts through:

- **Help menu or button**: A `?` icon in the header opens a modal or popover showing all available keyboard shortcuts, grouped by category (Navigation, Editing, Approval, etc.).
- **Tooltip hints**: When hovering over a button (e.g. "Approve" button), the tooltip can show the keyboard shortcut: "Approve (Ctrl+A)".
- **Onboarding**: First-time users may see a brief tutorial or tip highlighting the most useful shortcuts (optional).
- **Settings**: Advanced users can optionally disable or rebind shortcuts if they conflict with their system or browser setup (future enhancement).

### 4.3 Batch Approval and Re-mark Actions

On the marks index and mark details page:

#### Bulk Approve
- **Select multiple submissions**: Use checkboxes on the marks index.
- **Approve all selected**: One-click bulk approval.
- **Shortcut**: Ctrl+A (when multiple submissions are selected) to approve all at once.

#### Bulk Re-mark
- **Select multiple submissions**: Use checkboxes.
- **Re-mark all selected**: One-click bulk re-mark, with a single confirmation dialog.
- **Progress bar**: Shows re-marking progress for large cohorts.

These batch actions should be discoverable (e.g. "Approve 12 selected" button appears only when submissions are selected) and should require confirmation to prevent accidents.

### 4.4 Progress and Time Tracking

Visible throughout the marking workflow:

#### On the Marks Index
- **Progress bar or summary**: "Marked: 45/60 | Reviewed: 30/45 | Approved: 20/30"
  - Shows at a glance how many submissions are in each state.
  - Links or filters can focus on the next action (e.g. "Approve 10 remaining").

#### On the Mark Details Page
- **Question progress**: "Question 3 of 10" clearly visible in the header.
- **Submission progress in index context**: If returning to the index, the current position and total count is remembered (e.g. "You were viewing submission 3 of 60").

#### Estimated Time Remaining (Optional)
- **If available**: "Estimated time remaining: 2 hours 15 minutes" based on historical marking speed.
- **Update in real-time**: As the teacher moves through submissions, the estimate updates.
- **Confidence**: Only show the estimate if it is reasonably accurate (e.g. based on at least 5+ previously marked submissions).

This feature should be optional and not add anxiety; a teacher who prefers not to see time estimates can disable it (future setting).

### 4.5 Quick-Edit Patterns

Mark editing should feel lightweight and fast:

#### Inline Editing (Default)
- Click a mark → input field appears → type → press Enter or blur → saved.
- No modal dialogs. Changes are saved automatically or with a simple Ctrl+Enter.
- Error messages appear inline (e.g. "Mark must be between 0 and 10").

#### Feedback Quick-Add
- If no feedback exists: Placeholder text "Add feedback (Ctrl+F)" invites click-to-add.
- Clicking the feedback area opens a text input directly (not a modal).
- Teachers can add brief feedback and move on quickly.

#### Rationale Quick-Review
- AI rationale is shown in a clean block. Teachers can click to read the full text or skip if it looks reasonable.
- No need to click "edit" unless changing it; good rationale is ready to go.

### 4.6 Focus Mode

An optional distraction-free view:

- **Toggle button**: "Focus mode" toggle in the header (or activated via Ctrl+/ shortcut).
- **What it hides**:
  - Sidebar navigation (question list) is hidden, but can be re-shown with arrow keys or sidebar toggle.
  - Index header is minimised or hidden.
  - Approval buttons are hidden or moved off-screen unless needed.
- **What remains**:
  - Submission content (the primary view).
  - Current mark and rationale.
  - Question progress ("Q3 of 10").
  - Essential navigation buttons (Previous/Next, back to index).

- **Purpose**: For teachers who want to focus deeply on marking without UI clutter.
- **Accessibility**: Focus mode should not disable the sidebar entirely; it should be hideable/showable, not removable.

### 4.7 Smart Defaults and Progressive Disclosure

Simplify the primary UX by deferring advanced options:

#### Mark Details Page
- **Primary view**: Submission content + question marks + rationale + feedback.
- **Secondary (collapsible)**: Confidence badges, extraction warnings, edit history, previous marks (if re-marked).
  - Shown by default but can be minimised to reduce clutter.
  - Advanced teachers can expand these; casual teachers skip them.

#### Approval Workflow
- **Default action**: "Approve" button is prominent; "Mark as reviewed" is secondary.
  - Most teachers will approve directly.
  - Option to review-only is available but not blocking.

#### Re-marking
- **Simple case**: "Re-mark this question" appears next to the question.
- **Advanced case**: Bulk re-mark, keep-edits options are available but not required for basic use.

### 4.8 Submission Status Badges and Quick Filters

On the marks index, teachers can quickly filter and sort to focus on high-value work:

#### Status Badges
- Each submission shows its status (Needs Review, Reviewed, Approved) as a colour-coded badge.
- Teachers can click a badge to filter by that status.

#### Quick Filters
- One-click filters: "Needs Review", "Low marks", "Low confidence" appear as buttons near the search.
- Teachers can quickly focus on high-priority submissions without complex filter UI.

#### Sort by Progress
- Sort submissions by marking completion ("Least marked first") to batch-process similar-difficulty work.

### 4.9 Marking Session Context and State Persistence

The marking experience should feel continuous across sessions:

#### Session State
- **Remember position**: When a teacher closes the page and returns, they are returned to the same submission and question they were viewing.
- **Remember filters and sort**: The marks index remembers the teacher's last filter and sort choices.

#### Auto-save
- **Unsaved edits are auto-saved** after a brief delay (1–2 seconds).
- A brief visual indicator ("Saved" checkmark or brief toast) confirms successful save.
- If save fails, the teacher is notified and can retry.

### 4.10 Submission Navigation Shortcuts

Quick jumps to specific submissions:

#### Jump to Unreviewed
- **Button or shortcut**: "Jump to next unreviewed submission" (available on marks index).
- **Shortcut**: Ctrl+N (next unreviewed, or similar).

#### Jump to Low Confidence
- **Button**: "Jump to next low-confidence question".
- Useful for focused review of risky marks.

#### Jump to Unapproved
- **Shortcut**: Ctrl+U (next unapproved submission).

#### Search Within Queue
- **Ctrl+F in marks index**: Search for a specific student to jump directly to their submission.

### 4.11 Estimated Marking Time per Submission

As teachers mark, the system learns their speed:

#### Time-per-submission estimate
- After marking 5+ submissions, display an estimate: "Average: 2.5 min per submission"
- On the mark details page, show: "This submission has 5 questions. Estimated time: 2 min 30 sec."
- This helps teachers gauge their pace and plan breaks.

**Caution**: Estimates should not create pressure or anxiety. They should be optional and can be hidden in settings.

---

## 5. Information Architecture

```
Mark Details Page (Productivity UX Enhancements)
├── Header
│   ├── Student Name / ID
│   ├── Question Progress (e.g. "Q3 of 10")
│   ├── Estimated Time Remaining (optional)
│   ├── Focus Mode Toggle
│   └── Help / Keyboard Shortcuts Button (?)
├── Main Content
│   ├── [Full submission view as normal]
│   └── [Inline editing, quick-add patterns]
├── Footer (optional)
│   ├── Time spent on this submission
│   └── Estimated remaining time

Marks Index (Productivity UX Enhancements)
├── Quick Filters
│   ├── "Needs Review"
│   ├── "Low Confidence"
│   ├── "Unapproved"
│   └── [Custom saved filters - future]
├── Progress Summary
│   ├── "Marked: 45/60"
│   ├── "Reviewed: 30/45"
│   ├── "Approved: 20/30"
│   └── "Time spent: 45 min | Estimated remaining: 30 min"
├── Submission List
│   └── [Status badges, quick-action buttons]
└── Batch Action Menu
    ├── "Approve all selected"
    ├── "Re-mark all selected"
    └── [Other actions]

Keyboard Shortcut Reference
├── Navigation Shortcuts
├── Editing Shortcuts
├── Approval Shortcuts
└── General Shortcuts
```

---

## 6. Acceptance Criteria

1. **Keyboard shortcuts are implemented** for the primary actions listed in 4.1 (navigation, mark editing, approval, general).

2. **Shortcut reference / help is discoverable** via `?` button in the header or keyboard shortcut modal. Shortcuts are grouped by category and include descriptions.

3. **Batch approval and re-mark actions** are available on the marks index when multiple submissions are selected. A single button or menu option performs the action on all selected submissions at once.

4. **Progress indicators** are visible on both the marks index and mark details page:
   - Marks index: "Marked: 45/60 | Reviewed: 30/45 | Approved: 20/30"
   - Mark details: "Question 3 of 10"

5. **Estimated time remaining** (if implemented) is shown on the marks index and mark details page, based on historical marking speed. The estimate updates as the teacher progresses.

6. **Inline editing** is the default pattern: clicking a mark or feedback field opens an input directly, not a modal. Changes are saved via Enter, blur, or Ctrl+Enter (depending on design choice).

7. **Focus mode** can be toggled via button or Ctrl+/ shortcut. When enabled, non-essential UI elements are hidden (sidebar, secondary controls), and essential navigation remains. Focus mode can be disabled to show the full UI again.

8. **Quick filters** are available on the marks index: one-click buttons to filter by "Needs Review", "Low confidence", etc., without opening a complex filter menu.

9. **Session state is preserved**: Closing and reopening the page returns the teacher to the same submission and question. Filter and sort choices on the marks index are remembered.

10. **Auto-save is implemented**: Edits (marks, feedback, rationale) are auto-saved after 1–2 seconds of inactivity. A brief visual indicator confirms successful save or shows an error if save fails.

11. **Smart progressive disclosure**: Advanced options (edit history, confidence badges, extraction warnings) are available but not cluttering the primary view. Teachers can expand these if needed.

12. **Keyboard accessibility**: All shortcuts and actions are keyboard-navigable. Shortcuts do not conflict with browser defaults or text input (e.g. arrow keys in a textarea should move the cursor, not navigate questions).

---

## 7. User Workflow

1. Teacher opens the marks index. A summary shows "Marked: 45/60 | Reviewed: 30/45 | Approved: 20/30" and "Estimated remaining: 45 min".
2. Teacher sees quick filter buttons: "Needs Review (15)", "Low confidence (8)", "Unapproved (25)".
3. Teacher clicks "Needs Review" to focus on the 15 submissions that need attention.
4. Teacher clicks the first submission and lands on the mark details page.
5. The page shows "Question 1 of 8" and "Estimated time: 2 min" based on the teacher's average.
6. Teacher reviews Q1 and uses arrow down key to move to Q2 (no clicking needed).
7. Teacher spots a mark with low confidence. The confidence badge is visible with a small warning icon.
8. Teacher clicks the low-confidence mark (7/10) and quickly edits it to 8. Presses Enter to save.
9. The mark is auto-saved, and a brief "Saved" indicator confirms it.
10. Teacher uses Ctrl+A to approve the submission (instead of finding the Approve button).
11. The page jumps to the next submission via Ctrl+Right (or teacher clicks Next).
12. Teacher repeats the workflow, using keyboard shortcuts to move fast.
13. After 45 minutes, the teacher has marked and approved all 60 submissions.

---

## 8. States

### Keyboard Shortcut Discovery States

- **Not shown**: Shortcuts are available but not actively promoted (minimalist approach).
- **Help menu open**: Teacher clicks `?` to see all available shortcuts.
- **Tooltip visible**: Hovering over a button shows the keyboard shortcut in a tooltip.
- **Learning**: First-time user sees brief tutorial or tips (optional, one-time).

### Focus Mode States

- **Normal**: All UI elements are visible (sidebar, controls, headers).
- **Focus**: Sidebar and secondary controls are hidden. Essential navigation and marking content remain.

### Progress State

- **Loading**: Teacher is moving between submissions. Progress indicator shows "Loading next submission..."
- **Marking**: Teacher is actively viewing and marking a submission.
- **Saving**: An edit is being auto-saved. Brief spinner or indicator shows "Saving...".
- **Saved**: Edit has been saved successfully. Brief checkmark or "Saved" message appears.

---

## 9. Edge Cases and Error Handling

1. **Keyboard shortcut conflicts**:
   - A browser extension or OS setting conflicts with a shortcut.
   - **Solution**: Provide alternative shortcuts or allow rebinding (future enhancement).

2. **Time estimate inaccuracy**:
   - Estimate says 2 minutes, but teacher takes 10 minutes on a complex submission.
   - **Solution**: Estimate updates as the teacher works through more submissions. Show confidence level in the estimate ("Estimated: 2 min (low confidence)").

3. **Auto-save failure**:
   - Network is slow or server is unavailable; auto-save fails.
   - **Solution**: Show error message "Failed to save. [Retry]" and preserve unsaved edits in the form.

4. **Focus mode on mobile**:
   - Mobile view already has limited space; focus mode may be unnecessary or change the layout minimally.
   - **Solution**: On mobile, focus mode might collapse the sidebar (if it is visible) or hide the header, but core content remains visible.

5. **Keyboard shortcut while typing**:
   - Teacher is typing feedback in a textarea and accidentally presses Ctrl+A.
   - **Expected**: Ctrl+A in a textarea selects all text in the textarea, not the submission (browser default).
   - **Check**: The application must not override this browser default behaviour.

6. **Batch approval with mixed states**:
   - Teacher selects 10 submissions, but 5 are already approved.
   - **Solution**: Bulk approve action shows "Approve 5 submissions? (5 are already approved and will be skipped.)"

---

## 10. Non-Goals

- **AI-powered shortcuts**: Detecting which action the teacher is about to take and offering shortcuts is out of scope.
- **Gamification**: Points, badges, or leaderboards for marking speed are out of scope.
- **Forced pace**: Warnings or pressures to speed up marking are out of scope. The feature should *enable* speed, not *force* it.
- **Complex customisation**: While shortcuts can be rebindable in future versions, complex customisation UI is out of scope for this brief.
- **Automatic re-marking during marking**: Suggesting when to re-mark during the marking workflow is out of scope (teachers can manually trigger re-marks).

---

## 11. Dependencies

- **Marks Index** (`01-marks-and-submissions-index`): Batch actions and quick filters depend on the index view.
- **Mark Details Page** (`02-mark-details-page`): Inline editing and focus mode are implemented on the mark details page.
- **Question Navigation** (`04-question-navigation-and-context`): Navigation shortcuts depend on the question navigation feature.
- **Approval Workflow** (`05-approval-and-review-workflow`): Approval shortcuts depend on the approval workflow.
- **Design System**: Uses standard buttons, toasts, tooltips, and focus indicators.

---

## 12. Technical Constraints

- **Keyboard event handling**: Must carefully distinguish between shortcuts (e.g. Ctrl+A for approve) and text input context (e.g. Ctrl+A in a textarea to select all). Use `activeElement` checks and event target inspection.
- **Auto-save reliability**: Must save changes within 2 seconds and reliably persist them. Network errors must be handled gracefully.
- **Session state**: Browser sessionStorage or localStorage (with encryption if sensitive) must be used to remember the teacher's position and filters. Clear on logout or session end.
- **Progress calculation**: Estimates based on historical data must be calculated server-side or in a worker thread to avoid blocking the UI.

---

## 13. Accessibility & Internationalisation

- **Accessibility**:
  - Keyboard shortcuts must be clearly labelled and discoverable (via help menu).
  - Shortcuts must not conflict with browser or OS defaults, or provide alternatives.
  - Focus mode must not hide essential navigation; the sidebar should be toggleable, not removed.
  - Visual indicators (saved state, error state) must have text alternatives or ARIA labels.
  - Progress indicators and time estimates must be announced to screen readers.

- **Internationalisation**:
  - All strings (button labels, shortcut labels, help text, progress messages) must be in translation keys.
  - Localised to British English initially.
  - Keyboard shortcuts should be language-independent (e.g. arrow keys, Ctrl combos) rather than letter-based if possible, to support non-QWERTY keyboards.

---

## 14. Success Metrics

- **Keyboard shortcut adoption**: 30%+ of teachers use at least one keyboard shortcut regularly, as measured by analytics.
- **Marking speed**: Average time per submission decreases by 10–20% after productivity features are introduced.
- **Batch action usage**: Bulk approve and bulk re-mark are used in 20%+ of marking sessions.
- **Feature engagement**: Focus mode is toggled by 10%+ of users, indicating that some teachers prefer distraction-free UX.
- **Session persistence**: 80%+ of teachers return to a previous position when re-opening a submission after a break.
- **Task completion**: Teachers report feeling faster, more efficient, and less cognitively overloaded (via survey or NPS).

---

## 15. Future Enhancements

- **Customizable keyboard shortcuts**: Allow teachers to rebind shortcuts to their preference.
- **Marking pace alerts**: Warn if the teacher is marking suspiciously fast (e.g. <30 seconds per submission) that might indicate careless work.
- **Break suggestions**: After marking 30+ submissions without a break, suggest a 5-minute rest.
- **Smart filter presets**: Save and quickly load custom filter combinations (e.g. "Low marks + needs review").
- **Marking performance dashboard**: Weekly summary of marking speed, accuracy trends, and recommendations.
- **Collaborative marking**: Show when co-teachers are marking nearby submissions, enabling collaboration or avoiding duplicate work.
- **Voice shortcuts**: Teachers can use voice commands for hands-free marking (e.g. "next", "approve", "mark as 7").

---

## 16. Handoff Notes

- **Keyboard shortcut design**: Avoid conflicts with browser defaults (Ctrl+S, Ctrl+W, F5, etc.). Test shortcuts on Windows, macOS, and Linux.
- **Auto-save UX**: The auto-save mechanism should be invisible when working well. Only show visual feedback on save (brief checkmark) or on error (clear error message with retry).
- **Progress calculation**: Estimate time remaining based on the teacher's actual marking speed (moving average of 5–10 recently marked submissions). Do not show an estimate until enough data is available (5+ submissions).
- **Focus mode design**: Test focus mode on various screen sizes and use cases. Ensure that hiding UI elements doesn't make marking harder for users with different needs.
- **Accessibility testing**: Keyboard shortcuts and focus management must pass strict keyboard navigation testing. Test on screen readers to ensure progress indicators and state changes are announced.
- **Performance monitoring**: Monitor keyboard event handling to ensure shortcuts don't cause lag or miss inputs. Test with rapid keyboard input.

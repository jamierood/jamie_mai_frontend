# Question Navigation and Context

## 1. Metadata

| Property | Value |
|----------|-------|
| Feature ID | `question-navigation-context` |
| Product Area | Review & Mark Details Workspace |
| Audience | Teachers |
| Status | Baseline Brief |
| Priority | High |
| Screen Brief Ref | `07-review-and-mark-details-screens` |
| Related Features | `02-mark-details-page`, `04-question-navigation-and-context`, `01-marks-and-submissions-index` |
| Date Created | 2026-03-31 |

---

## 2. Overview

Question Navigation and Context enables teachers to move efficiently between questions within a single submission and between adjacent submissions. The feature includes:

- A question sidebar or list showing all questions in the submission, with quick-jump links.
- Visual indication of the currently active question.
- Smooth scrolling or page navigation to the selected question, maintaining scroll position and context.
- Keyboard shortcuts for power users (e.g. arrow keys, Page Up/Page Down).
- Previous/Next submission buttons for moving between students' submissions in the index list.
- Preservation of context: when the teacher returns to a submission, the previously viewed question is still visible.

The navigation should feel fast and intuitive, supporting both power users (who prefer keyboard shortcuts) and casual users (who prefer mouse/touch navigation).

---

## 3. Goals

1. **Enable fast movement between questions** within a submission without losing context or unsaved edits.

2. **Provide visual context** showing which questions remain to be reviewed, which are marked, and which have low-confidence or flagged items.

3. **Support multiple navigation patterns**: sidebar clicks, keyboard shortcuts, Previous/Next buttons, and breadcrumb/scroll navigation.

4. **Maintain context preservation**: teachers can jump to adjacent submissions and return to the previous one without losing their place or unsaved work.

5. **Support accessibility** through keyboard-first navigation, clear focus management, and screen reader support.

6. **Keep power users fast** by providing keyboard shortcuts and allowing customisation over time.

---

## 4. Core Features

### 4.1 Question Sidebar

A vertical sidebar (collapsible on mobile) lists all questions in the submission:

- **Question identifiers**: Numbered list (Q1, Q2, etc.) or question titles if available (e.g. "Q1: The Mechanism", "Short Answer").
- **Mark status per question**: Small indicator showing:
  - "Marked" (with the current mark, e.g. "7/10") or "Not marked".
  - Colour coding: green for marked, grey for not marked, orange for low confidence.
- **Alert icons**: Small icons indicating:
  - Low confidence mark (e.g. warning triangle or exclamation).
  - Extraction warning (e.g. extraction warning icon).
  - Teacher flag or note (e.g. starred or pinned).
- **Clickable**: Clicking a question name smoothly scrolls to that question's content and marks in the main view.
- **Active question highlight**: The currently visible question is highlighted or underlined in the sidebar.
- **Collapsible on mobile**: On small screens, the sidebar can be hidden/shown with a toggle button, or replaced with a horizontal question strip.

The sidebar should be sticky (remains visible when scrolling the main content) for easy reference.

### 4.2 Keyboard Navigation

Teachers can navigate between questions using keyboard shortcuts:

- **Arrow keys (Up/Down)**: Move to the previous/next question in the list.
- **Page Up / Page Down**: Jump multiple questions or scroll within a question's content.
- **Home / End**: Jump to the first/last question.
- **Ctrl+Home / Ctrl+End** (or Cmd on Mac): Jump to the first/last question in the submission.
- **Number keys (1–9)**: Quick-jump to Q1–Q9 (if the submission has ≤9 questions; for 10+ questions, this may be replaced with a different scheme, e.g. `Ctrl+1` for Q1, `Ctrl+10` for Q10).
- **Tab**: Navigate through focusable elements (question list, marks, buttons); Tab within the question list cycles through questions or can be skipped with a keyboard menu.

Keyboard shortcuts should be:
- **Non-conflicting**: Do not override browser shortcuts (e.g. Ctrl+S for save).
- **Discoverable**: A help menu or keyboard shortcut legend (accessible via `?` key or help icon) documents all shortcuts.
- **Optional**: Keyboard navigation should not be required; mouse/touch navigation should always work.

### 4.3 Previous/Next Submission Navigation

Buttons to move to the adjacent submission in the marks index:

- **Previous Submission button**: In the header or footer, clicking this navigates to the previous submission's mark details page (based on the current sort/filter order in the index).
- **Next Submission button**: Clicking navigates to the next submission.
- **Disabled state**: If the teacher is viewing the first submission, the Previous button is disabled. If viewing the last submission, the Next button is disabled.
- **Keyboard shortcuts (optional)**: Teachers can use `<` and `>` (or arrow keys with a modifier like Ctrl) to navigate between submissions.
- **Confirmation for unsaved edits**: If the teacher has unsaved edits on the current submission and clicks Previous/Next, a dialog appears: "You have unsaved changes. Save before leaving?" with options to save and leave, leave without saving, or cancel.

### 4.4 Context Preservation

When navigating between submissions:

- **Return to same question**: If the teacher returns to a submission they previously viewed, the page scrolls to the previously active question (if applicable) or the top.
- **Unsaved edits are preserved**: Navigating away and returning does not lose unsaved edits (if using auto-save, edits are already saved; if using explicit save, the form state is preserved).
- **Index view state is preserved**: Returning to the marks index maintains the previous sort, filter, and page position, so the teacher can easily find and re-enter the same submission.

### 4.5 Visual Context Indicators

The UI provides visual cues about the teacher's progress and the submission's state:

- **Progress indicator**: A header or badge showing "Question 3 of 10" or "3/10 marked" to indicate progress through the submission.
- **Question status per-question**: In the sidebar, each question shows a visual status (marked/not marked, confidence level) without requiring a click.
- **Scroll indicator (optional)**: On long submissions, a visual indicator (e.g. a scrollbar or highlight) shows where the teacher is within the submission.

### 4.6 Search or Jump-To Dialog (Optional)

For submissions with many questions (20+), a "Jump to question" dialog can be provided:

- **Accessed via keyboard shortcut** (e.g. Ctrl+G or Cmd+G) or button in the header.
- **Displays a search input**: Teacher types the question identifier or title to filter the list.
- **Shows matching questions**: Clicking a result jumps to that question.
- **Closes on selection** or on Escape.

This helps teachers quickly locate a specific question without scrolling the sidebar.

### 4.7 Smooth Scrolling and Animation

When navigating to a question:

- **Smooth scroll**: The page smoothly scrolls to bring the question's content and marks into view, rather than jumping abruptly.
- **Focus management**: After scrolling, focus is moved to the question (e.g. the mark input or the question heading), supporting keyboard users.
- **No layout shift**: Scrolling does not cause unexpected layout changes or content jumping, maintaining a predictable experience.

---

## 5. Information Architecture

```
Mark Details Page (Question Navigation Sub-feature)
├── Header
│   ├── Student Name / ID
│   ├── Submission Progress (e.g. "Q3 of 10")
│   └── Navigation Controls
│       ├── Previous Submission button
│       └── Next Submission button
├── Main Content Area
│   ├── Question Sidebar (Sticky)
│   │   ├── Question list (Q1, Q2, ...)
│   │   │   ├── Question identifier (clickable)
│   │   │   ├── Mark status (marked/unmarked, confidence)
│   │   │   ├── Alert icons (low confidence, extraction warning)
│   │   │   └── Active question highlight
│   │   └── Collapse/Expand toggle (mobile)
│   └── Main Content (Submission + Marks)
│       ├── [Submission content scrolls here]
│       └── [Question marks and feedback scroll here]
└── Footer (Optional)
    ├── Submission navigation (Previous/Next)
    └── Keyboard shortcuts help
```

---

## 6. Acceptance Criteria

1. **Question sidebar displays all questions** in the submission with their identifiers, mark status (marked/not marked), and any alert icons (low confidence, extraction warning).

2. **Clicking a question in the sidebar smoothly scrolls** the main content to that question's position. The active question is visually highlighted in the sidebar.

3. **Progress indicator** shows the teacher's current position (e.g. "Question 3 of 10" or "3/10 marked") in the header or page.

4. **Keyboard navigation**: Arrow Up/Down moves between questions. Home/End jumps to the first/last question. Each navigation action smoothly scrolls to the target question and updates the sidebar highlight.

5. **Previous/Next Submission buttons** navigate to adjacent submissions based on the current index sort/filter order. Buttons are disabled when at the first/last submission. Clicking with unsaved edits shows a confirmation dialog.

6. **Keyboard shortcut to toggle submission navigation** (optional): Ctrl+Left/Right or similar moves to previous/next submission.

7. **Context preservation**: When the teacher returns to a submission (via Previous/Next navigation or by clicking from the index), the page scrolls to the previously viewed question or to the top.

8. **Keyboard shortcuts are documented** via a help menu or overlay (accessed via `?` key or help icon). Shortcuts do not conflict with browser defaults.

9. **Jump-to-question dialog** (optional, for submissions with 20+ questions): Accessible via Ctrl+G, allows quick search and selection of a question.

10. **Focus management**: After navigating to a new question, focus is moved to the question's content or mark field, supporting keyboard users. Focus is visually indicated.

11. **Smooth scrolling**: Navigation does not cause abrupt jumps or layout shifts. Scrolling is smooth (or instant, depending on design choice) and predictable.

12. **Mobile experience**: On small screens, the sidebar is collapsible or replaced with a mobile-friendly navigation control (e.g. horizontal strip, dropdown). Navigation remains responsive.

---

## 7. User Workflow

1. Teacher opens a submission with 10 questions.
2. Teacher is viewing Q1 and sees it is marked with 8/10.
3. Teacher uses arrow down key to move to Q2. The page smoothly scrolls to Q2.
4. Q2 shows a low-confidence mark (5/10). Teacher notices the alert icon and clicks the confidence badge.
5. Teacher decides to re-mark just this question.
6. Teacher uses arrow down key to move through Q3–Q5, reviewing them quickly.
7. Teacher reaches Q6 and spends time editing the mark and feedback.
8. Teacher uses Ctrl+End to jump to Q10 to see the final question.
9. Teacher reviews Q10 and decides to approve the entire submission.
10. Teacher clicks "Next Submission" to move to the next student.
11. A dialog appears: "You have unsaved changes on this submission. Save before leaving?" Teacher clicks "Save and leave".
12. Teacher is now viewing the next submission and the page is positioned at the top (or at a remembered position if returning to a previously viewed submission).

---

## 8. States

### Sidebar Question Item States

- **Not marked**: Greyed out, no mark shown.
- **Marked (high confidence)**: Green background or icon, mark displayed (e.g. "7/10").
- **Marked (low confidence)**: Orange or yellow background, mark with warning icon.
- **Active (currently visible)**: Highlighted or underlined, possibly with a different background or border.
- **Flagged or noted**: Star icon or special marker, indicating the teacher has flagged this question for attention.

### Navigation Button States

- **Enabled**: Clickable; clicking navigates to adjacent submission.
- **Disabled**: Greyed out; teacher is at the first (Previous) or last (Next) submission.
- **Hover**: Subtle visual feedback (e.g. highlight or underline).

### Page/Question States

- **Default**: Teacher is viewing a question, no unsaved edits.
- **Unsaved edits**: Teacher has edited marks/feedback for the current or other questions. Visual indicator on header or button.
- **Navigating**: Teacher has clicked a question or pressed a navigation key; the page is scrolling or animating to the new position.

---

## 9. Edge Cases and Error Handling

1. **Submission with only one question**: The Previous/Next question buttons (if any) are disabled. The sidebar shows only Q1.

2. **Submission with 50+ questions**: The sidebar may become very long. Consider:
   - Paginating or grouping the sidebar (e.g. showing 10 questions at a time).
   - Providing a search/jump-to feature.
   - Making the sidebar scrollable independently of the main content.

3. **Navigation with unsaved edits**:
   - Teacher presses arrow down while editing a question's mark.
   - The edit is auto-saved (if using auto-save) or a dialog appears: "Save changes before moving?" If auto-save fails, the user is warned.

4. **Return to previously viewed submission**:
   - Teacher navigates to submission A, then Previous to submission B, then Next back to A.
   - The page should ideally scroll to the question the teacher was viewing in A (if the context is preserved), or to the top.

5. **Keyboard shortcuts conflict**:
   - A teacher uses a browser extension or custom keyboard layout that conflicts with a shortcut (e.g. Ctrl+G is used for something else).
   - Shortcuts should be customizable (future enhancement) or documented so teachers know they can disable conflicting shortcuts in their browser settings.

6. **Mobile sidebar collapse**:
   - Teacher is on mobile, sidebar is collapsed, teacher is navigating via keyboard.
   - Sidebar remains collapsed (not automatically opened), but keyboard navigation still works.

---

## 10. Non-Goals

- Real-time collaboration (two teachers navigating the same submission at the same time) is out of scope.
- Question-level analytics or comparisons (e.g. "This question is typically marked lower") are out of scope.
- Custom keyboard binding configuration (in the UI) is out of scope for this brief; shortcuts are fixed, but can be customised in future versions.
- Drag-and-drop reordering of questions is out of scope.

---

## 11. Dependencies

- **Mark Details Page** (`02-mark-details-page`): Question navigation is a sub-feature of the mark details page.
- **Marks Index** (`01-marks-and-submissions-index`): Previous/Next navigation depends on maintaining state from the index (current sort, filter, position).
- **Mark Editing** (`03-mark-editing`): Navigation must preserve unsaved edits from mark editing.
- **Design System**: Uses standard buttons, icons, and focus/hover states.

---

## 12. Technical Constraints

- **Scroll performance**: Smooth scrolling to a question must complete within 300ms. Scrolling should not cause layout shifts (use `scroll-behavior: smooth` CSS if supported, or a JavaScript animation library).
- **Focus management**: After navigating to a new question, focus must be moved to a focusable element (mark input, question heading, or first interactive control). Use `focus()` or a focus management library.
- **Keyboard event handling**: Keyboard shortcuts must not interfere with text input (e.g. when the teacher is typing in a mark field or feedback textarea, arrow keys should move the cursor, not navigate questions). Event handlers should check if focus is on a text input before consuming keyboard events.
- **State preservation**: Use browser sessionStorage or URL params (if applicable) to preserve the current question index and submission navigation state so that the teacher can refresh the page and return to the same position.

---

## 13. Accessibility & Internationalisation

- **Accessibility**:
  - Question sidebar must be navigable with keyboard (Tab, arrow keys).
  - Keyboard shortcuts must be announced to screen readers or documented in a help section.
  - Focus must be visually indicated (focus ring on question links, mark fields, buttons).
  - "Previous/Next Submission" buttons must have descriptive labels (not just icons).
  - Progress indicator (e.g. "Question 3 of 10") must be announced to screen readers.
  - Sidebar must be marked as a navigation landmark or region (`<nav>` or `role="navigation"`).

- **Internationalisation**:
  - All strings (question labels, progress indicators, button labels, keyboard shortcut labels, help text) must be in translation keys.
  - Localised to British English initially.
  - RTL (right-to-left) language support: sidebar position may need to flip on RTL layouts; this should be handled by the design system.

---

## 14. Success Metrics

- **Navigation speed**: A teacher can move between questions using keyboard shortcuts within 1–2 seconds per question.
- **Sidebar usability**: A high percentage of teachers use the sidebar to navigate (vs. scrolling manually), indicating that the feature is discoverable and useful.
- **Keyboard shortcut adoption**: A proportion of power users (5–10%?) use keyboard shortcuts regularly, as measured by analytics or user feedback.
- **Accessibility**: Navigation passes WCAG 2.1 AA keyboard and focus management testing.

---

## 15. Future Enhancements

- **Customizable keyboard shortcuts**: Teachers can rebind shortcuts to their preference.
- **Smart sidebar grouping**: Automatically group questions by status (marked/not marked, high/low confidence) to help teachers prioritise.
- **Question bookmarking**: Teachers can star or flag specific questions for later review.
- **Breadcrumb trail**: Show the teacher's navigation path (e.g. "Submission A > Q5 > Q8") for context.
- **Submission comparison**: Teachers can open two submissions side-by-side to compare marks and feedback (future feature).

---

## 16. Handoff Notes

- **Sidebar sticky positioning**: Ensure the sidebar remains visible when scrolling the main content. Test on various screen sizes and browsers.
- **Keyboard event handling complexity**: Be careful with keyboard event handling; the page must distinguish between navigation shortcuts and text input (e.g. arrow keys in a textarea should move the cursor, not navigate questions). Use `activeElement` checks or a form library to manage this.
- **Index state preservation**: Coordinate with the marks index to ensure that returning to the index after reviewing submissions preserves the teacher's sort/filter/pagination state. This improves UX (teacher doesn't have to re-apply filters).
- **Mobile UI**: Test the sidebar and navigation on mobile devices. Consider a hamburger menu or bottom navigation pattern if the sidebar is too large on mobile.
- **Scroll restoration**: If using browser history (back/forward buttons), test that scroll position is restored correctly. The browser's native scroll restoration may need to be disabled in favour of custom scroll restoration based on the active question.

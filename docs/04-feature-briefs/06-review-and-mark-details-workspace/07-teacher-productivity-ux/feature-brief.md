# Teacher Productivity UX

## 1. Feature Metadata

| Item | Value |
|------|-------|
| Feature name | Teacher Productivity UX |
| Parent stage | Stage 6: Review and Mark Details Workspace |
| Sub-stage | Workflow Efficiency and Quality of Life |
| Status | Draft |
| Priority | Medium |
| Owner | Marking.ai Product |

---

## 2. Overview

### What is this feature?

Teacher Productivity UX is a collection of quality-of-life improvements that help teachers work faster, stay in flow state, and accomplish their marking work efficiently. These are not core features but force multipliers that reduce friction and keep teachers productive.

Included patterns and features:
- Comprehensive keyboard shortcuts (navigate, approve, mark as reviewed)
- Batch operations (approve many submissions at once)
- Quick-edit patterns (click mark to inline edit, minimal friction)
- Submission navigation shortcuts (next/previous submission without returning to index)
- Visual progress indicators (progress bars, status counts, estimated time remaining)
- Focus mode (hide navigation, maximize review space)
- Smart ordering suggestions (show flagged items first, high-risk marks first)
- Recently viewed submissions (quick access to submissions they just looked at)
- Shortcut discovery/help (in-app help, tooltip on buttons showing shortcuts)

The design principle: *Teachers should work in flow, not fight the UI.* Every interaction should feel natural and frictionless.

### Why are we building it?

Marking large batches (30+ submissions) is time-consuming. Without productivity features:
- Teachers must use the mouse constantly (slower than keyboard)
- Moving between submissions requires returning to the index (extra clicks)
- Reviewing status and progress is unclear (hard to stay motivated)
- The interface can feel clunky and interrupt flow state
- Teachers burn out faster (fatigue from friction)

Productivity features are the difference between a marking tool that feels good and one that feels like a chore.

### Primary user

Any teacher marking submissions, especially those with large classes (30+ students) marking multiple submissions in a session.

### Secondary users

- Teaching assistants co-marking (same productivity benefits)
- School administrators reviewing marking progress (progress indicators help)

---

## 3. Problem to Solve

### User problem

Teachers need to mark efficiently, stay in flow, and maintain motivation through long marking sessions. Small frictions (reaching for the mouse, returning to the index, unclear progress) compound over time and fatigue teachers.

### User outcome

Teachers can work quickly and smoothly through their marking queue. Keyboard shortcuts let them navigate without lifting their hands. Progress indicators keep them motivated. Batch operations reduce repetitive clicking. The overall experience feels smooth and professional, like other high-quality productivity tools.

### Business / product outcome

- Increased teacher productivity (marks more submissions in same time)
- Improved teacher satisfaction (less frustrating experience)
- Reduced time to completion (teachers finish marking sessions faster)
- Competitive positioning (quality tools feel better and retain users)
- Reduced support burden (fewer "this is slow" complaints)

---

## 4. Product Context

### Where this sits in the workflow

Productivity features are distributed across the entire marking workflow:
- Keyboard shortcuts work on the mark details page and submissions index
- Batch operations happen on the index
- Progress indicators are visible on the index and detail page
- Focus mode hides UI on the detail page
- Shortcut help is accessible from any marking screen

These features are supporting patterns, not core workflows.

### Dependencies

- **Mark Details Page**: Keyboard shortcuts and focus mode integrated here
- **Marks and Submissions Index**: Batch operations and progress indicators integrated here
- **Navigation**: Keyboard shortcuts must not interfere with navigation already defined
- **Question Navigation**: Keyboard shortcuts must be non-conflicting

### Related product areas

- **Keyboard accessibility**: All productivity features must also be accessible to keyboard-only and assistive-tech users
- **Help and onboarding**: Keyboard shortcuts must be discoverable (help menu, tooltips, onboarding)

---

## 5. Scope

### In scope for V1

- **Keyboard shortcuts** for core actions:
  - Arrow keys (up/down): Navigate between questions
  - J/K: Next/previous question (vi-style)
  - N/P: Next/previous submission
  - Enter: Save mark or confirm action (context-dependent)
  - Escape: Cancel edit or close dialog
  - Cmd/Ctrl+S: Save mark (save confirmation)
  - Cmd/Ctrl+Enter: Approve submission
  - Cmd/Ctrl+R: Mark as reviewed (or M for Mark)
  - ?: Show keyboard help
- **Batch approve** from the index (select multiple, click "Approve selected")
- **Bulk undo** of bulk actions (undo bulk approve)
- **Progress bar/indicator** on the index showing approval progress
- **Status summary** ("23 of 30 approved", "7 to approve")
- **Progress count updates in real-time** as teacher approves submissions
- **Recently viewed submissions** list/sidebar (quick access to submissions they just reviewed)
- **Flagged items highlighted** on the index (easy to spot and prioritize)
- **Estimated time remaining** (optional, nice-to-have) based on average review time
- **Shortcut cheat sheet** (press ? or click Help to show available shortcuts)
- **Shortcut tooltips** on buttons (e.g. "Mark as Reviewed (Ctrl+R)")
- **Focus mode** (toggle button to hide sidebar and navigation, maximise review space)

### Out of scope for V1

- Smart ordering (auto-sort to show hardest questions first, or highest-variance answers)
- Custom keyboard shortcuts (allow teachers to rebind shortcuts)
- Reminders or notifications (e.g. "You've been marking for 2 hours, take a break")
- Predicted time to completion (more complex analytics)
- Collaborative shortcuts (e.g. "tag for peer review")
- Voice commands or dictation for feedback
- Auto-grouping of similar answers (would be nice but too complex)
- Adaptive UI (hide features based on usage)

### V1 product decisions

1. **Keyboard shortcuts are documented**: Shortcuts must be discoverable via help button, tooltips, or onboarding. Cannot rely on users discovering them.

2. **Shortcuts don't interfere with typing**: When focus is in a textarea or input, keyboard shortcuts should not trigger (except Escape and Cmd/Ctrl+S).

3. **All major actions have keyboard shortcuts**: Core actions (approve, review, navigate, save) all have shortcuts. Optional actions (re-mark, undo) can use less discoverable shortcuts.

4. **Focus mode is optional, not required**: Teachers can use focus mode if they want, but the default UI works well without it.

5. **Progress is always visible**: Progress bar or summary should always be visible (not hidden by default) to keep teachers motivated.

---

## 6. User Stories

**US-001**: As a teacher, I want to navigate between questions and submissions using keyboard shortcuts so that I don't have to use the mouse.

**US-002**: As a teacher, I want to approve a submission using a keyboard shortcut so that I can work faster.

**US-003**: As a teacher, I want to see how many submissions are left to approve so that I understand my progress and stay motivated.

**US-004**: As a teacher, I want to approve multiple submissions at once so that I don't have to approve each one individually.

**US-005**: As a teacher, I want to undo a batch action if I made a mistake so that I can correct it quickly.

**US-006**: As a teacher, I want keyboard shortcuts to be easy to discover so that I can learn them as I work.

**US-007**: As a teacher, I want to hide the sidebar in focus mode so that I have more space to review the submission.

**US-008**: As a teacher, I want to see which submissions are flagged so that I can prioritise them.

**US-009**: As a teacher, I want to quickly return to a submission I just reviewed so that I can make a quick correction or check.

**US-010**: As a teacher, I want an estimate of how long marking will take so that I can plan my time.

---

## 7. Functional Requirements

### Core behaviour

1. **Keyboard shortcuts**:
   - **Arrow keys (↑↓)**: Move between questions (up = previous, down = next). Disabled if in text input.
   - **J/K keys**: J = next question, K = previous question (vi-style). Disabled if in text input.
   - **N/P keys**: N = next submission, P = previous submission.
   - **Enter**: In context of mark editing, Enter saves the mark. In context of dialog, Enter confirms.
   - **Escape**: Cancel current edit, close dialog, or exit focus mode.
   - **Cmd/Ctrl + S**: Save mark (or feedback). Shows confirmation.
   - **Cmd/Ctrl + R**: Mark submission as reviewed (or mark single question as reviewed).
   - **Cmd/Ctrl + Enter**: Approve submission.
   - **?**: Open keyboard shortcuts help dialog/tooltip.
   - **H**: Open help (alternative to ?).
   - All shortcuts must not conflict with browser shortcuts (test in Chrome, Firefox, Safari).

2. **Keyboard shortcut help**:
   - Help dialog shows all available shortcuts in a table or list
   - Organized by category (Navigation, Marking, Approval)
   - Shows both standard shortcut and alternative (e.g. "Arrow keys or J/K")
   - Accessible via ? button or Help menu
   - Tooltip on buttons showing relevant shortcut (e.g. "Mark as Reviewed (Ctrl+R)")
   - Help is always discoverable (never hidden)

3. **Batch approve from index**:
   - Teachers select multiple submissions using checkboxes
   - "Approve selected" button appears (or toolbar appears with this button)
   - Clicking shows confirmation: "Approve X submissions?"
   - Confirmation is modal/prominent to prevent accidents
   - On confirmation, all selected submissions are approved
   - Success message with undo option: "X submissions approved. [Undo]"
   - Clicking undo reverts all approvals

4. **Progress indicator on index**:
   - Display at top or bottom of index
   - Format: Progress bar + text
   - Text: "23 of 30 approved (77%)" or "23/30 ✓" or similar
   - Progress bar fills left-to-right as teacher approves more submissions
   - Colour: Green for progress (shows momentum)
   - Updates in real-time as teacher approves or undoes approvals

5. **Status summary counts**:
   - Display breakdown: "12 approved, 8 reviewed, 10 marked"
   - Updated in real-time
   - Located on index (top or in a summary card)
   - Helps teachers understand their work distribution

6. **Flagged items prominence**:
   - On the index, flagged submissions are visually highlighted or moved to top
   - Colour or icon indicates flag (e.g. red banner, warning icon)
   - Teachers can filter to show only flagged items (optional nice-to-have)
   - Helps teachers prioritise problem submissions

7. **Recently viewed submissions**:
   - Sidebar or section showing last 5-10 submissions the teacher viewed
   - Format: List or card stack
   - Clicking a submission opens it directly (without returning to index)
   - Useful if teacher wants to jump back to a submission they just reviewed
   - Clears when navigating away from the app or after a period of time

8. **Estimated time remaining**:
   - Optional metric calculated from average review time per submission
   - Display: "Average time per submission: 3 min. Estimated 7 submissions remaining ≈ 21 minutes"
   - Only shown if teacher has reviewed at least 3 submissions (enough data for a reasonable estimate)
   - Updated as teacher completes reviews
   - Motivational (helps teachers see the light at the end of the tunnel)
   - Can be hidden if distracting

9. **Focus mode**:
   - Toggle button (icon: maximize/focus) on the mark details page
   - Clicking hides: sidebar navigation, breadcrumb (or minimizes it), submission nav buttons (or hides)
   - Maximizes space for the submission content and marking interface
   - Keyboard shortcut to toggle: F or Cmd/Ctrl+Shift+F (decide in screen brief)
   - Exitable via Escape or by clicking toggle again
   - Useful for large submissions with many questions (maximises readability)

10. **Quick-edit patterns**:
    - Clicking a mark value enters edit mode inline (not modal)
    - Pressing Enter saves (or blur saves)
    - Minimal visual feedback (no "saving..." spinners for simple edits, brief checkmark only)
    - Feedback auto-saves on blur (no manual save needed)
    - Overall experience should feel like editing a spreadsheet (fast, uncluttered)

11. **Shortcut conflicts prevention**:
    - All shortcuts must be tested for conflicts with browser and OS defaults
    - J/K should not conflict with Gmail-style shortcuts (Gmail also uses J/K)
    - Cmd/Ctrl+S is commonly "save" and should work reliably
    - Cmd/Ctrl+R is browser refresh (may conflict); use Alt+R or different key
    - Document any conflicts and provide workarounds in help

### Rules and constraints

1. **Shortcuts only in marking context**: Shortcuts apply when the user is on marking pages (index, detail page), not globally across the app.

2. **Accessibility of shortcuts**: Keyboard-only users must be able to use all features via keyboard (not just shortcuts, but also traditional tabbing and button clicks).

3. **Mouse users not required to learn shortcuts**: Shortcuts are optional. All actions should be accessible via buttons and UI. Shortcuts are for power users.

4. **Shortcut discovery**: Shortcuts should be discoverable within the app (help, tooltips). Not documented only in external docs.

5. **No complex modifier chains**: Avoid shortcuts requiring 3+ modifiers (e.g. Cmd+Ctrl+Shift+S). Keep shortcuts simple and memorable.

---

## 8. Data and System Implications

### Core entities involved

- **Recently viewed submissions**: Tracked in session storage or local browser storage (ephemeral, not persisted to server)
- **Shortcut settings**: Optionally stored per teacher for customization (not V1, but architecture should support)
- **Review timing data**: Captured in logs (average review time per submission, session duration)

### Data inputs

- Keyboard events (keydown, keyup)
- User actions (approve, review, navigate)
- Submission review events and timestamps

### Data outputs

- Analytics: Shortcut usage frequency, productivity metrics, time-to-complete
- UI updates: Progress bar, status counts, recently viewed list

### Schema / backend implications

- Session storage for recently viewed submissions (client-side, no server storage needed in V1)
- Optional: Server-side storage of review session timing data (for analytics dashboard — not V1)

---

## 9. Edge Cases and Failure Modes

1. **Keyboard shortcut in text input**: Teacher is typing feedback and accidentally presses Ctrl+R (mark as reviewed). Behavior: Do nothing (or warn). Check `activeElement` to detect if focus is in input/textarea before triggering shortcut.

2. **Multiple keyboard events fired**: Pressing J multiple times rapidly triggers multiple "next question" actions. Result: Page skips multiple questions. Handle with debouncing or a flag to prevent simultaneous navigation.

3. **Focus mode hidden critical info**: Teacher toggles focus mode and loses sight of submission count. Ensure focus mode still shows: current question number, submission number (breadcrumb can be minimized but not invisible).

4. **Batch approve with network error**: Approving 30 submissions fails halfway (connection drops). Show partial success: "Successfully approved 15 of 30. Failed to approve 15. Retry?" Provide retry for failed items.

5. **Recently viewed list fills with old submissions**: If teacher reviews many submissions and recently-viewed list has max capacity, old submissions are dropped. This is fine (list is ephemeral).

6. **Estimated time is wildly inaccurate**: If teacher reviews 2 submissions very quickly, estimated time remaining is inaccurate. Only show estimate after 3+ submissions reviewed, or show estimate with confidence ("Estimated 21 minutes, based on 5 submissions").

7. **Progress bar reaches 100% but submissions remain**: If teacher approves all but then clicks back and sees there's one more unapproved. This is a data issue (teacher missed one). Progress bar should accurately reflect current state (and update when teacher navigates back to index).

8. **Keyboard shortcuts documented but conflict with browser**: Some browsers may have built-in shortcuts. Document conflicts in help and provide alternative actions. Allow customization in future iteration.

---

## 10. Screen Impact

### New screens required

None. Productivity features are integrated into existing screens.

### Existing screens impacted

- **Marks and Submissions Index**: Add batch approve toolbar, progress bar, status summary, flagged item highlighting, recently viewed section
- **Mark Details Page**: Add keyboard shortcut hints/tooltips, focus mode toggle, estimated time indicator, recently viewed sidebar

### New UI states introduced

- **Focus mode active**: Sidebar hidden, breadcrumb minimized, extra space for content
- **Batch selection active**: Checkboxes visible, toolbar appears with approve button
- **Progress indication**: Progress bar filled, status counts displayed
- **Keyboard help visible**: Help dialog open showing all shortcuts

### Screen briefs to create or update

- **Screen brief: 01-marks-and-submissions-index** (update with batch operations, progress bar, status summary)
  - Batch selection UI (checkboxes)
  - Batch approve toolbar and button
  - Progress bar design and placement
  - Status summary card or text
  - Flagged item visual treatment

- **Screen brief: 02-mark-details-page** (update with focus mode, keyboard help, productivity indicators)
  - Focus mode toggle button placement
  - Keyboard shortcut tooltip design
  - Recently viewed sidebar (optional)
  - Estimated time indicator (optional)
  - Keyboard help dialog design

---

## 11. Component Implementation Notes

### Reuse guidance

- **Toolbar component**: Reuse `Toolbar` or `ActionBar` for batch operations toolbar.
- **Progress bar**: Reuse `ProgressBar` component for approval progress.
- **Button component**: Reuse `Button` with tooltip support for shortcut hints.
- **Dialog component**: Reuse `Modal` or `Dialog` for keyboard help.
- **Checkbox**: Reuse `Checkbox` for batch selection.

### Likely reusable patterns

- **useKeyboardShortcuts**: Custom hook that registers global keyboard listeners and manages shortcuts. Handles focus detection (don't trigger if in input).
- **useProductivityMetrics**: Hook that tracks review time per submission and calculates estimated time remaining.
- **useRecentlyViewed**: Hook that maintains a recently-viewed submissions list in session storage.
- **KeyboardHelpDialog**: Component displaying all available shortcuts in a table/list.
- **KeyboardHintTooltip**: Component that appears on buttons showing the associated keyboard shortcut.
- **useBatchSelection**: Hook that manages checkbox selection state and provides functions for bulk operations.
- **FocusMode**: Component that toggles full-screen/distraction-free mode.

### Implementation strategy

1. Create `useKeyboardShortcuts` hook with all shortcut definitions and handlers.
2. Create keyboard help dialog component.
3. Add shortcut tooltips to major buttons.
4. Implement batch selection and bulk approve on index.
5. Add progress bar and status summary to index.
6. Implement recently viewed list (client-side storage).
7. Implement focus mode toggle.
8. Add optional estimated time calculation.
9. Test keyboard shortcuts for conflicts and accessibility.
10. Test batch operations with large numbers (100+ submissions).

---

## 12. Observability and Supportability

### Logging / monitoring needs

- **Shortcut usage**: Log which shortcuts are used and how frequently (identify most/least used).
- **Focus mode usage**: Log when focus mode is toggled and for how long (understand usage patterns).
- **Batch operation frequency**: Log how often teachers use batch approve (adoption metric).
- **Review time per submission**: Log average time spent reviewing each submission (productivity metric).
- **Estimated time accuracy**: Log estimated vs. actual time (calibrate estimate accuracy).

### Support / admin considerations

- Teachers may report "keyboard shortcut doesn't work" — log shortcut usage to diagnose.
- Teachers may report "batch approve failed" — log batch operation success/failure rates.
- Administrators may want to see which teachers prefer keyboard shortcuts vs. mouse (adoption and preference metrics).

### Audit trail requirements

- Keyboard shortcuts and batch operations are not state changes, so they don't require extensive audit logging.
- However, batch approve actions should still be logged (who approved, when, count) for compliance.

---

## 13. Acceptance Criteria

1. **Keyboard shortcuts work**: All defined shortcuts (J/K, N/P, arrow keys, Ctrl+R, Ctrl+Enter, etc.) navigate and perform actions correctly. No interference with text input.

2. **Keyboard help is accessible**: Pressing ? or clicking help button opens keyboard shortcut dialog. All shortcuts are listed and legible.

3. **Batch selection works**: Checkboxes can be checked to select multiple submissions. "Select all" checkbox selects all on current page/view.

4. **Batch approve works**: With submissions selected, clicking "Approve selected" approves all selected submissions. Confirmation is shown.

5. **Batch undo works**: After batch approve, clicking "Undo" reverts all approvals.

6. **Progress bar updates**: Progress bar fills as teacher approves submissions. Percentage is accurate. Updates in real-time.

7. **Status summary is accurate**: "X approved, Y reviewed, Z marked" shows correct counts. Updates in real-time.

8. **Flagged items are highlighted**: Flagged submissions on index are visually distinct (colour, icon, etc.).

9. **Recently viewed list works**: As teacher reviews submissions, they appear in a recently-viewed section. Clicking opens submission.

10. **Focus mode works**: Toggling focus mode hides sidebar and navigation, maximises content space. Exitable via button or Escape. All critical info still visible.

---

## 14. QA Scenarios

### Happy path

1. Teacher opens Marks and Submissions Index.
2. Sees progress bar: "12 of 30 approved (40%)"
3. Selects 5 submissions using checkboxes.
4. Clicks "Approve selected" button.
5. Confirmation: "Approve 5 submissions?"
6. Confirms.
7. Success message with "Undo" option.
8. Progress bar updates to "17 of 30 approved (57%)".
9. Opens a submission on the mark details page.
10. Navigates between questions using J/K keys.
11. Marks submission as reviewed using Ctrl+R.
12. Approves using Ctrl+Enter.
13. Navigates to next submission using N key.
14. Toggles focus mode using F key (sidebar hides).
15. Reviews submission in focus mode.
16. Exits focus mode with Escape key.
17. Returns to index using breadcrumb or back button.
18. All progress indicators show latest counts.

### Edge cases

1. **Keyboard shortcuts in textarea**: Type feedback in textarea. Press J key. Nothing happens (correctly ignored because focus is in input).

2. **Batch approve many submissions**: Select 100 submissions. Approve all. Progress bar and counts update. Performance remains acceptable.

3. **Rapid keyboard navigation**: Press J 10 times rapidly. Navigate through 10 questions smoothly without lag or skipping.

4. **Focus mode with long submission**: Toggle focus mode on a 50-question submission. Sidebar hides, content maximised. Scrolling through submission is smooth.

5. **Recently viewed list**:Iew submissions 1, 2, 3, 4, 5. Recently-viewed shows all 5. Click on submission 2 in the list. Opens submission 2 directly.

### Permission / security checks

1. **Batch approve respects permissions**: User can only batch approve submissions they own. Cannot approve another teacher's submissions in bulk.

2. **Shortcut help doesn't expose sensitive data**: Keyboard help dialog shows shortcut keys only, no student names, marks, or sensitive information.

---

## 15. Open Questions

1. **Shortcut scheme**: Should the app use vi-style (J/K) shortcuts, Emacs-style, or standard navigation arrows? Recommend: support both J/K and arrow keys. Some users prefer one, some the other.

2. **Ctrl+R conflict**: Ctrl+R is browser refresh in some browsers. Should we use Alt+R or a different key? Recommend: test in target browsers and use Alt+R if conflict is unavoidable, or use Cmd+R on Mac and Ctrl+Shift+R on Windows.

3. **Focus mode keyboard toggle key**: Should focus mode have a keyboard shortcut? Recommend: yes, F or Cmd/Ctrl+Shift+F. Include in help.

4. **Estimated time visibility**: Should estimated time be always visible, or hidden by default? Recommend: hidden by default (can be enabled in settings or via a toggle). Some teachers may find it stressful.

5. **Batch size limit**: Should there be a limit to batch approve (e.g. max 50 at once)? Recommend: no hard limit in V1, but warn if approving very large batch (e.g. ">100 submissions").

6. **Recently viewed storage**: Should recently viewed be synced across devices, or only client-side? Recommend: client-side only in V1 (ephemeral, session-based). Can add server-side sync in later version.

---

## 16. Final Implementation Brief

**Productivity UX is the difference between a tool that gets the job done and a tool that feels great to use.** These features are not flashy, but they compound to make marking faster and more enjoyable.

**Key implementation priorities:**

1. **Keyboard shortcuts are discoverable**: Shortcuts are only valuable if teachers know about them. Help button, tooltips, and onboarding must teach shortcuts.

2. **Performance at scale**: Batch operations and progress updates must work smoothly even with 100+ submissions. Test thoroughly.

3. **No interruptions**: Shortcuts and batch operations should not interrupt flow. Confirmations should be necessary (to prevent accidents) but not burdensome.

4. **Real-time feedback**: Progress bar updates, status counts, recently-viewed list should all update immediately as teacher takes actions.

5. **Accessibility**: All features must be usable by keyboard-only users. Shortcuts are optional enhancements, not replacements for accessible UI.

**Do not over-engineer.** Keyboard shortcuts, batch operations, and progress indicators are the core. Focus mode, estimated time, and recently-viewed are nice-to-haves that can be added or refined later.

**The goal is to make marking feel smooth and efficient, not burdensome and slow. These features achieve that.**

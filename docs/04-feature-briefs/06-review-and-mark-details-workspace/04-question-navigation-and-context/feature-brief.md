# Question Navigation and Context

## 1. Feature Metadata

| Item | Value |
|------|-------|
| Feature name | Question Navigation and Context |
| Parent stage | Stage 6: Review and Mark Details Workspace |
| Sub-stage | Navigation and Orientation |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

---

## 2. Overview

### What is this feature?

Question Navigation and Context provides the UI and interaction patterns that allow teachers to move between questions within a submission and between submissions in the marking queue. This feature ensures teachers always know where they are and can navigate efficiently without friction.

Teachers can:
- See a list of all questions in the submission with status indicators
- Jump to any question by clicking in a sidebar/panel
- Move between questions using previous/next buttons or keyboard shortcuts
- Move between submissions (previous/next student) using buttons or keyboard shortcuts
- See breadcrumb showing current position (Assessment > Student Name > Question 3 of 10)
- Maintain context when navigating (scroll position, answer content, feedback all visible)

Navigation must be fast and unambiguous. Teachers should never be confused about which question they're looking at or how many questions are left to review.

### Why are we building it?

Without clear navigation, teachers will:
- lose track of which question they're on (especially in large submissions)
- accidentally skip questions without marking them
- waste time scrolling to find a specific question
- feel frustrated with the workflow (productivity drops)

Navigation is not glamorous, but it is critical to workflow efficiency. A teacher marking a 30-question submission needs to move between questions dozens of times. Each interaction must be fast and obvious.

### Primary user

Classroom teacher navigating through a submission during marking, reviewing and editing marks for each question in order.

### Secondary users

- Teaching assistant co-marking and navigating through submissions
- Student viewing their own marks and navigating between questions (read-only version — separate feature)

---

## 3. Problem to Solve

### User problem

Teachers need to review a multi-question submission question-by-question. Without clear navigation:
- hard to know which question you're on
- easy to miss questions
- time-consuming to find a specific question (scroll through the page)
- no way to quickly move to the next student without returning to the index

### User outcome

Teachers can navigate through a submission smoothly and predictably. Jumping to any question takes one click or keyboard shortcut. Moving to the next/previous submission takes one click or keyboard shortcut. Teachers always know their position ("Question 5 of 10") and can move with purpose.

### Business / product outcome

- Increased teacher productivity (less time navigating, more time reviewing marks)
- Better UX coherence (navigation is consistent across the app)
- Support for power users (keyboard shortcuts for speed)
- Reduced friction in marking workflow (workflow feels smooth and natural)

---

## 4. Product Context

### Where this sits in the workflow

Question navigation happens within the mark details page (feature 02). Teachers arrive at the page, see the first question, and use navigation to move through the submission at their own pace. From the mark details page, teachers also navigate between submissions in the marking queue.

Dependencies:
- **Mark Details Page**: Navigation is integrated into this page.
- **Marks and Submissions Index**: Navigation back to the index is available via breadcrumb or back button.
- **Keyboard shortcut system**: Navigation shortcuts must be defined and documented.

### Related product areas

- **Question-by-question view** (future): A secondary view where teachers see all students' answers to question 1, then all to question 2. Navigation between questions would work similarly.
- **Keyboard shortcuts documentation**: Navigation shortcuts should be documented in help/onboarding.
- **Accessibility**: Navigation must be keyboard accessible and work with screen readers.

---

## 5. Scope

### In scope for V1

- **Question sidebar/navigator panel** showing all questions with status indicator and mark value (e.g. "Q1 7/10 ✓")
- **Question jump**: Click a question in the sidebar to scroll/navigate to that question on the page
- **Current question highlight**: The current question (or the question in viewport) is visually highlighted in the sidebar
- **Previous/next question buttons**: Arrow buttons or links to move between questions sequentially
- **Breadcrumb navigation**: Display "Assessment Name > Student Name > Question 3 of 10" (or similar)
- **Breadcrumb click**: Click "Assessment Name" to return to assessment view, or "Student Name" to return to submission list
- **Previous/next submission buttons**: Move between students in the marking queue without returning to the index
- **Keyboard shortcuts**:
  - Arrow keys (up/down) to move between questions
  - J/K keys (vi-style) to move between questions (optional, recommend including)
  - N/P keys to move to next/previous submission
  - Escape to close sidebar (if sidebar is modal on mobile)
- **Scroll behavior**: When navigating to a new question, scroll into view smoothly
- **Submission navigation label**: Show "Submission X of Y" (e.g. "Submission 3 of 30") to indicate position in the queue

### Out of scope for V1

- Custom ordering of questions (questions always display in assessment order)
- Filtering questions by status (show only marked, or only flagged) — can be added later
- Comparison view (view two questions side-by-side)
- Jump to next unreviewed question (auto-navigate) — can be added as a smart feature later
- Multi-question jump (select a range of questions to navigate) — not needed
- Remembering user's preferred navigation style (vi vs. arrow keys) — keep both available

### V1 product decisions

1. **Sidebar always visible on desktop**: Question sidebar is visible on desktop. On tablet/mobile, may become a collapsible drawer or hidden (decide in screen brief).

2. **Question order is fixed**: Questions display in the order defined by the assessment. No custom reordering.

3. **Both arrow keys and J/K shortcuts**: Support both for accessibility. Arrow keys are discoverable; J/K appeals to power users.

4. **Breadcrumb as location**: Breadcrumb should feel like a real breadcrumb (clickable navigation), not just a label. Clicking components should navigate back.

5. **Submission count visible**: Always show "X of Y" for submissions to give teachers a sense of progress through the queue.

---

## 6. User Stories

**US-001**: As a teacher, I want to see all questions in the submission listed in a sidebar so that I know how many questions there are and can jump to any one.

**US-002**: As a teacher, I want to click a question in the sidebar to jump to that question so that I don't have to scroll through the entire page.

**US-003**: As a teacher, I want to see which question I'm currently on (highlighted in the sidebar) so that I don't get confused about my position.

**US-004**: As a teacher, I want to see the mark awarded for each question in the sidebar so that I can quickly assess marking status without scrolling.

**US-005**: As a teacher, I want to use arrow keys to move between questions so that I can navigate without touching the mouse.

**US-006**: As a teacher, I want to press N to move to the next submission and P to move to the previous submission so that I can work through the marking queue quickly.

**US-007**: As a teacher, I want a breadcrumb showing my current position so that I always know where I am (which assessment, which student, which question).

**US-008**: As a teacher, I want to click on the assessment name in the breadcrumb to return to the assessment view so that I can navigate back without using the browser back button.

**US-009**: As a teacher, I want to see "Submission 3 of 30" so that I know how much of my marking queue is left.

**US-010**: As a teacher, I want question navigation to be fast (no page reloads) so that I can move through questions smoothly.

---

## 7. Functional Requirements

### Core behaviour

1. **Question sidebar display**:
   - Vertical list (or scrollable area) showing all questions in the submission
   - Each question listed with: question number, mark awarded/max (e.g. "Q1 7/10"), status indicator (e.g. checkmark for reviewed, dot for marked)
   - Questions listed in assessment order (not editable/sortable)
   - Sidebar is scrollable if there are many questions (50+)

2. **Current question highlighting**:
   - The question currently in the viewport (or the question the user is viewing) is highlighted in the sidebar (bold, different background colour, or underline)
   - When navigating to a new question, the highlight updates immediately
   - Highlight is persistent and always visible (scroll sidebar if needed to keep current question visible)

3. **Question jump interaction**:
   - Clicking any question in the sidebar navigates to that question
   - Clicking smoothly scrolls the main content area to that question (or transitions if using pagination/sections)
   - Transition should feel natural (scroll animation, not instant jump)
   - Currently-viewing question remains in viewport after click

4. **Mark display in sidebar**:
   - Each question shows the mark awarded and the maximum mark (e.g. "7/10")
   - If mark is not yet awarded (status is still processing), show "–/10" or similar placeholder
   - Percentage (e.g. "70%") is optional on the sidebar (can be shown on hover or omitted for space)

5. **Status indicator in sidebar**:
   - Each question shows a visual status indicator (icon or dot)
   - Status meanings:
     - Green checkmark or dot: marked (AI mark awarded)
     - Blue circle or special icon: reviewed (teacher has looked at it)
     - Orange flag: flagged for follow-up
     - Red X: error or failed to mark
     - Grey dot or empty: not yet marked (processing)
   - Indicators are small but visible at a glance

6. **Previous/next question buttons**:
   - Two buttons (or arrow icons) for "Previous question" and "Next question"
   - Positioned at the top or bottom of the main content area (or both)
   - Clicking navigates to the previous/next question in the sidebar
   - Buttons are disabled (or hidden) if currently on the first/last question (optional — alternatively, always enabled but do nothing at boundaries)
   - Button labels or tooltips indicate the action (e.g. "← Previous question" or "Next question →")

7. **Breadcrumb navigation**:
   - Displayed at the top of the page
   - Format: "Assessment Name / Student Name / Question 3 of 10"
   - Each component is clickable:
     - "Assessment Name" → navigate to assessment view
     - "Student Name" → navigate to submission list for this assessment (or index)
     - "Question 3 of 10" → not clickable (or clicking does nothing)
   - Separator between components (usually " / " or " > ")
   - Responsive on mobile (may abbreviate or stack, decide in screen brief)

8. **Previous/next submission buttons**:
   - Two buttons (or arrow icons) for "Previous submission" and "Next submission"
   - Positioned at the top or bottom of the page (or in header)
   - Clicking navigates to the previous/next student's submission in the marking queue
   - Buttons are disabled if currently on the first/last submission in the queue
   - When navigating to a new submission, the page loads the new submission data and shows the first question
   - Button labels: "← Previous submission" or "Next submission →"

9. **Submission position indicator**:
   - Display "Submission X of Y" (e.g. "Submission 3 of 30") to show current position in the marking queue
   - Position can be shown in the breadcrumb, in the submission nav buttons, or in a separate info section
   - Update when navigating between submissions

10. **Keyboard shortcut: Arrow keys**:
    - Up arrow: move to the previous question
    - Down arrow: move to the next question
    - Shortcuts are global (work even if focus is on a textarea or input field) — use event listener at the document level, but do not interfere with text input
    - Best practice: only trigger on keydown in the document root, not when focus is in an input/textarea

11. **Keyboard shortcut: J/K keys**:
    - J: move to the next question (vi-style, like Gmail)
    - K: move to the previous question
    - Same global behavior as arrow keys
    - Optional but recommended for power users

12. **Keyboard shortcut: N/P keys**:
    - N: move to the next submission
    - P: move to the previous submission
    - Global keyboard listener

13. **Scroll behavior**:
    - When jumping to a question, the viewport scrolls smoothly to that question so it is clearly in view
    - Scroll position is maintained per question (if teacher scrolls within a long answer section, and then navigates away and back, the scroll position may or may not be preserved — decide in screen brief, recommend: reset to top of question for clarity)
    - Scroll animation is smooth but not too slow (200-300ms is reasonable)

14. **Sidebar responsiveness**:
    - On desktop (>768px): Sidebar is always visible on the left (or in a fixed position)
    - On tablet (600-768px): Sidebar may be visible or collapsible (decide in screen brief)
    - On mobile (<600px): Sidebar may be hidden by default and accessible via a button ("Show questions"), or shown as a drawer that can be swiped away

### Rules and constraints

1. **Question order**: Questions are always displayed in the order defined by the assessment. No reordering.

2. **Keyboard shortcuts don't interfere with typing**: Arrow keys and J/K should not trigger navigation if focus is inside a text input or textarea. Recommend: check for activeElement being an input/textarea before triggering navigation.

3. **Breadcrumb structure**: Each level of the breadcrumb must be clickable and functional (except the current/last level, which can be inert).

4. **Submission boundaries**: Cannot navigate beyond the first or last submission. Previous button is disabled on first; next button is disabled on last.

5. **Scroll positioning**: When a new question is loaded, it should be in the viewport. Avoid leaving the question below the fold where the teacher doesn't see it.

6. **Mobile responsiveness**: Navigation patterns must work on mobile (no reliance on hover states, keyboard shortcuts are discoverable via buttons).

### Status / lifecycle behaviour

1. **Initial state**: Page loads with the first question in view. Sidebar highlights the first question. Breadcrumb shows "Assessment > Student > Question 1 of 10".

2. **Navigate to next question**: User presses down arrow or clicks next button. Page smoothly scrolls to the next question. Sidebar highlight updates. Breadcrumb updates to "Question 2 of 10".

3. **Navigate via sidebar click**: User clicks question 5 in sidebar. Page scrolls to question 5. Highlight updates. Breadcrumb updates.

4. **Navigate to next submission**: User presses N or clicks next submission button. Page loads the next student's submission and shows question 1. Sidebar is replaced with new submission's questions. Breadcrumb updates student name. Submission counter updates to "X of Y".

5. **Disabled navigation**: User is on the last question and presses down arrow (or last submission and presses N). Nothing happens. (Or button is visually disabled and click is ignored.)

---

## 8. Data and System Implications

### Core entities involved

- **Assessment**: Question count and order (needed for breadcrumb and sidebar)
- **Submission**: Student name (needed for breadcrumb)
- **Question**: Question number, maximum mark (needed for sidebar)
- **MarkingResult**: Current mark and status per question (needed for sidebar display)

### Data inputs

- Assessment ID, Student ID, Submission ID (from URL or navigation context)
- Current question index (track in component state or URL)
- Current submission index in the marking queue

### Data outputs

Display:
- Question sidebar with all questions
- Breadcrumb with assessment, student, and current question info
- Mark values per question
- Status indicators per question

Navigation actions:
- Change current question
- Change current submission
- Navigate to assessment or index

### Schema / backend implications

Queries must support:
- **Fetch submission with all questions and marks**: Get all questions for an assessment with marking results (marks, status) in a single query.
- **Fetch next/previous submission**: Query for the next/previous submission in the marking queue (requires ordering/pagination context).
- **Efficient navigation**: Navigation should not require full page reloads. Data must be available to enable client-side navigation or quick server-side fetches.

### Permissions / access rules

- Teachers can navigate only between their own submissions (own assessments).
- Cannot navigate to another teacher's submission (unless shared — workspace feature).
- Navigation context (current question, current submission) is local to the teacher's session.

### Privacy / security considerations

- Breadcrumb and sidebar do not expose sensitive data (student names are already visible on the mark details page).
- Navigation does not require additional permission checks beyond initial page access.

---

## 9. Edge Cases and Failure Modes

1. **First/last question**: Keyboard navigation at boundaries (pressing down arrow on the last question). Behavior: do nothing (or wrap to first — recommend: do nothing for clarity).

2. **Very long question list (50+ questions)**: Sidebar must remain scrollable and responsive. Avoid rendering performance issues.

3. **Keyboard shortcut conflicts**: Arrow keys or N/P keys may conflict with browser shortcuts (e.g. Ctrl+N for new window). Recommend: document shortcuts and warn if conflicts are detected. Test with common browsers.

4. **Focus management**: If teacher is editing feedback in a textarea and presses down arrow, should it navigate to the next question or move cursor down in the textarea? Recommend: move cursor in the textarea (detected by checking activeElement). Only navigate if focus is not in an input/textarea.

5. **Rapid navigation**: User clicks next question button repeatedly very quickly. Confirm UI handles rapid navigation (doesn't queue multiple requests, doesn't flicker).

6. **Navigate away with unsaved changes**: Teacher is editing feedback, then presses down arrow to navigate to the next question. Recommend: show unsaved changes warning (if feedback is in auto-save mode, this may not apply).

7. **Submission queue changes**: If the marking queue changes while teacher is navigating (e.g. a student is added or removed), the "X of Y" count and next/previous navigation may be affected. Recommend: refresh context on next navigation, or show a warning if the queue has changed.

8. **Sidebar scrolls out of view**: Current question is highlighted in sidebar, but sidebar has scrolled and the highlight is not visible. Recommend: auto-scroll sidebar to keep current question visible (JavaScript `scrollIntoView()` on the highlighted element).

9. **Mobile navigation**: Arrow keys don't work on mobile. J/K keys don't work on mobile. Recommend: on mobile, rely on buttons (previous/next) and sidebar tap navigation. Consider swipe gestures (swipe left for next question, right for previous) as a nice-to-have.

---

## 10. Screen Impact

### New screens required

None. Navigation is integrated into the Mark Details Page (feature 02).

### Existing screens impacted

- **Mark Details Page**: Add question sidebar, breadcrumb, prev/next buttons, keyboard shortcut handling.
- **Assessment Dashboard**: Clicking "start marking" may navigate to the first submission's mark details page.

### New UI states introduced

- **Highlighted question in sidebar**: Current question is visually distinct.
- **Disabled navigation buttons**: Previous/next buttons are disabled at boundaries (optional).
- **Mobile sidebar drawer**: On mobile, sidebar may be hidden and shown via drawer (optional).

### Screen briefs to create or update

- **Screen brief: 02-mark-details-page** (update with navigation UI)
  - Sidebar layout and appearance
  - Breadcrumb design and interaction
  - Previous/next button placement and design
  - Keyboard shortcut labels and help
  - Mobile sidebar (drawer or dropdown)

---

## 11. Component Implementation Notes

### Reuse guidance

- **Breadcrumb component**: Reuse the standard `Breadcrumb` component from the design system.
- **Button component**: Reuse `Button` or `IconButton` for prev/next buttons.
- **List/menu component**: Create or reuse a scrollable list component for the question sidebar.
- **Status badge**: Reuse the `StatusBadge` component or create a small `StatusIcon` component for question status indicators.

### Likely reusable patterns

- **QuestionNavigationSidebar**: Create a reusable sidebar component showing questions with status and marks. Can be reused in question-by-question view.
- **useBreadcrumbContext**: Create a custom hook that tracks and exposes breadcrumb data (assessment name, student name, current question) for use across the page.
- **useKeyboardNavigation**: Create a custom hook that handles keyboard shortcut registration (arrow keys, J/K, N/P) and calls navigation callbacks. Can be reused in other workflows.
- **NavigationButtonGroup**: Create a reusable component for prev/next buttons with proper labelling and disabled states.
- **useMarkingQueueContext**: Create a hook that tracks the current submission position in the marking queue (current index, total count, previous/next submission IDs).

### Implementation strategy

1. Create the breadcrumb component and integrate it into the mark details page header.
2. Create the question sidebar component showing questions with marks and status.
3. Add keyboard event listeners for arrow keys, J/K, and N/P using a custom hook.
4. Implement question jump logic (scroll to question or section navigation).
5. Implement submission navigation (fetch next/previous submission and update page).
6. Add previous/next buttons for question and submission navigation.
7. Handle mobile responsiveness (sidebar drawer, button visibility).
8. Test navigation with various submission sizes (5 questions, 30 questions, 100+ questions).

---

## 12. Observability and Supportability

### Logging / monitoring needs

- **Question navigation frequency**: Log which questions teachers navigate to most often (identify difficult questions or navigation patterns).
- **Navigation latency**: Log time to navigate between questions (identify performance issues).
- **Keyboard shortcut usage**: Log which shortcuts are used and how often (identify most-used shortcuts).
- **Submission navigation frequency**: Log how often teachers use next/previous submission buttons (vs. returning to index).
- **Mobile navigation patterns**: Log navigation behavior on mobile (swipes, button clicks, sidebar usage).

### Support / admin considerations

- Teachers may report "keyboard shortcuts don't work" — log shortcut events to diagnose.
- Teachers may report "navigation is slow" — log navigation latency to identify bottlenecks.
- Administrators may want to understand navigation patterns to improve UX (e.g. "which questions do teachers navigate to most frequently?").

### Audit trail requirements

- Navigation and submission queue position should not require audit logging (they are not state changes, just workflow actions).
- However, logging navigation patterns for analytics/insights is valuable.

---

## 13. Acceptance Criteria

1. **Question sidebar displays all questions**: Question sidebar shows all questions in the submission with question number, marks awarded/max, and status indicator.

2. **Sidebar click navigates to question**: Clicking a question in the sidebar scrolls the page to that question and updates the highlight in the sidebar.

3. **Current question is highlighted**: The question currently in view is visually highlighted in the sidebar. Highlight updates when navigating to a different question.

4. **Breadcrumb shows correct position**: Breadcrumb displays "Assessment Name > Student Name > Question X of Y" and updates correctly when navigating questions or submissions.

5. **Breadcrumb navigation works**: Clicking "Assessment Name" navigates to assessment view. Clicking "Student Name" navigates to submission list. These clicks use the browser history or explicit navigation (decide on approach).

6. **Arrow keys navigate between questions**: Pressing up/down arrow keys moves between questions without page reload. Works globally (not interfered by text input in textarea).

7. **J/K keys navigate between questions**: Pressing J for next question and K for previous question work (optional, but if included, must work correctly).

8. **N/P keys navigate between submissions**: Pressing N for next submission and P for previous submission navigate to the next/previous student and load their first question.

9. **Previous/next buttons work**: Clicking "Previous question" moves to previous question. Clicking "Next question" moves to next. Clicking "Previous submission" and "Next submission" move between students.

10. **Submission position is displayed**: Page shows "Submission X of Y" to indicate position in the marking queue. This updates when navigating between submissions.

---

## 14. QA Scenarios

### Happy path

1. Teacher opens mark details page for the first student's submission.
2. Sidebar shows all 10 questions with marks and status.
3. Question 1 is highlighted in the sidebar.
4. Breadcrumb shows "Assessment Name > Student 1 > Question 1 of 10".
5. Teacher presses down arrow. Page scrolls to question 2. Sidebar highlight updates. Breadcrumb updates to "Question 2 of 10".
6. Teacher clicks question 5 in the sidebar. Page jumps to question 5. Sidebar highlight updates. Breadcrumb updates to "Question 5 of 10".
7. Teacher presses N to move to the next submission. Page loads the next student. Sidebar shows that student's questions. Breadcrumb shows new student name. "Submission 2 of 30" is displayed.
8. Teacher clicks on the student name in the breadcrumb. Page navigates to the submission list/index.

### Edge cases

1. **Single question submission**: Create a submission with only 1 question. Sidebar shows one item. Previous/next question buttons are disabled. Navigation works correctly.

2. **Many questions (50+)**: Create a submission with 50 questions. Sidebar is scrollable. Clicking questions in the middle and bottom of the list navigates correctly. Current question highlight remains visible (sidebar scrolls to keep it in view).

3. **Long question text**: Question text is long (multiple lines). Sidebar still displays cleanly. Mark and status are visible even with long text.

4. **Rapid keyboard navigation**: User rapidly presses down arrow 5 times. Page navigates smoothly through 5 questions without lag or skipping.

5. **Keyboard navigation at boundary**: User is on question 1 and presses up arrow. Nothing happens (or wraps to last question). User is on last question and presses down arrow. Nothing happens.

### Permission / security checks

1. **Cannot navigate to another teacher's submission**: User navigates to submission 1 of 30 (their own). Try to manually edit the URL to navigate to another teacher's submission. Confirm access is denied or navigation fails.

---

## 15. Open Questions

1. **Sidebar always visible or collapsible?**: On desktop, should the sidebar always be visible, or should it be collapsible? Recommend: always visible on desktop (>768px) for clarity. Collapsible on tablet. Drawer on mobile.

2. **Scroll position memory**: When teacher navigates to question 1, scrolls down, then navigates to question 2, and then navigates back to question 1, should the page scroll back to where they were? Recommend: no — reset to top of question for clarity. Scrolling is a user action, not state worth preserving.

3. **Keyboard shortcut help**: Should there be a help modal or tooltip showing available keyboard shortcuts? Recommend: yes, include a "Help" or "?" button that shows shortcuts. Or show shortcuts in onboarding.

4. **Question grouping**: If the assessment has sections (e.g. "Part A", "Part B"), should the sidebar show grouping? Recommend: not in V1, but architecture should support it. Display all questions flat for now.

5. **Mobile swipe navigation**: Should swiping left/right move between questions? Recommend: as a nice-to-have after V1. In V1, buttons and arrow keys are sufficient.

6. **Breadcrumb abbreviation on mobile**: On mobile, breadcrumb may be long. Should it abbreviate (e.g. "...> Q5 of 10") or stack? Recommend: abbreviate to "Student > Q5 of 10" or use a dropdown. Exact design in screen brief.

---

## 16. Final Implementation Brief

**Navigation is the circulatory system of the marking workflow.** Teachers spend a significant portion of their time moving between questions and submissions. Navigation must be fast, intuitive, and always clear about position.

**Key implementation priorities:**

1. **Speed**: Navigation between questions should be instant or nearly instant (no page reloads, no loading spinners). Keyboard navigation should feel responsive.

2. **Clarity of position**: Breadcrumb and sidebar highlight should always show exactly where the teacher is in the workflow. No ambiguity.

3. **Multiple pathways**: Support different navigation styles (sidebar click, keyboard shortcuts, buttons) so teachers can work the way they prefer.

4. **Keyboard accessibility**: All navigation must work via keyboard for accessibility and power users. Document shortcuts.

5. **Responsive design**: Navigation must work on desktop (sidebar), tablet (flexible), and mobile (buttons, drawer).

**Avoid over-engineering.** A clean sidebar, a breadcrumb, prev/next buttons, and keyboard shortcuts are sufficient for V1. Fancy animations, multiple view modes, or AI-driven navigation can be added later.

**Navigation should be invisible — teachers should not think about navigating, they should just navigate. Make it fast and obvious.**

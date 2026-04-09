# Mark Details Page

## 1. Feature Metadata

| Item | Value |
|------|-------|
| Feature name | Mark Details Page |
| Parent stage | Stage 6: Review and Mark Details Workspace |
| Sub-stage | Submission Detail View and Review |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

---

## 2. Overview

### What is this feature?

The Mark Details Page is the primary workspace where teachers review, approve, and edit marks for a single student submission. It is the most important screen in the entire product — teachers spend the majority of their time here.

The page displays:
- The student's full submission (PDFs, images, or text answers) alongside the marks awarded for each question
- Question number, question text, maximum mark, and mark awarded
- AI-generated rationale and explanation for each mark
- Confidence indicator for each question (where available)
- Teacher feedback and comments
- Original answer content (images, handwriting, typed text) for each question
- Navigation between questions
- Edit mode toggle for adjusting marks and feedback
- Approval workflow controls (mark as reviewed, approve submission)

The layout must be submission-first: teachers see the full submission as the primary context, and marks/feedback are integrated alongside the content. The page uses a split-pane or integrated view to show submission content (left) alongside marking output (right), or stacked on mobile.

### Why are we building it?

Teachers cannot effectively review marks without being able to see the original student work. Without this page, teachers have no way to:
- verify that AI marks are correct by comparing to actual student work
- understand why a mark was awarded (what did the student write that justified the mark?)
- spot errors or inconsistencies in extraction or marking
- add their own feedback or explanatory comments
- edit marks that are incorrect
- make confident decisions about approving marks for sharing with students

This page is where teacher trust in the system is built or lost. If marks feel disconnected from the work, or if teachers cannot easily verify and edit marks, the product will fail.

### Primary user

Classroom teacher reviewing and approving marks for one student's submission.

### Secondary users

- School administrator reviewing marks across multiple teachers (not V1)
- Teaching team lead overseeing marking quality
- Student viewing their own marks and feedback (separate, read-only screen — out of scope)

---

## 3. Problem to Solve

### User problem

Teachers need to understand why a student was given a particular mark. They need to see the student's actual work (answers) alongside the marks and feedback to verify accuracy and spot errors. Without this ability, teachers cannot confidently approve marks or explain marks to students.

Teachers also need to be able to correct marks when the AI got it wrong, and add their own feedback or notes.

### User outcome

Teachers can quickly navigate through each question in a submission, see the original answer and the awarded mark side-by-side, understand the rationale, spot errors, make edits if needed, and move to the next question. The page should feel fast and intuitive — teachers should be able to review a full submission in minutes, not hours.

### Business / product outcome

Clear, trustworthy marking workflow:
- increases teacher adoption (marks feel reliable and editable)
- improves marking accuracy (teachers can spot and fix errors)
- provides evidence for sharing with students (marks are tied to work and rationale)
- enables insights into AI performance (teachers can flag where the AI consistently fails)
- reduces support burden (fewer "why did my student get that mark?" complaints)

---

## 4. Product Context

### Where this sits in the workflow

The Mark Details Page is accessed from the Marks and Submissions Index by clicking a submission row. Teachers navigate here after:
1. Selecting an assessment from the dashboard
2. Viewing the Marks and Submissions Index
3. Clicking a submission to open its details

The page is the submission-review hub. From here, teachers:
- review all questions and marks for the submission
- edit marks if incorrect
- add feedback or notes
- mark questions/submission as reviewed
- approve the submission
- navigate to the next/previous submission without returning to the index

### Dependencies

- **Stage 1 (Data Model & Realtime)**: Requires submission, question, marking result, and teacher feedback data structures.
- **Stage 3 (Assessment and Question Setup)**: Assessment and question definitions, including question text, maximum marks, and rubric.
- **Stage 5 (Marking Pipeline)**: Marking results (marks awarded, rationale, confidence) must be available and accurate.
- **Marks and Submissions Index**: Must link to this page correctly with assessment and student context.
- **Mark Editing**: In-page editing of marks and feedback (see feature 03).
- **Approval Workflow**: Marks must support review/approval states before sharing (see feature 05).

### Related product areas

- **Question-by-question view** (future): May provide an alternative view (all students' answers to question 1, then all to question 2, etc.). The detail page would be submission-first by default.
- **Shared marks/student views**: When marks are approved, a read-only version of this page can be shared with students.
- **Marks export / reports**: Marks from this page feed into exports and reports (see Stage 6).
- **Re-marking**: Initiated from this page when teacher wants to reprocess a question with updated rubric (see feature 06).

---

## 5. Scope

### In scope for V1

- **Single submission review view** showing all questions for one submission with marks, rationale, and original answer content
- **Submission content display** (images, PDFs, text) alongside marks and feedback
- **Question navigation sidebar** showing all questions with mark status and jump-to links
- **Mark display** (mark awarded / max mark, percentage, confidence indicator if available)
- **AI rationale display** (explanation for why this mark was awarded)
- **Teacher feedback editing** (add or edit teacher-written comments/feedback for each question)
- **Question status indicators** (marked, reviewed, needs review, flagged)
- **Mark editing in inline mode** (click mark value to edit, click rationale to edit)
- **Submission-level actions** (mark as reviewed, approve submission, re-mark submission)
- **Navigation between questions** (sidebar, or previous/next question buttons)
- **Navigation between submissions** (previous/next student without returning to index)
- **Breadcrumb** showing current position (Assessment > Student Name > Question 3)
- **Loading and error states** (fetching submission details, marking failed, etc.)
- **Responsive layout** for desktop (two-pane) and mobile/tablet (stacked or single-pane)

### Out of scope for V1

- Annotations or highlighting on submission content (can be added later)
- Rubric display inline with questions (rubric is background knowledge, not needed on every question)
- Comparison view showing previous marks for the same student on other assessments (future analytics feature)
- Handwriting conversion or OCR display (extraction happens in Stage 3; display here assumes it's already done)
- Collaborative comments or teacher-to-teacher feedback on the submission (workspace feature, not V1)
- AI re-marking explanations (why did it mark differently this time?) — can be added in later iteration
- Media playback (if students submitted audio/video) — unlikely in academic marking context, not V1
- Custom formatting or rich-text editor for teacher feedback (plain text or basic markdown for V1)

### V1 product decisions

1. **Submission-first layout**: The page shows the full submission (or current question from it) as the primary context. Questions and marks are integrated with the submission content, not in a separate sidebar or pane.

2. **Question-by-question flow**: Teachers navigate question-by-question through the submission (not question-by-question across all students). This matches the submission-first mental model.

3. **Inline editing, not modals**: Mark editing happens inline (click to edit, blur to save) rather than in modals or side panels. This keeps the flow fast and uninterrupted.

4. **Rationale display, not edit**: Teachers can view AI rationale but not edit it directly (they can add their own feedback instead). This preserves the distinction between AI reasoning and teacher commentary.

5. **No mark history in V1**: Marks show current values only. Edit history is logged (for audit) but not displayed to the teacher in V1 (can be added later).

6. **Simple question layout**: Questions are displayed with their full answer content (not just the first line). Long answers may be scrollable within a container, but teacher sees full context.

---

## 6. User Stories

**US-001**: As a teacher, I want to see the student's answer alongside the mark awarded so that I can verify the mark is correct.

**US-002**: As a teacher, I want to read the AI's rationale for the mark so that I understand why the student received that score.

**US-003**: As a teacher, I want to quickly edit a mark if it's incorrect so that I don't have to leave the page and come back.

**US-004**: As a teacher, I want to add my own feedback or comments for each question so that I can provide actionable guidance to the student.

**US-005**: As a teacher, I want to navigate between questions without scrolling all the way through the page so that I can review large submissions efficiently.

**US-006**: As a teacher, I want to move to the next student's submission without returning to the index so that I can work through my marking queue smoothly.

**US-007**: As a teacher, I want to mark a submission as reviewed so that I can track which submissions I've looked at.

**US-008**: As a teacher, I want to approve a submission so that I can prepare it for sharing with the student.

**US-009**: As a teacher, I want to see confidence indicators so that I can identify questions where the AI is uncertain.

**US-010**: As a teacher, I want to use keyboard shortcuts to navigate quickly so that I can work efficiently without touching the mouse.

---

## 7. Functional Requirements

### Core behaviour

1. **Load and display submission**: When the page loads, fetch the submission, assessment, questions, and marking results for the selected student. Display the submission content (images, PDF pages, or text) alongside question marks and feedback.

2. **Question display structure**:
   - Question number (e.g. "Question 1")
   - Question text (e.g. "Describe photosynthesis in 50-100 words.")
   - Student's answer or submission content for this question (image, PDF section, or text)
   - Mark awarded (e.g. "7/10")
   - Percentage (e.g. "70%")
   - AI rationale (e.g. "The answer correctly identifies three main steps and uses appropriate terminology. However, the explanation of energy conversion could be more detailed.")
   - Confidence indicator (optional, e.g. "Confidence: High" or a confidence score)
   - Teacher feedback section (initially empty or showing existing feedback)
   - Question status indicator (marked, reviewed, needs review, flagged)

3. **Question sidebar/navigator**:
   - Vertical list of all questions in the submission
   - Each question shows: question number, marks awarded/max, status indicator
   - Clicking a question in the sidebar scrolls/navigates to that question on the main content area
   - Current question is highlighted or bolded in the sidebar
   - Sidebar is scrollable if there are many questions

4. **Breadcrumb navigation**: Display current position as "Assessment Name > Student Name > Question 3 of 10" (or similar). Clicking on Assessment or Student name takes you back to the index or assessment view.

5. **Mark display and editing**:
   - Mark is shown as "X / Y" (e.g. "7 / 10")
   - Click on the mark value to enter edit mode
   - Edit mode shows a numeric input field with range validation (0 to max mark for this question)
   - Blur or press Enter to save. Show confirmation message (e.g. "Mark updated to 7/10").
   - If edit fails, show error and revert to previous value

6. **Rationale display**: Show AI-generated rationale as read-only text. No direct editing (but teacher can add their own feedback separately).

7. **Confidence indicator**: If available in the marking result, display confidence level (e.g. "High", "Medium", "Low") or confidence percentage. Colour-code: green for high, yellow for medium, red for low.

8. **Teacher feedback section**:
   - Heading: "Your Feedback"
   - Textarea or contenteditable div for teacher to write feedback (initially empty or showing existing feedback)
   - Auto-save on blur or explicit save button (recommend auto-save for speed)
   - Show "saved" confirmation
   - Character counter (optional)

9. **Question status indicator**:
   - Mark: `marked` (AI just marked it, not yet reviewed)
   - Review: `reviewed` (teacher has looked at it)
   - Action: `needs_review` (teacher flagged it for follow-up)
   - Flag: `flagged` (extraction error, re-mark suggested, or confidence too low)
   - Clicking status indicator allows teacher to change it (cycle through statuses or show a dropdown)

10. **Navigation between questions**:
    - Previous/next question buttons (or arrow keys: up/down)
    - Question sidebar jump-to
    - Keyboard shortcuts: up/down arrow to move between questions (or J/K in vi mode)
    - When navigating, scroll to keep the current question in view

11. **Navigation between submissions**:
    - Previous/next submission buttons at the top or bottom of the page
    - Keyboard shortcut: N for next submission, P for previous submission
    - When navigating to next/previous submission, maintain scroll position or jump to first question
    - Show submission count (e.g. "3 of 30") to indicate position in the queue

12. **Mark submission as reviewed**:
    - Button or toggle to mark entire submission as reviewed
    - Once toggled, submission status changes from `marked` to `reviewed`
    - This change is reflected on the index and in subsequent navigation

13. **Approve submission**:
    - Button to approve submission (visible only when submission is in `reviewed` state)
    - Shows confirmation (e.g. "Are you sure? This will make marks visible to students.")
    - Once approved, marks are locked (teacher cannot edit marks further, or can but with a warning)
    - (Note: The approval workflow is more detailed in feature 05, but basic approve action must work here)

14. **Re-mark submission**:
    - Button to trigger re-marking of entire submission or individual question
    - Opens a dialog asking: "Re-mark entire submission?" with options for "Yes" or "Cancel"
    - If confirmed, initiates async marking job and shows progress
    - Navigates user to a loading/pending state until re-mark completes

15. **Loading state**: While fetching submission data, show skeleton loaders for question sections. Do not block interaction — allow navigation UI to be ready.

16. **Error state**: If fetch fails or marking failed, show error message with retry button. Provide option to return to the index.

### Rules and constraints

1. **Mark bounds**: Mark awarded must be >= 0 and <= maximum mark for that question. Enforce validation in the edit UI.

2. **Read-only for approved submissions**: Once a submission is approved, marks should be locked (display only, not editable) in V1. Teachers cannot change an approved mark without unapproving first. (Can be relaxed in later iteration if needed.)

3. **Question order**: Questions are displayed in the order they appear in the assessment, not in any custom order.

4. **Feedback visibility**: Teacher feedback is visible to the teacher and (later) to the student. Do not display internal system notes or private comments as teacher feedback.

5. **Confidence indicators**: If confidence data is not available for a question, do not display "Confidence: Unknown" — simply omit the indicator.

6. **Rationale source**: AI rationale is generated by the marking pipeline and should be displayed as-is, without editing or modification by the teacher. It is evidence, not opinion.

7. **Keyboard accessibility**: All interactive elements must be keyboard accessible. Buttons must be focusable. Textareas must be writable. Shortcuts must not conflict with browser defaults.

### Status / lifecycle behaviour

1. **Initial state**: When the submission first loads, it is in the state it was last marked/approved. If marked but not reviewed, show "Needs review" indicator.

2. **Editing marks**: When a teacher edits a mark, the submission transitions from `reviewed` back to `needs_review` or reverts to `marked` (product decision: recommend requiring explicit "mark as reviewed" again after edits).

3. **Adding feedback**: Adding teacher feedback does not change submission status automatically.

4. **Marking as reviewed**: Clicking "Mark as reviewed" transitions submission from `marked` to `reviewed`.

5. **Approving**: Clicking "Approve" transitions from `reviewed` to `approved` (locks marks in V1).

6. **Re-marking**: Clicking "Re-mark" transitions submission to a temporary `re-marking` state and shows progress. On completion, marks are updated and status reverts to `marked` (requires explicit review/approval again).

---

## 8. Data and System Implications

### Core entities involved

- **Assessment**: Assessment definition (questions, rubric, max marks per question)
- **Submission**: Student submission containing original content (images, PDFs, text)
- **Question**: Individual question in the assessment
- **MarkingResult**: Per-question marks, rationale, confidence
- **TeacherFeedback**: Teacher-written feedback for each question
- **SubmissionReview**: Submission-level review state (reviewed, approved, etc.)

### Data inputs

- Assessment ID, Student ID, Submission ID (from URL or navigation)
- Current review/approval state from database

### Data outputs

Display:
- Question text, max mark, student answer content
- Mark awarded (from marking result)
- AI rationale (from marking result)
- Confidence (from marking result, if available)
- Teacher feedback (from teacher feedback record)

Mutations:
- Updated mark value (saved to marking result)
- Updated teacher feedback (saved to teacher feedback record)
- Updated submission status (reviewed, approved, re-marking initiated)

### Schema / backend implications

Queries must support:
- **Fetch submission with details**: Get submission content, questions, marks, rationale, and confidence in a single query (or minimal queries with batching).
- **Fetch teacher feedback**: Get existing feedback for each question.
- **Update mark**: Atomic update of mark value with timestamp and user ID (for audit).
- **Update feedback**: Atomic update of feedback text with timestamp.
- **Update submission status**: Atomic update of review/approval status.
- **Initiate re-marking**: Create a new marking job for the submission (or individual questions) with reference to the original marking result for comparison.

### Permissions / access rules

- Teachers can view and edit submissions they own (their own assessments).
- Teachers cannot view submissions from other teachers' assessments (unless shared — workspace feature).
- Once a submission is approved, editing may require explicit permission (recommend: teachers can still edit their own submissions, but cannot change once shared to student).

### Privacy / security considerations

- Submission content may contain student handwriting, personal information, or sensitive data. Ensure it is only visible to authorised teachers.
- Teacher feedback is internal (not visible to students until explicitly shared).
- Edit history (who changed what, when) must be logged for audit purposes but not exposed to teachers in V1.
- Marks are sensitive — ensure they are not exposed in error messages, logs, or analytics without permission.

---

## 9. Edge Cases and Failure Modes

1. **Submission with many questions (50+)**: Page must remain responsive. Use virtualisation or lazy-loading if needed to avoid rendering all questions at once. Sidebar navigation should remain snappy.

2. **Very long answer text**: Student answer may be a full essay or lengthy response. Display in a scrollable container within the question section. Do not break layout.

3. **Multiple images for one question**: If a question has multiple answer images (e.g. student submitted 3 handwritten pages), display them in a carousel or stacked view within the question.

4. **PDF submission**: If the entire submission is a PDF with multiple pages, display one or more pages per question. Must handle pagination and page navigation correctly.

5. **Confidence not available**: If the marking result does not include confidence data, omit the confidence indicator. Do not show "Confidence: 0%" or "Unknown".

6. **No teacher feedback yet**: If a question has no teacher feedback, show the feedback section as empty but ready for input (placeholder text: "Click to add feedback").

7. **Re-mark initiated but takes a long time**: Show progress spinner and allow teacher to navigate away or close the page. The re-marking job continues in the background and the page will update when complete (or on next load).

8. **Mark is at max or minimum**: If mark is already 0, previous-question button is disabled. If mark is at max, next-question button disabled. (Or buttons are always enabled but have no effect — decide in screen brief.)

9. **Submission has been modified since this page loaded**: If the teacher is reviewing the page for a long time and another teacher (or process) updates the submission, show a warning: "This submission has been updated. Refresh to see the latest changes."

10. **Teacher attempts to approve without reviewing**: Show a warning or confirmation: "Are you sure? It's recommended to mark as reviewed first. Continue?"

11. **Mark edit fails (server error)**: Show error toast and revert the mark to previous value. Provide a retry button or link to contact support.

12. **Feedback auto-save fails**: Show error indicator next to the feedback section. Provide a manual save button or indicate "Unsaved changes". Do not lose the teacher's feedback.

---

## 10. Screen Impact

### New screens required

- **Mark Details Page screen**: The primary submission review interface. Screen brief to be created in 07-review-and-mark-details-screens.

### Existing screens impacted

- **Marks and Submissions Index**: Clicking a row must navigate to this page with correct assessment and student context.
- **Assessment Dashboard** (from Stage 4): May include a "start marking" button that navigates to the first submission's mark details page.

### New UI states introduced

- **Loading state**: Submission details loading, show skeleton loaders.
- **Editing state**: Mark or feedback is being edited (input field focused).
- **Unsaved changes state**: Mark or feedback changed but not yet saved.
- **Saving state**: Mutation in flight, show spinner or greyed-out controls.
- **Error state**: Fetch failed, save failed, marking failed.
- **Approved state**: Submission is approved, marks are locked.
- **Re-marking state**: Re-marking in progress, show progress indicator.
- **Flagged state**: Submission or question has a warning (extraction error, confidence too low, etc.).

### Screen briefs to create or update

- **Screen brief: 02-mark-details-page** (new, in 07-review-and-mark-details-screens)
  - Layout options (two-pane, stacked), question display structure, mark editing UI, feedback section, navigation patterns
  - Question sidebar component, breadcrumb, submission nav buttons
  - Responsive layouts for desktop (two-pane), tablet (flexible), mobile (stacked)
  - Keyboard shortcuts documentation

---

## 11. Component Implementation Notes

### Reuse guidance

- **Question card / section**: Create a reusable `QuestionSection` component in `/components/features/mark-details` that renders one question with its answer, mark, rationale, and feedback sections. This can be reused in the question-by-question view (future).
- **Mark display and edit**: Reuse or extend an inline-edit component (e.g. `EditableValue` or `InlineEdit`) for the mark field.
- **Feedback textarea**: Reuse the standard `Textarea` component from the design system, with auto-save integration.
- **Confidence badge**: Reuse or extend the `Badge` component for confidence indicators.
- **Status indicator**: Reuse the `StatusBadge` component for question/submission status.
- **Breadcrumb**: Reuse the `Breadcrumb` component from the design system.
- **Button group**: Reuse `ButtonGroup` for navigation buttons (prev/next submission, prev/next question).

### Likely reusable patterns

- **QuestionNavigationSidebar**: Create a reusable sidebar component for jumping between questions. Can be reused in question-by-question view.
- **SubmissionContentRenderer**: Create a utility/component to render different submission content types (PDF, images, text) in a consistent way. Reuse across mark details and student-facing mark view.
- **AutoSaveForm**: Create a custom hook (`useAutoSave`) or wrapper component that auto-saves form changes with visual feedback (spinner, checkmark, error toast).
- **MarkingJobProgressTracker**: Create a hook (`useMarkingJobProgress`) that subscribes to re-marking job status and updates the UI.
- **KeyboardShortcuts**: Create a hook (`useMarkDetailsKeyboard`) that binds keyboard shortcuts (J/K, N/P, arrow keys, etc.) to navigation and action handlers.

### Implementation strategy

1. Start with the page layout: two-pane (content + questions sidebar) or decide on responsive approach.
2. Build the question section component to display one question with its answer, mark, and rationale.
3. Add mark editing (inline click-to-edit).
4. Add feedback section and auto-save.
5. Add question sidebar and navigation between questions.
6. Add submission nav (prev/next submission).
7. Add breadcrumb and status indicators.
8. Integrate approval workflow controls (review, approve buttons).
9. Add keyboard shortcuts.
10. Handle loading, error, and edge-case states.
11. Test with various submission types (many questions, long answers, PDFs, images, mixed content).

---

## 12. Observability and Supportability

### Logging / monitoring needs

- **Page load duration**: Log time to fetch submission, questions, marks, and feedback (identify slow queries).
- **Mark edit success/failure**: Log every mark edit, including old value, new value, user, timestamp.
- **Feedback save success/failure**: Log feedback changes.
- **Re-mark job initiation and completion**: Log when re-mark is triggered and when it completes (identify long-running jobs).
- **Keyboard shortcut usage**: Log which shortcuts are used and how often (identify most-used shortcuts for mobile/tablet design).
- **Question navigation patterns**: Log which questions are viewed, in what order, how long spent per question (identify difficult or confusing questions).
- **Error rates**: Track failures to load submission, save edits, auto-save feedback.

### Support / admin considerations

- Support staff should be able to view a teacher's mark details page and help diagnose issues (not V1, but log relevant data).
- Teachers may report "my feedback didn't save" — log auto-save attempts to diagnose.
- Teachers may report "re-marking is slow" — log job duration and queue depth to identify bottlenecks.
- Administrators may want to review marking patterns (e.g. "Which questions are teachers struggling with?") — log question-level data.

### Audit trail requirements

- Record every mark change: old value, new value, who changed it, when.
- Record every feedback change: old text, new text, who changed it, when.
- Record every submission status change: old status, new status, who changed it, when.
- Record every re-mark initiation: who initiated it, for which questions, why (if provided).
- These audit trails must be immutable and queryable (for compliance and support).

---

## 13. Acceptance Criteria

1. **Submission loads correctly**: When the page loads, the submission details (student name, all questions, marks, rationale, feedback) are displayed correctly. Load time is <2 seconds for typical submissions (10 questions, mix of text and images).

2. **Mark display is accurate**: Each question shows the correct mark awarded and correct maximum mark. Percentage is calculated correctly. Confidence indicator (if available) is displayed and colour-coded appropriately.

3. **Question navigation works**: Clicking a question in the sidebar scrolls/navigates to that question. Previous/next question buttons work correctly. Keyboard shortcuts (J/K or arrow keys) navigate between questions without errors.

4. **Mark editing works**: Clicking a mark value opens edit mode. Teacher can enter a new value. Pressing Enter or blurring saves the mark. Save confirmation is shown. Validation prevents invalid values (negative, above max).

5. **Feedback can be added and saved**: Textarea in feedback section is writable. Teacher can type feedback. Feedback is auto-saved (or explicitly saved) on blur. Confirmation is shown. Feedback persists on page reload.

6. **Submission navigation works**: Previous/next submission buttons navigate to the previous/next student in the queue. URL and breadcrumb update correctly. Keyboard shortcuts (N/P) work correctly.

7. **Submission review/approval works**: Teacher can click "Mark as reviewed" button and submission status changes. Teacher can click "Approve" button and submission status changes to approved. Status changes are visible on the index on next reload (or via real-time update).

8. **Breadcrumb shows correct context**: Breadcrumb displays "Assessment > Student Name > Question X of Y" and updates as teacher navigates questions and submissions.

9. **Keyboard shortcuts are functional**: J/K (or arrow keys) navigate between questions. N/P navigate between submissions. No shortcuts conflict with browser defaults or accessibility requirements.

10. **Page remains responsive**: Page with 30+ questions and long answer text remains responsive (no lag when scrolling, clicking, or typing feedback).

---

## 14. QA Scenarios

### Happy path

1. Teacher navigates to the mark details page for a submission (from index).
2. Page loads and displays all questions with marks and rationale.
3. Teacher scrolls through a few questions, reading the student's answers and AI marks.
4. Teacher notices question 5 was marked 6/10 but the answer looks better — clicks the mark to edit.
5. Teacher changes the mark to 8/10 and presses Enter. Confirmation shown.
6. Teacher scrolls to question 5's feedback section and types "Well-explained answer with good use of terminology."
7. Feedback auto-saves.
8. Teacher clicks "Mark as reviewed" button at the top or bottom of the page.
9. Submission status updates to "reviewed".
10. Teacher clicks "Approve submission" button.
11. Confirmation dialog shown. Teacher confirms.
12. Submission status updates to "approved".
13. Teacher clicks "Next submission" button to move to the next student.
14. Mark details page loads for the next student.

### Edge cases

1. **Large submission (50+ questions)**: Load the mark details page for a submission with 50+ questions and long answer text. Confirm page loads smoothly. Scroll through the question sidebar — confirm it remains responsive. Click on a question in the middle of the list — confirm navigation is fast.

2. **Long answer text**: Create a submission where one question's answer is a full essay (1000+ words). Confirm the answer displays in a scrollable container without breaking layout. Confirm mark and feedback sections are still accessible.

3. **Mixed content types**: Create a submission with a mix of typed answers, images, and PDF pages. Confirm all content types display correctly alongside marks and feedback.

4. **Edit mark on an approved submission**: Create a submission and approve it. Attempt to edit a mark. Confirm the UI prevents editing (marks locked) or shows a warning.

5. **Feedback with special characters**: Create feedback containing emojis, smart quotes, or non-ASCII characters (e.g. "Bien!"). Confirm feedback saves and displays correctly.

6. **Navigate between submissions repeatedly**: Open mark details for submission A. Navigate to B using next button. Navigate back to A using previous button. Confirm both pages load correctly and state is not confused.

7. **Re-mark submission**: Click re-mark button. Confirm progress indicator is shown. Wait for re-mark to complete (or simulate completion). Confirm marks are updated and status is reset to `marked`.

### Permission / security checks

1. **Teacher A cannot edit teacher B's submissions**: Create submissions for two different teachers. Attempt to open and edit submission from teacher B as teacher A. Confirm access is denied or submission cannot be edited.

2. **Unauthenticated user cannot access page**: Log out and try to access the mark details page directly via URL. Confirm redirect to login.

3. **Teacher feedback is not exposed in logs or errors**: Edit a mark or feedback. Check server logs (if visible) to confirm sensitive information is not logged in plaintext.

### Failure / recovery checks

1. **Network failure during load**: Simulate network error when loading submission details. Confirm error message is shown and retry button is functional.

2. **Mark save fails**: Simulate server error when saving a mark edit. Confirm error is shown and previous mark value is restored. Confirm teacher can retry.

3. **Feedback auto-save fails**: Simulate server error during feedback auto-save. Confirm error indicator is shown. Confirm teacher can manually save or feedback is retained until connection is restored.

4. **Re-mark job fails**: Simulate re-marking job failure. Confirm error is shown and teacher can retry or view the original submission.

5. **Submission updated by another user**: If another system or user updates this submission while the teacher is viewing it, confirm a warning is shown on next activity (e.g. "Submission updated. Refresh to see latest.").

---

## 15. Open Questions

1. **Layout on tablet/mobile**: Should the page use a two-pane layout on all screen sizes, or switch to stacked layout on smaller screens? Recommend: two-pane on desktop/large tablet, stacked on mobile. Screen brief should clarify exact breakpoints.

2. **Mark edit confirmation**: Should saving a mark edit require explicit confirmation or just auto-save? Recommend: auto-save on blur with visual confirmation (toast or inline checkmark) to keep flow fast.

3. **Feedback character limit**: Should there be a character limit for teacher feedback? Recommend: soft limit (e.g. 2000 characters) with warning, no hard limit. Character counter optional.

4. **Question numbering**: Should questions be numbered 1-10, or should they include section/part numbering (e.g. "1a, 1b, 2a")? Recommend: follow the question text from the assessment definition (if it says "1a", display "1a").

5. **Scrolling to current question**: When navigating between questions, should the page auto-scroll to the current question or stay at the top? Recommend: auto-scroll so the question is visible, but respect user's manual scroll (don't auto-scroll if they've scrolled elsewhere intentionally).

6. **Confidence indicator style**: Should confidence be shown as text ("High"), a number ("92%"), or a visual indicator (stars, gauge)? Recommend: text + colour for simplicity in V1. Can add visual enhancements later.

7. **Mark locked after approval**: In V1, should marks be completely locked after approval, or should teachers be able to edit them with a warning? Recommend: locked (no edit allowed) to emphasize the finality of approval. Can be relaxed in later iteration.

8. **Bulk feedback templates**: Should teachers be able to save/reuse feedback snippets (e.g. "Good work, but check your spelling")? Recommend: out of scope for V1, can be added as a productivity feature later.

---

## 16. Final Implementation Brief

**The Mark Details Page is the heart of the marking workflow. This is where teacher trust in the system is built or broken.**

Teachers must feel confident that marks are correct by seeing the original student work alongside the awarded mark and AI rationale. Marks must be editable with minimal friction — inline click-to-edit, not modal-heavy. Navigation must be fast — teachers should be able to review a full submission and move to the next one in minutes.

**Key implementation priorities:**

1. **Submission-first mental model**: The page structure must prioritize the submission content (student's answer) over everything else. Marks and feedback are integrated with the content, not separated into side panels or modals.

2. **Speed and responsiveness**: Page must load quickly (<2 seconds) and remain responsive even with many questions and long answer text. Use virtualisation, lazy-loading, or progressive rendering if needed.

3. **Clear mark editing**: Mark editing must feel fast and low-friction. Click the mark value, type the new value, press Enter to save. Show clear confirmation. Handle validation without breaking workflow.

4. **Feedback integration**: Feedback section must be always visible and easy to write in. Auto-save feedback so teachers don't worry about losing work. Show clear save confirmation.

5. **Fast navigation**: Previous/next buttons, question sidebar, and keyboard shortcuts must allow teachers to move through a 20+ question submission without friction.

6. **Trust through transparency**: Confidence indicators, rationale text, and edit history (logged, not displayed) should all communicate that the system is understandable and trustworthy.

**Do not over-engineer the initial version.** A clean layout with submission content, question sections, inline mark editing, and feedback support is enough for V1. Extras like annotations, comparisons, or AI explanations can be added incrementally.

**This page will be open for hours at a time during marking sessions. Make it fast, clear, and pleasant to use.**

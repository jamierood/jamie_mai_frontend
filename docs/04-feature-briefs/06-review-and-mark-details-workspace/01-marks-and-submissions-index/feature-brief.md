# Marks and Submissions Index

## 1. Feature Metadata

| Item | Value |
|------|-------|
| Feature name | Marks and Submissions Index |
| Parent stage | Stage 6: Review and Mark Details Workspace |
| Sub-stage | Submission List and Overview |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

---

## 2. Overview

### What is this feature?

The Marks and Submissions Index is the primary list view displaying all student submissions for an assessment alongside their marking status, scores, and progress indicators. It serves as the marking queue hub — the central point from which teachers navigate to individual submission reviews, track overall marking progress, and manage batch marking actions.

The index shows one row per submission (typically one per student) and displays:
- Student identifier (name, ID)
- Submission status (processing, marked, reviewed, approved, failed, resubmitted)
- Mark awarded vs. available
- Percentage score
- Marking progress indicator (e.g. "8 of 10 questions marked")
- Status flags or warnings (e.g. flagged for review, extraction errors, re-mark suggested)
- Submission date/time
- Teacher-initiated actions (re-mark, approve, view details)

### Why are we building it?

Teachers need visibility into their complete marking queue at a glance. Without a clear index view, teachers cannot:
- track overall marking progress
- prioritise work (reviewing flagged items first)
- bulk-manage submissions
- move efficiently between individual submission reviews and the overall class view
- understand system state (which submissions have failed, which are still processing)

The index is the entry point to detailed review — most teacher workflows will start here, scan for status, and navigate to submission detail pages for review and editing.

### Primary user

Classroom teacher marking student submissions for an assessment.

### Secondary users

- School administrator or teaching assistant reviewing teacher marking across multiple teachers
- Teaching team lead overseeing marking progress for a cohort

---

## 3. Problem to Solve

### User problem

Teachers need a way to see and manage all submissions for an assessment at once. Without a list view, teachers have no way to:
- understand how many submissions are left to mark
- identify which submissions have failed or encountered errors
- prioritise their work (e.g. mark flagged items first)
- see marking progress at the class level
- batch-approve multiple submissions
- quickly re-mark multiple submissions after a rubric update

### User outcome

Teachers can quickly scan their marking queue, understand status at a glance, filter and sort to find specific submissions or groups of submissions, and navigate efficiently into detailed review pages. The index should feel responsive and support their mental model of "how much marking is left, and where are the problems?"

### Business / product outcome

Clear submission index view:
- increases feature discoverability (teachers understand what marking states exist)
- improves marking efficiency (no time wasted on unclear status or lost work)
- reduces support burden (fewer "where is my submission?" questions)
- enables bulk actions and workspace-level features (future team/school use)
- provides data for teacher insights and progress tracking

---

## 4. Product Context

### Where this sits in the workflow

The Marks and Submissions Index is the primary view after assessment creation and submission upload. Teachers arrive here after:
1. Creating or selecting an assessment
2. Uploading a marking guide and rubric
3. Uploading or linking student submissions
4. The marking pipeline processes submissions

From the index, teachers:
- click a submission row to enter the detailed mark review page
- filter or search to find specific students
- bulk-select submissions for batch actions
- monitor marking progress and system state

The index is the hub. All other marking workspace features radiate from here.

### Dependencies

- **Stage 1 (Data Model & Realtime)**: Requires assessment, submission, and marking result data structures. Must support realtime status updates as marking jobs complete.
- **Stage 3 (Assessment and Question Setup)**: Assessment and question definitions must be available to calculate "marks awarded vs. available" and "questions marked" progress.
- **Stage 5 (Marking Pipeline)**: Must consume marking results and display submission status accurately. Must reflect job states (processing, completed, failed, pending re-mark).
- **Mark Details Page**: Clicking a row navigates to the detailed submission review page.
- **Approval and Review Workflow**: Status column must reflect approval states (needs_review, reviewed, approved).

### Related product areas

- Marks and Submissions Index filters and search are related to question-by-question view (future) where teachers may filter by question instead of submission.
- Bulk actions (approve, re-mark) depend on the approval workflow and re-mark features.
- Real-time updates of marking status depend on Stage 1 websocket/realtime architecture.

---

## 5. Scope

### In scope for V1

- **List/table view** showing all submissions for an assessment with: student name, submission status, total mark, percentage, progress, key warnings/flags, submission date
- **Filtering** by status (e.g. show only "marked", "approved", "needs_review", "processing")
- **Sorting** by any column (name, mark, date, status)
- **Search** by student name or student ID
- **Pagination or virtual scrolling** to handle large class sizes (50+ submissions)
- **Row click** navigation to mark detail page for that submission
- **Bulk selection** (checkbox) for batch actions (future)
- **Visual status indicators** (colour coding, icons) for quick scanning
- **Inline actions** (quick approve, quick re-mark) on hover or via context menu
- **Progress summary** (e.g. "23 of 30 submissions approved")
- **Empty state** when no submissions exist

### Out of scope for V1

- Custom column configuration (add/remove columns)
- Advanced analytics or visualisation (charts, heatmaps)
- Comparison views across submissions
- Teacher-to-teacher sharing of marking progress
- Comments or collaboration notes on the index level (those live on submission detail pages)
- Export of index as CSV or PDF (can be added later as a separate export feature)
- Bulk email to students from this view (separate workflow)
- Re-assignment of submissions to different teachers (workspace feature, not V1)

### V1 product decisions

1. **Submission-first view**: The index shows submissions (one per student), not questions. A question-by-question view is secondary and not included in V1.
2. **Status taxonomy**: Index uses a clear, limited set of statuses: `processing`, `marked`, `reviewed`, `approved`, `failed`, `resubmitted`. Other states (e.g. `partial_mark`) are internal — index shows only user-facing states.
3. **Pagination approach**: For MVP, use server-side pagination (e.g. 25 submissions per page) or virtual scrolling for large lists. No infinite scroll (can be confusing for progress tracking).
4. **No pre-selection**: Do not auto-select submissions or assume a default sort order. Let teachers choose what to view.
5. **Confidence indicators not on index**: Confidence flags and detailed rationale live on the mark detail page, not the index. The index shows only status and summary mark, to avoid cognitive overload.

---

## 6. User Stories

**US-001**: As a teacher, I want to see a list of all student submissions for an assessment so that I can understand how much marking I have left to do.

**US-002**: As a teacher, I want to filter submissions by status (e.g. show only "needs_review") so that I can prioritise my work.

**US-003**: As a teacher, I want to search for a specific student by name so that I can quickly find their submission without scrolling.

**US-004**: As a teacher, I want to sort submissions by mark (highest to lowest) so that I can identify which students performed best or worst.

**US-005**: As a teacher, I want to click a submission row and open the detailed mark review page so that I can review and edit marks for that submission.

**US-006**: As a teacher, I want to see a progress indicator (e.g. "23 of 30 approved") so that I understand how much of my marking work is complete.

**US-007**: As a teacher, I want to see which submissions have failed or have warnings so that I can prioritise fixing errors.

**US-008**: As a teacher, I want to select multiple submissions and bulk-approve them so that I don't have to approve each one individually.

**US-009**: As a teacher, I want to see the submission date and time so that I can identify which students submitted late.

**US-010**: As a teacher, I want the submission list to load quickly and remain responsive even with a large class, so that I can work efficiently.

---

## 7. Functional Requirements

### Core behaviour

1. **List rendering**: Display all submissions for the selected assessment in a sortable, filterable table or list. Each row represents one submission (typically one per student).

2. **Column display**: Table must show:
   - Student name (or identifier — typically given name + surname)
   - Submission status (processing, marked, reviewed, approved, failed, resubmitted)
   - Total mark (e.g. "42/50")
   - Percentage (e.g. "84%")
   - Marking progress (e.g. "8/10 questions marked")
   - Key flags (e.g. "⚠ Extraction error", "🚩 Re-mark suggested")
   - Submission date (e.g. "31 Mar 2026, 14:23")

3. **Status visual encoding**: Each status must have a distinct visual indicator (colour, icon):
   - `processing` → Spinner/loading indicator (blue)
   - `marked` → Checkmark icon (green)
   - `reviewed` → Eye icon or "Reviewed" label (green)
   - `approved` → Verified badge (green)
   - `failed` → Error icon or red background
   - `resubmitted` → Re-upload icon or "New submission" label

4. **Filtering**: Teachers can filter by status. Filters should be:
   - Applied instantly (not require a "go" button)
   - Cumulative (can filter by status AND search by name)
   - Clearable in one click
   - Show filter count (e.g. "Showing 15 of 30" when filtered)

5. **Sorting**: Teachers can click any column header to sort by that column (ascending/descending). Sort must preserve applied filters.

6. **Search**: Text input allowing search by student name or student ID. Search is case-insensitive and match-anywhere (e.g. searching "john" matches "John Smith").

7. **Pagination or virtual scrolling**:
   - If pagination: Show 25 submissions per page by default, with prev/next buttons and page indicator.
   - If virtual scrolling: Load submissions dynamically as teacher scrolls, show total count and current scroll position.
   - Choose the approach that feels most natural to teacher workflow (likely pagination for clarity on large lists).

8. **Row interaction**: Clicking any part of a submission row (except checkboxes or inline action buttons) navigates to the mark detail page for that submission.

9. **Bulk selection**: Checkbox on each row and a "select all on this page" checkbox in the header. Selected submissions should highlight. Must show count of selected submissions.

10. **Progress summary**: Display at the top or bottom:
    - Total submissions
    - Submissions by status (e.g. "12 approved, 8 reviewed, 10 marked, 0 processing, 0 failed")
    - Progress bar showing proportion approved (optional in V1)

11. **Empty state**: If no submissions exist:
    - Show friendly message: "No submissions yet. Submissions will appear here after upload."
    - Provide link/button to upload or link submissions.

12. **Loading state**: While fetching submissions, show skeleton loaders or spinners. Do not block interaction — allow filtering/sorting UI to be interactive while loading.

### Rules and constraints

1. **Data accuracy**: Status displayed on the index must always reflect the current marking job state. Use realtime updates (websocket) to push status changes to the index without requiring page reload.

2. **Permissions**: Teachers can only view submissions for assessments they own. Administrators can view across teachers (workspace feature — not V1 but architecture must support it).

3. **Sorting behaviour**:
   - By status: Show in this order: `failed`, `processing`, `marked`, `reviewed`, `approved`.
   - By mark: Sort numerically (0 ascending, 50 descending), handling ties by student name alphabetically.
   - By date: Sort chronologically, most recent first by default.

4. **Search result limit**: If search returns 0 results, show "No students match '[search term]'. Try a different search."

5. **Bulk action prerequisites**: Some bulk actions (e.g. bulk approve) should only apply to submissions in certain states. For example, cannot approve a submission that is still `processing`. The UI should disable or grey out bulk actions when they don't apply.

6. **Keyboard accessibility**: Must support keyboard navigation (Tab, Enter, arrow keys) to move between rows and trigger actions.

### Status / lifecycle behaviour

1. **Processing state**: When a submission is being marked by the AI, show spinner and "Processing..." status. This state is brief (typically seconds to minutes).

2. **Marked state**: After AI marking completes successfully, status changes to `marked`. This is the signal that marks are ready for teacher review.

3. **Reviewed state**: Teachers transition submissions from `marked` to `reviewed` explicitly (on the mark detail page). Index reflects this.

4. **Approved state**: Teachers transition from `reviewed` to `approved` (prerequisite for sharing/export). Index reflects this.

5. **Failed state**: If the marking job fails (extraction error, AI error, etc.), status becomes `failed`. Index shows error icon. Teacher must either retry or manually mark.

6. **Resubmitted state**: If a student uploads a new submission after an initial one was already marked, the old one is archived and a new row appears with `resubmitted` status to signal a fresh submission.

---

## 8. Data and System Implications

### Core entities involved

- **Assessment**: The assessment being marked. Each index view is scoped to one assessment.
- **Submission**: A student submission for an assessment. Contains: student ID, assessment ID, submission date, original files (PDFs/images), extraction result.
- **MarkingResult**: The output of the marking pipeline. Contains: marks per question, rationale, confidence, status.
- **MarkingJob**: Async job tracking for marking processing. Contains: status (pending, processing, completed, failed), error messages.

### Data inputs

- Assessment ID (selected by teacher)
- Optional filter parameters (status, search query)
- Optional sort key and direction
- Optional pagination parameters (page number, page size)

### Data outputs

Display:
- Submission list with metadata
- Real-time status updates
- Bulk selection state

### Schema / backend implications

Queries must support:
- **Efficient list fetch**: Query submissions for an assessment with paging/filtering (use indexed queries on assessment_id, status, student_name).
- **Status join**: Join submission → marking_result → marking_job to determine current status. Status precedence logic may be needed (e.g. if both old and new marking jobs exist, show status of most recent).
- **Real-time updates**: Websocket subscription to marking_job status changes for the assessment. Push status updates to connected clients as jobs complete or fail.
- **Search**: Full-text search on student name / ID, or at minimum case-insensitive LIKE query. For V1, simple substring match is acceptable.

### Permissions / access rules

- Teachers can view only their own assessments and submissions (by default).
- Teachers cannot view submissions for assessments created by other teachers (unless shared via workspace — future).
- Administrators can view across all teachers (not V1).

### Privacy / security considerations

- Submission list may display student names. Ensure this is only visible to the teacher and authenticated users.
- Student IDs must be from the school or system — do not infer or expose personal data beyond name.
- Marking results and feedback are sensitive — ensure they are only visible to authorised teachers.

---

## 9. Edge Cases and Failure Modes

1. **No submissions uploaded yet**: Show empty state with clear guidance. Do not show error.

2. **Assessment has many submissions (500+)**: Virtual scrolling or pagination must remain responsive. Avoid loading all submissions into memory at once.

3. **Marking job still processing**: Status shows "Processing..." until job completes. If job hangs (takes >10 minutes), surface a warning to the teacher and offer a retry option.

4. **Marking job fails**: Status shows error icon and reason (e.g. "PDF extraction failed"). Index should allow teacher to retry or view the original submission and manually mark.

5. **Student resubmits after marking**: Old submission remains in the index (may be archived/hidden by default) and new submission appears as `resubmitted`. Index must not confuse the two.

6. **Filter returns no results**: Show friendly "No submissions match your filter" message with option to clear filters.

7. **Student name is long or contains special characters**: Table must handle gracefully (ellipsis, wrapping, or fixed width). Do not break layout.

8. **Mark percentage is not a whole number**: Show percentage with one decimal place (e.g. "84.5%") or round to nearest whole number consistently.

9. **Two teachers both marking the same assessment**: Not a V1 scenario (permissions not set up) but architecture should not assume single owner.

10. **Real-time update arrives while teacher has filter applied**: Update must respect current filter/sort. If an updated submission no longer matches the filter, remove it from the view and update the progress summary.

---

## 10. Screen Impact

### New screens required

- **Marks and Submissions Index screen**: The primary list view. Screen brief to be created in 07-review-and-mark-details-screens.

### Existing screens impacted

- **Assessment Dashboard** (from Stage 4): Must include a link or button to open the Marks and Submissions Index for a selected assessment.

### New UI states introduced

- **Empty state**: No submissions loaded yet.
- **Loading state**: Submissions loading, show skeletons.
- **Filtered state**: Filter applied, show "X of Y submissions" indicator.
- **Selected state**: One or more rows selected (checkboxes highlighted).
- **Error state**: Fetch failed or marking job failed, show error message and retry option.
- **No results state**: Search or filter applied, zero results.

### Screen briefs to create or update

- **Screen brief: 01-marks-and-submissions-index** (new, in 07-review-and-mark-details-screens)
  - Table/list layout, column definitions, status indicators, filter UI, search input, bulk action buttons
  - Responsive layout for desktop (primary) and tablet (secondary)
  - Keyboard shortcuts: J/K to move between rows, Enter to open detail page, Cmd/Ctrl+A to select all

---

## 11. Component Implementation Notes

### Reuse guidance

- **Table component**: Use existing Untitled UI table or data table component if available. If not, create a reusable `DataTable` component in `/components/ui/data-table` that supports sorting, filtering, and row selection.
- **Status badge**: Reuse or extend the `StatusBadge` component with variants for `processing`, `marked`, `reviewed`, `approved`, `failed`, `resubmitted`.
- **Progress bar**: Reuse or extend the `ProgressBar` component for showing approval progress at the top.
- **Search input**: Reuse the `SearchInput` component from the design system.
- **Pagination**: Reuse the `Pagination` component if available, or implement as a simple prev/next control.

### Likely reusable patterns

- **Filter panel**: Create a reusable `FilterPanel` component that supports status, date range, and custom filters. This pattern will be reused in question-by-question view and exports.
- **Bulk action toolbar**: Create a reusable `BulkActionToolbar` component that appears when rows are selected. Supports: bulk approve, bulk re-mark, bulk export.
- **Real-time list updater**: Create a custom hook or utility (`useRealtimeListUpdates`) that subscribes to marking job status changes and updates the list in real-time.
- **Status icons**: Create a `StatusIcon` utility or component that renders the correct icon + colour for each submission status.

### Implementation strategy

1. Start with a basic table skeleton using the data table component.
2. Add column definitions and rendering logic for each column.
3. Implement sort and filter logic (client-side for MVP if the list is not too large, or server-side for scalability).
4. Add pagination or virtual scrolling.
5. Integrate real-time status updates (websocket).
6. Add bulk selection and bulk action toolbar.
7. Handle empty, loading, and error states.
8. Test with different list sizes (10, 50, 200+ submissions).

---

## 12. Observability and Supportability

### Logging / monitoring needs

- **List fetch duration**: Log time taken to load submission list (identify slow queries).
- **Real-time update latency**: Log time between marking job completion and status update on the index (identify websocket delays).
- **Filter/sort performance**: Log query execution time for different filter/sort combinations.
- **Search performance**: Log search query execution time and result count.
- **Error rates**: Track failures to fetch submissions, real-time update failures, bulk action failures.

### Support / admin considerations

- Support staff should be able to view a teacher's submission index and help diagnose marking issues (not V1, but log relevant data).
- Teachers may report "my submission list isn't updating in real-time" — log websocket connection state and subscription status.
- Teachers may report "I can't find a student" — log search query and result count to identify if it's a data issue or UX issue.

### Audit trail requirements

- Record when a teacher bulk-approves submissions (log: teacher ID, assessment ID, submission IDs, timestamp).
- Record when a teacher filters or searches (log: filter/search parameters, result count, timestamp) — this helps understand teacher workflow.
- (Not MVP, but architecture should support it): Record when marks are manually edited, who edited, what changed, when.

---

## 13. Acceptance Criteria

1. **List displays all submissions**: For a selected assessment, all submissions are displayed in the table with correct data (student name, status, marks, progress).

2. **Status column is accurate**: Status displayed on the index matches the current state of the marking job. When a job completes, the index updates to show `marked` (or `approved` if already approved) within 2 seconds of job completion.

3. **Filtering works correctly**: Filtering by status shows only submissions with that status. Multiple filters can be combined. Filter results are accurate. Clearing filters restores full list.

4. **Search is functional**: Searching by student name shows only submissions matching the search term (case-insensitive, match-anywhere). Searching a non-existent name shows "no results" message.

5. **Sorting is functional**: Clicking a column header sorts by that column. Clicking again reverses sort direction. Sorting works correctly for text (student name), numbers (mark), and dates (submission date).

6. **Pagination or virtual scrolling is responsive**: List with 100+ submissions loads and remains responsive. Scrolling/paging does not cause layout shift or flicker.

7. **Bulk selection works**: Checkbox on each row can be checked/unchecked. "Select all" checkbox selects all visible rows. Selected rows highlight. Count of selected rows is displayed.

8. **Row click navigates correctly**: Clicking a submission row opens the mark detail page for that submission with correct assessment and student context.

9. **Real-time updates arrive**: When a marking job completes for a submission in the list, the status column updates within 2 seconds without requiring page reload.

10. **Empty state is shown**: When an assessment has no submissions, the empty state message is displayed with clear guidance.

---

## 14. QA Scenarios

### Happy path

1. Teacher creates an assessment, uploads marking guide, uploads 20 student submissions.
2. Marking pipeline processes all submissions.
3. Teacher navigates to Marks and Submissions Index.
4. All 20 submissions are displayed with `marked` status.
5. Teacher filters by status "marked" to confirm all are ready.
6. Teacher sorts by mark (descending) to see highest-performing students first.
7. Teacher clicks on a submission and is taken to the mark detail page.
8. Teacher returns to the index (back button or link) and the list is in the same state (filtered, sorted).

### Edge cases

1. **Large class (200+ students)**: Load the index with a large number of submissions. Confirm list is responsive and doesn't freeze. Confirm pagination/scrolling works smoothly.

2. **Long student names**: Create submissions with students named "Alexander Maximilian Von Humboldt-Smith" and similar. Confirm table displays correctly without breaking layout.

3. **Mixed submission states**: Create 30 submissions where some are still processing, some are marked, some are approved, some have failed. Confirm correct status is displayed for each. Then simulate one of the processing submissions completing — confirm status updates in real-time on the index without page reload.

4. **Empty assessment**: Create an assessment with no submissions. Confirm empty state is shown.

5. **Search with special characters**: Student name is "O'Brien" or "José García". Confirm search works correctly.

6. **Filter with no results**: Apply filter for status "approved" when no submissions are approved. Confirm "no results" message is shown.

### Permission / security checks

1. **Teacher A cannot see teacher B's submissions**: Create assessments for two different teachers. Confirm each teacher's index only shows their own assessments and submissions.

2. **Unauthenticated user cannot access index**: Log out and try to access the index directly via URL. Confirm redirect to login.

3. **Bulk actions respect permissions**: Confirm a teacher cannot bulk-approve submissions they don't own (if architecture supports multiple teachers in future).

### Failure / recovery checks

1. **Network failure during list fetch**: Simulate network error when loading the index. Confirm error message is shown and retry button is functional.

2. **Marking job fails**: Simulate a marking job failing for one submission. Confirm status shows error on the index. Confirm teacher can click the error and see details, or retry from the detail page.

3. **Real-time update fails**: Simulate websocket disconnection. Confirm teacher can still view the list. When connection is restored, confirm status updates are pushed to the index.

4. **Bulk action partially fails**: Attempt to bulk-approve 10 submissions; simulate 8 succeeding and 2 failing. Confirm the UI shows which succeeded and which failed, and offers to retry just the failed ones.

---

## 15. Open Questions

1. **Virtual scrolling vs. pagination**: Should the index use virtual scrolling (like Gmail) or traditional pagination (like most data tables)? Virtual scrolling is more modern but pagination is clearer for tracking progress. Recommend pagination for initial V1 to prioritise clarity.

2. **Real-time update batching**: Should the index batch status updates (e.g. flush every 500ms) or update immediately as each job completes? Batching is more efficient; immediate updates feel more responsive. Recommend immediate updates, with monitoring to catch any performance issues.

3. **Confidence indicators on index**: Should the index show a confidence score or flag for each submission (e.g. "⚠ Low confidence marking")? The brief currently excludes confidence from the index, but some teachers may want this signal. Recommend leaving out of V1 and adding as a customisation feature later.

4. **Student ID display**: Should the index show student ID, name, or both? Recommend showing name by default with ID visible on hover or in a tooltip, as names are more familiar to teachers.

5. **Sorting stable across filters**: If a filter is applied and the teacher sorts by mark, should the sort apply to just the filtered results or all submissions? Recommend sorting applies to filtered results only (clearer mental model).

6. **Undo bulk actions**: Should teachers be able to undo a bulk approve action? Recommend allowing undo (e.g. "Undo bulk approve" toast) for at least 5 seconds after the action, to reduce fear and encourage use.

7. **Progress summary granularity**: Should the progress summary show counts per status (e.g. "12 approved, 8 reviewed, 10 marked") or just overall progress (e.g. "20 of 30 done")? Recommend showing counts per status for transparency.

---

## 16. Final Implementation Brief

**The Marks and Submissions Index is the gateway to the marking workflow.** Every teacher interaction with marking begins here: opening the assessment, scanning the queue, and navigating into submissions for review.

**Build this screen with clarity and speed as the primary goals.** The table should load fast, filters should apply instantly, and navigation should be frictionless. Teachers should feel confident that the index accurately reflects their marking state and work queue.

**Key implementation priorities:**

1. **Correctness above all**: Status must always be accurate and up-to-date. If a marking job completes, the index must reflect it within seconds. This is where teacher trust is earned.

2. **Responsive performance**: The index must remain responsive even with 200+ submissions. Use pagination or virtual scrolling and optimise queries.

3. **Real-time updates**: Integrate websocket updates from the marking pipeline so teachers don't have to refresh to see progress.

4. **Clear filtering and search**: These are core to workflow efficiency. Implement them thoroughly and test with realistic data.

5. **Accessible keyboard navigation**: Teachers will use this frequently — support keyboard shortcuts (J/K for row navigation, Enter to open, Cmd+A to select all).

6. **Bulk actions foundation**: Even if bulk actions (approve, re-mark) are implemented later, build the selection UI now so it's ready.

**Do not over-engineer the initial version.** A well-implemented sortable, filterable table with status indicators and real-time updates is enough for V1. Extras like custom columns, analytics, or advanced filtering can be added incrementally.

**This screen must feel solid and trustworthy. Teachers are managing high-stakes work here. Build it deliberately.**

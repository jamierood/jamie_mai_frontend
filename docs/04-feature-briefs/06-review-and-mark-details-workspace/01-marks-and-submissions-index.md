# Marks and Submissions Index

## 1. Metadata

| Property | Value |
|----------|-------|
| Feature ID | `marks-submissions-index` |
| Product Area | Review & Mark Details Workspace |
| Audience | Teachers |
| Status | Baseline Brief |
| Priority | High |
| Screen Brief Ref | `07-review-and-mark-details-screens` |
| Related Features | `02-mark-details-page`, `04-question-navigation-and-context`, `05-approval-and-review-workflow` |
| Date Created | 2026-03-31 |

---

## 2. Overview

The Marks and Submissions Index is the primary list/table view of all submissions for an assessment that has been processed through the marking pipeline. Teachers view this page after uploading an assessment and its marking guide, and after the AI marking engine has completed its initial pass.

This is the hub of the marking workflow. It shows teachers at a glance:
- Which submissions have been marked
- What total marks have been awarded
- How much progress remains
- Which submissions need attention, review, or re-marking
- Which submissions are ready to approve or share

The index supports filtering, sorting, search, and bulk selection, allowing teachers to efficiently navigate large cohorts and focus on specific subsets of marking work.

---

## 3. Goals

1. **Provide a clear, at-a-glance overview** of marking progress for an entire assessment, helping teachers understand where they are in the workflow and what work remains.

2. **Enable efficient navigation** to individual submission mark details, with support for multiple browsing patterns (sorting, filtering, search).

3. **Surface status, warnings, and actionability** so teachers immediately know which submissions need review, which are ready to approve, and which may have issues (e.g. extraction failed, low confidence marks).

4. **Support batch operations** (bulk selection, bulk approval, bulk re-mark) to help teachers process cohorts efficiently.

5. **Reflect submission-first mental model** by treating the full submission as the primary unit, with marks and status clearly associated.

6. **Maintain legibility and performance** even with large cohorts (100+ submissions), through pagination, lazy loading, or virtual scrolling as needed.

---

## 4. Core Features

### 4.1 Submission List View

The index displays submissions as rows in a data table, with the following columns:

- **Student name** (or ID/code if anonymised): Clickable to open the mark details page.
- **Submission status**: Icon or badge indicating upload/extraction state (e.g. "Extracted", "Processing", "Failed", "Ready to mark").
- **Total mark awarded**: Numerical mark or N/A if not yet marked. Bold or highlighted if flagged for review.
- **Mark percentage**: Calculated against the assessment's total possible marks (if applicable).
- **Marking progress**: Indicator showing how many questions have been marked vs remain unmarked (e.g. "8 of 10 marked", progress bar, or percentage).
- **Approval status**: Badge or icon showing whether the submission is awaiting review, has been reviewed, or is approved.
- **Flags/warnings**: Small icon or indicator if there are issues (e.g. low confidence marks, extraction warning, teacher flag).

Rows are left-aligned and vertically padded for readability. Hover state provides subtle visual feedback and may include quick-action icons (e.g. re-mark, approve).

### 4.2 Sorting

Teachers can click column headers to sort the table. Supported sort orders:

- **Student name**: A-Z, Z-A.
- **Total mark**: Low to high, high to low.
- **Percentage**: Low to high, high to low.
- **Marking progress**: Least marked to most marked, most marked to least marked.
- **Approval status**: Pending → Reviewed → Approved (or reverse).

A small visual indicator (e.g. up/down arrow icon) shows the current sort column and direction.

### 4.3 Filtering

Teachers can filter the submission list by:

- **Submission status**: Show only "Ready to mark", "In progress", "Needs review", "Approved", etc.
- **Approval status**: Show only "Awaiting review", "Reviewed", "Approved", or combinations.
- **Mark range**: Filter by total mark or percentage within a range (e.g. 0–40%).
- **Flags**: Show only submissions with low confidence marks, extraction warnings, or teacher flags.

Filters stack additively. A clear indicator (e.g. "3 filters applied") shows the active filter count, with a button to reset filters.

### 4.4 Search

A search input allows teachers to find submissions by student name, student ID, or other identifying information (if available). Search is case-insensitive and uses substring matching. Results update in real time or on Enter.

### 4.5 Bulk Selection

Teachers can select multiple submissions to perform batch actions:

- A checkbox in the table header selects/deselects all visible submissions.
- Individual row checkboxes allow selective selection.
- Selected count is shown (e.g. "12 selected").
- A context menu or action bar appears when items are selected, offering bulk actions (see below).

### 4.6 Bulk Actions

When submissions are selected, the following batch operations are available:

- **Approve**: Approve all selected submissions in one action.
- **Mark for review**: Flag selected submissions as needing review (e.g. to prioritise later).
- **Re-mark**: Trigger re-marking of selected submissions.
- **Export**: Prepare selected submissions for export (links to export feature).

Each action requires a confirmation step or clear warning if it affects locked submissions.

### 4.7 Pagination and Performance

The table supports:

- **Pagination**: Show 20, 50, or 100 submissions per page (configurable). Page numbers and previous/next navigation.
- **Lazy loading (alternative)**: Load submissions as the teacher scrolls, with a loading indicator.
- **Virtual scrolling (alternative)**: For very large cohorts, render only visible rows to maintain performance.

A row count indicator shows the total number of submissions and the currently displayed range (e.g. "Showing 1–20 of 87 submissions").

---

## 5. Information Architecture

```
Marks and Submissions Index
├── Search & Filter Bar
│   ├── Search input (student name / ID)
│   ├── Submission status filter
│   ├── Approval status filter
│   ├── Mark range filter
│   └── Flags filter
├── Bulk Action Controls
│   ├── Select all checkbox
│   ├── Selected count
│   └── Action menu (Approve, Re-mark, Export, etc.)
├── Submissions Data Table
│   ├── Column headers (Student Name, Submission Status, Total Mark, %, Progress, Approval, Flags)
│   ├── Table body
│   │   └── Rows (one per submission)
│   │       ├── Checkbox
│   │       ├── Student name (clickable)
│   │       ├── Submission status (badge)
│   │       ├── Total mark
│   │       ├── Percentage
│   │       ├── Marking progress indicator
│   │       ├── Approval badge
│   │       └── Flags icon
│   ├── Sort indicators (column headers)
│   └── Hover state actions
└── Pagination Controls
    ├── Page number buttons
    ├── Previous / Next
    ├── Rows per page selector
    └── Row count summary
```

---

## 6. Acceptance Criteria

1. **The index displays all submissions** for the selected assessment in a single, scrollable/paginated table view, with at least the following columns: Student Name, Submission Status, Total Mark, Percentage, Marking Progress, Approval Status, and Flags/Warnings.

2. **Sort functionality works on all primary columns** (student name, total mark, percentage, marking progress, approval status). The current sort column and direction are visually indicated. Sort state persists during the session.

3. **Filtering by submission status, approval status, mark range, and flags** reduces the visible submissions correctly. Filters stack additively and display a "X filters applied" indicator. A "Clear filters" action resets all filters.

4. **Search by student name or ID** finds matching submissions case-insensitively using substring matching, with results updating in real time. Search and filters work together.

5. **Bulk selection** (select-all and individual row checkboxes) correctly counts selected submissions and enables the bulk action menu. Bulk approve, bulk re-mark, and bulk export actions are available and require confirmation before executing.

6. **Pagination or lazy loading** ensures the table remains performant with 100+ submissions. The pagination control or scroll indicator clearly shows the teacher's position and total submission count.

7. **Each submission row is clickable** (via student name or a dedicated click target) and navigates to the mark details page for that submission, preserving the current filter/sort state so the teacher can return to the same list view.

8. **Visual hierarchy and colour** clearly distinguish submission status, approval status, and flags/warnings, using badges, icons, and text formatting as defined in the design system.

9. **Empty state handling**: When no submissions exist or all submissions are filtered out, a clear message and (if applicable) a link to upload submissions is displayed.

10. **Accessibility**: The table is navigable with keyboard (Tab, arrow keys), sorting and filtering controls are accessible, and checkboxes and action buttons are marked correctly for screen readers.

---

## 7. User Workflow

1. Teacher uploads an assessment and marking guide.
2. Marking engine processes submissions and generates initial marks.
3. Teacher lands on the Marks and Submissions Index.
4. Teacher scans the overview to see marking progress (e.g. "45 of 60 submissions marked, 30 approved").
5. Teacher sorts by mark percentage to find low-mark submissions for review.
6. Teacher uses search to locate a specific student's submission.
7. Teacher filters to show only "Needs review" submissions.
8. Teacher selects the first 5 "needs review" submissions and triggers a bulk re-mark action.
9. Teacher clicks a student name to navigate to the mark details page and reviews/edits that submission.
10. Teacher returns to the index and marks that submission as approved.
11. Teacher repeats until all submissions are reviewed and approved.

---

## 8. States

### Submission Status States

- **Uploaded**: Submission file has been uploaded but not yet extracted/processed.
- **Processing**: Submission is being extracted and prepared for marking.
- **Extracted**: Submission content has been extracted and is ready to mark.
- **Ready to mark**: Submission is queued for or waiting to enter the marking engine.
- **Marked**: Submission has been processed by the marking engine and has initial marks.
- **Failed**: Extraction or marking process encountered an error. May be recoverable with re-upload or re-mark.

### Approval Status States

- **Awaiting review**: Submission has been marked but not yet reviewed/approved by the teacher.
- **Reviewed**: Teacher has reviewed the submission but has not yet formally approved it.
- **Approved**: Teacher has formally approved the submission. Marks are locked from further AI modification (but teacher can still manually edit).

### Row States

- **Default**: Standard row appearance.
- **Hover**: Subtle background change, quick-action icons may appear.
- **Selected**: Checkbox is checked, row is highlighted.
- **Flagged**: Row has a visual indicator (e.g. warning icon or border) if it contains low-confidence marks or warnings.

---

## 9. Edge Cases and Error Handling

1. **Empty index**: If the assessment has no submissions yet, show a message like "No submissions uploaded yet. Upload student files to begin marking."

2. **All submissions filtered out**: If the current filter combination results in zero visible rows, show "No submissions match the current filters" with a "Clear filters" option.

3. **Extraction failed**: If a submission's extraction failed, the submission status badge shows "Failed" and a warning icon. Hovering or clicking reveals error detail. Teacher can retry extraction or re-upload.

4. **Bulk action on mixed states**: If a teacher attempts a bulk action (e.g. approve) on submissions in inconsistent states (some already approved, some not), clarify which submissions will be affected and which will be skipped.

5. **Concurrent edits**: If a teacher returns to the index and a submission's status has changed since the page loaded (e.g. because a re-mark job completed), the list updates automatically or shows a refresh prompt.

6. **Large cohorts**: For assessments with 500+ submissions, ensure pagination or virtual scrolling keeps the interface responsive. Loading spinners indicate when new pages are being fetched.

---

## 10. Non-Goals

- This feature does not provide question-by-question summary views. That is handled by a separate question-level analytics view (future work).
- Bulk export directly from the index is out of scope; the bulk export action links to the export feature, which handles the details.
- Real-time collaborative marking (multiple teachers marking the same assessment) is out of scope for this brief.
- Advanced analytics (e.g. mean mark, mark distribution histograms) are out of scope; these belong in the assessment summary view.

---

## 11. Dependencies

- **Assessment**: Must have been created and the marking guide uploaded.
- **Marking Pipeline**: Must have completed at least one pass on the submission cohort.
- **Mark Details Page** (`02-mark-details-page`): Required to navigate to individual submissions.
- **Approval Workflow** (`05-approval-and-review-workflow`): Approval status column depends on this feature being implemented.
- **Design System**: Uses standard table, badge, button, and icon components.

---

## 12. Technical Constraints

- The table must load and remain responsive with 100+ submissions visible via pagination or virtual scrolling.
- Search and filter operations must complete within 500ms.
- Sort operations must complete within 500ms without requiring a server round-trip (client-side sort on fetched data, unless server-side pagination demands otherwise).
- The index should be a server-rendered or hybrid page to support SEO (if applicable) and fast initial load.

---

## 13. Accessibility & Internationalisation

- **Accessibility**: Table must be navigable with keyboard (Tab, arrow keys, Enter). Column headers must be marked as `<th>`. Checkboxes, buttons, and icons must have accessible labels. Sort direction indicators must be announced to screen readers.
- **Internationalisation**: All strings (column headers, status labels, messages, button labels) must be stored in translation keys and localised to British English initially, with support for future locale switching.

---

## 14. Success Metrics

- **Page load time**: Marks and submissions index loads in under 2 seconds, even with 100+ submissions.
- **Search responsiveness**: Search results appear within 500ms of user input.
- **Task completion time**: A teacher can locate, filter, and navigate to a specific submission within 10 seconds.
- **Bulk operation efficiency**: A teacher can select and approve 20 submissions in under 30 seconds.
- **Accessibility**: Index passes WCAG 2.1 AA conformance on keyboard navigation, colour contrast, and screen reader testing.

---

## 15. Future Enhancements

- **Saved filter views**: Teachers can save and quickly switch between common filter combinations (e.g. "Low marks", "Needs review").
- **Smart recommendations**: The index could highlight submissions most likely to benefit from review based on confidence scores or extraction warnings.
- **Submission grouping**: Group submissions by status or mark range for easier browsing.
- **Export-as-CSV**: Direct CSV export from the index.
- **Marking progress timeline**: Show when each submission was marked, reviewed, and approved (audit trail).

---

## 16. Handoff Notes

- Coordinate with the Mark Details Page (`02-mark-details-page`) to ensure navigation state is preserved when teachers return from viewing individual submissions.
- Ensure that status badges and approval states are defined consistently across all product screens; refer to the design system for standardised badge styles.
- Plan for future workspace/permissions model: the index will eventually need to filter by teacher/role permissions if workspace features are added.
- Consider database indexing strategy for filtering and sorting large submission cohorts efficiently.

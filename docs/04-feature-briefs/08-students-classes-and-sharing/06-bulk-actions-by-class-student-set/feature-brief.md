# Feature Brief: Bulk Actions by Class and Student Set

## Metadata

| Aspect | Detail |
|--------|--------|
| **Feature Name** | Bulk Actions by Class and Student Set |
| **Feature ID** | `bulk-actions-by-class-student-set` |
| **Priority** | Medium |
| **Status** | Baseline V3 Brief |
| **Ownership** | Product, Engineering |
| **Related Features** | `class-group-structure`, `share-links`, `student-records` |
| **Data Sensitivity** | High - Student PII and assessment results |
| **User Type** | Teachers |

---

## Overview

Teachers frequently need to perform the same action on multiple students at once:
- Share results with all marked students in an assessment
- Share results with all students in a class
- Export marks for an entire cohort
- Bulk email results to parents
- Approve or reject multiple submissions at once

**Bulk Actions** allow teachers to select students (by class, by filter, or manually) and perform an action on all of them in a single operation.

Bulk operations provide:
- Efficient selection (select by class, select all, select by filter)
- Progress feedback during long-running operations
- Error handling for partial failures
- Summary of what was completed

---

## Product Rationale

### Why this matters
- Teachers teach cohorts, not individuals. Bulk operations reflect real workflows.
- Manually selecting 30 students one-by-one is inefficient and error-prone.
- Classes and filters enable fast, accurate selection of the right student set.
- Progress feedback and error reporting prevent confusion and data loss.

### Relationship to product goals
- Supports efficiency goal (reduces repetitive UI work).
- Enables practical classroom use (teachers work with classes, not individuals).
- Supports scale (bulk operations are essential for classrooms with 30+ students).
- Provides transparency (teachers know what was completed and what failed).

---

## Scope: What's included

### Selection methods

#### Method 1: Select all in assessment
- Teacher navigates to an assessment.
- Clicks "Select all marked submissions" (or similar).
- All students with marked submissions in that assessment are selected.
- Count is displayed (e.g. "28 submissions selected").

#### Method 2: Select by class
- Teacher navigates to an assessment.
- Opens filter: "Class: Year 10 English".
- All students in that class with marked submissions in the assessment are selected.
- Count is displayed (e.g. "28 submissions selected").

#### Method 3: Select by custom filter
- Teacher applies filters (e.g. "Mark > 70%", "Status = Marked", "Class in [Year 10, Year 11]").
- All submissions matching the filters are selected.
- Count is displayed.

#### Method 4: Manual selection
- Teacher can manually check individual student checkboxes to select specific students.
- "Select all on this page" checkbox selects all visible students on the current page.
- Count updates in real-time (e.g. "3 of 28 selected").

### Bulk actions

#### Action 1: Share results
- **Inputs**: Selected submissions, optional expiry date for share links.
- **Process**: Generate a share link for each submission.
- **Output**: List of share links, with option to copy all, download as CSV, or bulk email.
- **Time**: Should complete in < 10 seconds for 100 submissions.

#### Action 2: Bulk email results
- **Inputs**: Selected submissions, email template (optional), recipient list (teachers, students, parents).
- **Process**: Generate share links, compose email with template, send to recipients.
- **Output**: Email sent count, failures reported.
- **Time**: Should complete in < 30 seconds for 100 emails.
- **Constraints**: Integrates with email/bulk-email feature (separate feature).

#### Action 3: Export marks
- **Inputs**: Selected submissions, export format (CSV, Excel, PDF).
- **Process**: Aggregate marks, feedback, and metadata. Format and generate file.
- **Output**: Download link to exported file.
- **Time**: Should complete in < 10 seconds for 100 submissions.

#### Action 4: Approve submissions
- **Inputs**: Selected submissions (currently in "marked" status).
- **Process**: Update status to "approved" for all selected submissions.
- **Output**: Confirmation count (e.g. "28 submissions approved").
- **Time**: Should complete in < 5 seconds.

#### Action 5: Bulk update status
- **Inputs**: Selected submissions, new status (e.g. "approved", "shared").
- **Process**: Update status for all selected submissions.
- **Output**: Confirmation count.
- **Time**: Should complete in < 5 seconds.

---

## Scope: What's explicitly NOT included

- Student deletion in bulk (handled separately, if at all, with explicit confirmation).
- Assessment reassignment or modification in bulk (handled by assessment feature).
- Advanced permissions or conditional actions (e.g. "approve only if mark > 70%").
- Scheduled bulk operations (e.g. "share at 3 PM tomorrow").

---

## User journeys

### Journey 1: Share results with entire class
1. Teacher navigates to an assessment.
2. Applies filter: "Class: Year 10 English".
3. List shows 28 students with marked submissions.
4. Clicks "Share all results" button.
5. Confirmation dialog: "Share results with 28 students in Year 10 English?"
6. Teacher confirms.
7. Progress bar appears: "Generating links... 15/28".
8. After completion: "Share links generated for 28 submissions."
9. Options: "Copy all links", "Download CSV", "Send emails".

### Journey 2: Export marks for a cohort
1. Teacher navigates to an assessment.
2. Applies filter: "Class: Year 11 Maths".
3. Sees 32 students listed.
4. Clicks "Export marks" button.
5. Dialog: Select export format (CSV, Excel).
6. Clicks "Export".
7. Progress: "Exporting... 15/32".
8. Download starts: "Year11_Maths_Assessment_2026-03-31.csv".
9. File contains: Student name, student ID, mark, feedback, date marked.

### Journey 3: Bulk email results with partial failure
1. Teacher navigates to an assessment.
2. Selects 30 students (all with valid email addresses).
3. Clicks "Send results to students".
4. System generates share links (< 5 seconds).
5. System composes email with share link.
6. System sends emails.
7. Progress: "Sending emails... 25/30".
8. After completion: "Email sent to 28 students. 2 emails failed: ...@invalid.com, ...@blocked.com."
9. Teacher can retry failed emails or remove addresses and resend.

### Journey 4: Approve multiple submissions
1. Teacher views an assessment with 15 marked but unapproved submissions.
2. Clicks "Select all marked submissions".
3. All 15 are checked.
4. Clicks "Approve all".
5. Confirmation: "Approve 15 submissions?"
6. Teacher confirms.
7. Progress: "Approving... 10/15".
8. Confirmation: "15 submissions approved."
9. Submissions are now in "approved" status and ready to share.

---

## Key rules and constraints

### Selection integrity
- Selected submissions must match the current filters.
- If a submission is deleted while selection is active, it is removed from the selected count.
- Selections are scoped to the current page/view (not persistent across navigation).

### Action atomicity
- Ideally, bulk actions should be atomic (all succeed or all fail).
- If partial failure occurs (e.g. 28 of 30 emails sent), report the failures clearly.
- Failed items should be retryable or exportable for manual follow-up.

### Progress feedback
- For operations lasting > 2 seconds, show a progress bar with count (e.g. "10 of 30 completed").
- Update progress every 1-2 seconds (or after each batch processed).
- Allow user to cancel long-running operations (with confirmation).

### Error handling
- If an action fails for a single submission, log it and continue with others.
- Provide a summary of failures (count and reasons).
- Offer options: retry, export failed items, or proceed.

### Confirmation dialogs
- Bulk actions that modify data (approve, delete, status change) must have confirmation.
- Confirmation should state clearly what will happen and to how many items.

### Rate limiting
- If sending bulk emails, respect SMTP rate limits (typically 10-100 emails/minute).
- Show progress bar with estimated time remaining.

### Permissions
- User must have permission to perform the action on the selected submissions.
- Bulk actions respect the same permissions as individual actions.

---

## Acceptance criteria

1. **Select by class**: Teacher can filter assessments by class and see student count. Clicking "Select all" selects all students in the visible class. Count is displayed accurately.

2. **Select by custom filter**: Teacher can apply filters (status, mark range, date range) and "Select all" selects all matching submissions. Count updates when filters change.

3. **Manual selection**: Teacher can manually check student checkboxes to select specific students. "Select all on this page" selects all visible. Deselecting all unchecks "Select all". Count updates in real-time.

4. **Bulk share links**: Teacher can generate share links for 50+ selected submissions in one action. Progress is shown (current/total). Links are generated correctly (one per submission). Time < 10 seconds.

5. **Bulk email with error handling**: Teacher can select students and click "Send emails". System sends emails to all selected. If some emails fail (e.g. invalid address, SMTP error), system reports count of successes and failures. Failed emails are retryable.

6. **Bulk export**: Teacher can select submissions and export as CSV or Excel. File includes student name, ID, mark, feedback. Export completes in < 10 seconds for 100+ submissions. Download is triggered automatically.

7. **Bulk approve**: Teacher can select marked submissions and click "Approve all". All selected are updated to "approved" status. Confirmation dialog shows count. Time < 5 seconds.

8. **Progress feedback**: For operations > 2 seconds, progress bar is shown with count and estimated time. User can cancel if needed. Progress updates every 1-2 seconds.

9. **Confirmation dialogs**: Destructive or status-changing actions (approve, delete, status update) show confirmation dialog with clear description of what will happen (e.g. "Approve 15 submissions?").

10. **Summary message**: After bulk action completes, user sees summary (e.g. "Link generated for 28 submissions" or "Email sent to 26, failed 2"). Failed items are listed with reasons.

11. **Selection scope**: Selections are scoped to the current filtered view. If filters are changed, selection is cleared and user must reselect.

---

## Data model notes

Bulk actions do not require new database tables. They operate on existing:
- Submissions (status, marks, feedback)
- ShareLinks (generated in bulk)
- Student records (email addresses for email delivery)

Bulk operations are implemented as transactions or background jobs:
- For fast operations (< 2 seconds), execute synchronously.
- For slow operations (> 2 seconds), execute as background job, return job ID, poll for progress.

---

## UI/UX notes

### Selection controls
- Checkbox in table header for "select all on page".
- Individual checkboxes for each row.
- Selection badge showing count (e.g. "3 selected" in toolbar).
- Bulk action buttons appear/highlight when items are selected.

### Bulk action buttons
- Appear in a toolbar at top of list (sticky on scroll).
- Buttons: "Share results", "Export marks", "Send email", "Approve", etc.
- Buttons are disabled if no items are selected.
- Button text includes count (e.g. "Share results (3)").

### Progress UI
- Modal or toast notification with progress bar.
- Shows current/total count (e.g. "10 / 30").
- Shows estimated time remaining if determinable.
- "Cancel" button (with confirmation).

### Summary/completion
- Toast notification or modal with summary.
- Green checkmark for successful completion.
- Yellow warning icon if partial failure.
- Actionable buttons (e.g. "Copy links", "Retry failed", "Download").

### Empty states
- If no students selected, bulk action buttons are disabled with tooltip: "Select students to enable bulk actions."

### Responsive
- On mobile, bulk action buttons may collapse into a menu.
- Progress bar should remain visible and readable.

---

## Implementation notes

- Use database transactions to ensure atomicity of status updates.
- For email sending, use a queue (e.g. Bull, RQ) to handle rate limiting and retries.
- For link generation, batch-process in chunks (e.g. 10-50 links per batch) to avoid timeout.
- Cache generated share links to avoid regenerating if operation is retried.
- Log all bulk actions (audit trail: who, what, when, count).
- Consider using background jobs (Celery, Bull) for operations > 2 seconds.

---

## Success metrics

- Teachers can select and share results with 50 students in < 30 seconds (including generation and UI confirmation).
- Bulk email to 50 students completes in < 60 seconds (with progress feedback).
- Bulk export of marks for 100 students completes in < 10 seconds and file is accurate.
- 99%+ of bulk actions complete successfully (partial failure is logged and reported, not silently ignored).
- Teachers find bulk actions intuitive (selection and action are clearly connected).

---

## Open questions / assumptions

1. **Bulk email integration**: Should bulk email be a separate feature with its own UI, or integrated into Bulk Actions? (Recommend: integrate, but share code with standalone email feature.)
2. **Scheduled bulk operations**: Should teachers be able to schedule bulk operations for later (e.g. "share at 3 PM")? (Recommend: out of scope for V3, handle in future scheduling feature.)
3. **Bulk action logging**: Should audit log record bulk actions differently from individual actions? (Recommend: yes, log as single "bulk share" event with count, not 50 individual events.)
4. **Concurrent bulk operations**: If a teacher starts a bulk action while another is running, should the second wait or fail? (Recommend: queue them sequentially, show message "Waiting for previous operation to complete".)
5. **Cancellation**: If a user cancels a bulk operation mid-way, should partial results be kept or rolled back? (Recommend: keep partial results, report which items were completed before cancellation, offer to retry.)

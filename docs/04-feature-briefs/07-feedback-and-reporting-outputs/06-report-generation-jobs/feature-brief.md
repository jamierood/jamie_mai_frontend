# Report Generation Jobs

| Attribute | Value |
|-----------|-------|
| **Feature** | Report Generation Jobs |
| **Stage** | 07 - Feedback and Reporting Outputs |
| **Priority** | Medium |
| **Status** | Draft |
| **Owner** | Product |
| **Last Updated** | 2026-03-31 |

---

## Overview

Report generation jobs manage asynchronous, long-running operations that produce exports (PDFs, CSV files, bulk reports). These operations can take minutes for large classes or complex documents—they must not block the user interface. The job system queues requests, tracks progress, stores results, and handles failure gracefully.

Report generation jobs are part of the broader job orchestration architecture (Stage 1) but are specific to output generation.

---

## User stories

### As a teacher
- I want to export all student summaries as PDFs without waiting for the interface to freeze
- I want to see progress feedback as the export generates
- I want a download link when the export is ready
- I want to retry if an export fails
- I want to cancel a long-running export if needed
- I want to know if an export is still in progress or ready for download

### As a developer
- I want a reliable job queue that handles concurrent requests
- I want clear error reporting and logging for debugging
- I want jobs to be retryable without data loss or duplication
- I want jobs to persist so they can be resumed if the system restarts
- I want the job system to integrate cleanly with the broader orchestration architecture

---

## Scope

### In scope

- **Job queuing and execution**: Teachers request an export (e.g. "bulk PDF export of all student summaries"). The system queues the job and returns immediately with a job ID. The job runs asynchronously in the background.
- **Job types**: Bulk PDF export (all students for an assessment), class summary PDF export, marks CSV/Excel export, combined export (marks + summaries)
- **Progress tracking**: System tracks job progress (e.g. "3 of 15 PDFs generated") and exposes progress to the user interface via an API or real-time connection
- **Job status states**: Queued, running, completed, failed, cancelled
- **Result storage and download**: Once a job completes, the generated file(s) are stored temporarily and a download link is provided. Files are available for a configurable retention period (default: 7 days)
- **Error handling and retry**: If a job fails (e.g. PDF generation error, network issue), the user is informed. The job can be retried from the point of failure (if possible) or from the start
- **Job cancellation**: User can cancel a running job. Partial results are cleaned up; the job is marked as cancelled
- **Logging and auditability**: All jobs are logged with: user ID, job type, parameters, start time, end time, result, errors. Logs are available for debugging and audit trails
- **Resource limits**: System enforces limits on concurrent jobs, file size limits, and storage quotas to prevent abuse

### Out of scope

- Real-time collaborative report generation (not applicable)
- Scheduled/recurring report generation (future feature)
- Job dependency chains (e.g. "only generate export if marking is complete") — handled by the workflow layer, not the job layer
- Complex job workflows with multiple steps (jobs are atomic units of work)

---

## Acceptance criteria

1. **Job queuing and async execution**: When a teacher requests a bulk export, the system immediately returns a job ID and displays a progress UI. The export runs in the background without blocking the interface. The UI can be closed or the teacher can navigate away; the job continues running.

2. **Progress reporting**: As a job runs, progress is tracked and visible to the user: percentage complete, current step (e.g. "Generating PDF 3 of 15"), estimated time remaining (if available). Progress updates are pushed to the client in real-time or polled at reasonable intervals (max 2-second poll).

3. **Job completion and download**: When a job completes successfully, the user is notified (via UI, email if applicable) and provided with a download link. The link remains active for a configurable period (default 7 days). After expiry, the file is automatically deleted.

4. **Error handling and retry**: If a job fails (e.g. PDF generation timeout, disk full), the user is notified with a clear error message. Options are provided to: retry the job, contact support, try an alternative format. Retry does not duplicate work that was already completed (e.g. don't regenerate PDFs that were already created).

5. **Job cancellation**: User can cancel a running job at any time. Cancellation is acknowledged immediately. Partial results are cleaned up; the job is marked as cancelled and not retried automatically.

6. **Job persistence and recovery**: Jobs are persisted in a database. If the system restarts, incomplete jobs are resumed or retried on restart. Long-running jobs do not lose progress due to system restarts or network interruptions.

7. **Concurrency and resource management**: The system limits the number of concurrent jobs (e.g. max 5 jobs at once) to prevent resource exhaustion. Large exports (e.g. 500+ students) are still processed reliably; the job system uses pagination and streaming where possible.

8. **Auditability and logging**: All jobs are logged with: user ID, job type, parameters, timestamp, status, result (success/failure/cancelled), duration. Logs are available for debugging, audit trails, and capacity planning.

---

## Technical requirements

- Job system uses a reliable message queue (e.g. Supabase PgBoss, Bull, AWS SQS, or similar) with persistence
- Job workers are stateless and horizontally scalable
- Jobs include: job ID (UUID), user ID, job type, parameters (assessment ID, format, options), status, progress, result URL, created_at, started_at, completed_at, error message
- File storage uses temporary storage (e.g. S3, local temp folder) with automatic cleanup on expiry
- Job timeout is set based on expected duration (e.g. 30 minutes for bulk export of large class)
- Workers include retry logic with exponential backoff (max 3 retries)
- System monitors job queue health and alerts if queue is growing unbounded

---

## Design constraints

- Job UI is non-blocking and provides clear progress feedback
- Error messages are user-friendly and actionable (not technical stack traces)
- Job results (file names, download links) are short and meaningful
- No sensitive data is stored in job logs (user IDs are OK; marks/feedback details are not)
- File downloads are secured (user can only download their own jobs' results)

---

## Success metrics

- 95%+ of bulk exports complete successfully on first attempt
- Average time from job start to completion is under 5 minutes (for typical 20-student class)
- Users wait less than 10 seconds for job progress updates
- Failed jobs are recovered via retry 90%+ of the time
- 0% data loss due to job failure (partial results are cleaned up correctly)

---

## Dependencies

- Stage 1: Job orchestration architecture (message queue, worker infrastructure)
- Stage 1: User authentication (to secure job downloads and logging)
- 04-export-formats: Export generation logic (PDFs, CSVs, etc.)
- Database: For job persistence and logging
- File storage service: For temporary result storage

---

## Future enhancements

- Scheduled report generation (e.g. "generate class summary every Friday at 3pm")
- Webhook notifications (notify third-party systems when jobs complete)
- Job chaining (e.g. "generate marks export, then email to parents")
- Job prioritisation (e.g. teacher-requested jobs run before system jobs)
- Real-time job monitoring dashboard (for admins)
- Job retry strategies (pause and resume, exponential backoff, max retries)

---

## Notes

The job system is infrastructure, not a user-facing feature. It must be reliable, fast, and invisible when working well. Failure modes (timeouts, crashes, network issues) must be handled gracefully without data loss. Logging and monitoring are essential for production reliability.

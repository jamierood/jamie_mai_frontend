# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Upload State Feedback |
| Parent stage | Stage 4: Submission Intake |
| Sub-stage | 07-upload-state-feedback |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The real-time feedback system that keeps teachers informed about what is happening during and after submission upload. This is the visibility layer that shows teachers the current state of their submissions as they move through the processing pipeline.

Upload state feedback communicates progress at every step:

- **Uploading**: File transmission in progress (per-file and batch progress)
- **Uploaded**: Files received on server; ready for processing
- **Queued**: Submissions waiting for processing (e.g., OCR, validation)
- **Processing**: Active processing in progress (e.g., extracting text, splitting pages)
- **Ready for Marking**: Submissions are validated and available for marking
- **Failed**: Upload or processing failed; clear error message and retry options

The system shows per-file progress for batch uploads and aggregate batch progress. Failed states must show clear error messages, indicate which files/submissions failed, and offer recovery paths (retry, delete failed submission, contact support).

Teachers must never be left without visibility into what is happening. This feature links directly to the job orchestration system (Stage 1) that manages the processing pipeline.

### Why are we building it?

Teachers are anxious when uploading large batches of student work. Without clear feedback, they may assume something is broken and retry, abandon the upload, or contact support unnecessarily. Real-time feedback reduces anxiety, improves confidence, and ensures teachers understand what is happening at each stage. Failed states that lack clarity lead to frustration and lost work.

### Primary user

Teachers uploading submissions to assessments, particularly in batch operations.

### Secondary users

Teachers troubleshooting failed uploads. Support staff helping teachers diagnose processing issues.

## 3. Problem to solve

### User problem

- Teachers upload submissions and don't know if the upload is working or stuck
- Large batch uploads (30+ files) lack per-file visibility; teacher can't tell which file is being processed
- Uploads fail silently or with cryptic error messages
- Teachers don't know whether to retry, contact support, or assume the upload succeeded
- The interface disappears during processing, leaving teachers with no feedback
- Failed submissions are not clearly identified; teacher can't tell which submissions succeeded and which failed

### User outcome

- Teachers see real-time feedback about upload progress (% complete, current file, estimated time remaining)
- Teachers see per-file status (uploading, uploaded, processing, ready) in the marks list as submissions are processed
- If an upload fails, the teacher sees a clear error message explaining what went wrong
- The teacher has obvious options to retry, delete the failed submission, or contact support
- Teachers feel confident that the system is working and their submissions are being processed
- The interface remains visible and responsive throughout the upload and processing workflow

### Business / product outcome

- Reduced support burden from confusing upload states and unclear error messages
- Improved teacher confidence in the platform
- Faster submission intake workflows (no unnecessary retries or manual recovery)
- Better observability into processing pipeline health and bottlenecks
- Improved retention (teachers don't abandon uploads due to lack of feedback)

## 4. Product context

### Where this sits in the workflow

This feature is the visible manifestation of the job orchestration system (Stage 1) in the UI. Upload state feedback is critical for Stage 4: Submission Intake. It bridges between the UI layer (what teachers see) and the processing layer (what the system is doing). Without clear state feedback, teachers lose confidence and the marking pipeline appears broken.

### Dependencies

- Stage 1: Platform Foundations (job orchestration, processing status API)
- Stage 4: Submission Intake (features 01-06 create submissions and trigger processing)
- Real-time update mechanism (WebSockets, polling, or event streaming)
- Assessment detail page (displays submission status list)
- Marks list / submission list (displays per-submission status)

### Related product areas

- Upload form (shows initial upload progress)
- Assessment detail page (shows submission processing status)
- Marks list / submission view (shows submission readiness)
- Job queue / processing system (Stage 1)
- Error handling and recovery flows

## 5. Scope

### In scope

- Display upload progress (uploading %, current file name, estimated time remaining)
- Display per-file status in upload form (uploading, uploaded, queued, processing, ready, failed)
- Display aggregate batch progress (X of Y files uploaded, X of Y processing)
- Real-time status updates as submissions move through processing pipeline
- Clear error messages when upload or processing fails (include error code, reason, suggested action)
- Retry mechanism for failed uploads (teacher can retry a single file or entire batch)
- Indication of processing bottlenecks (e.g., "Queued (5 ahead of you)")
- Status indicators in marks list (e.g., small badge showing "Processing", "Ready", "Failed")
- Estimated time remaining for current operation
- Pause / resume capability for large uploads (optional; resume if interrupted)
- Detailed failure information (what went wrong, which file, suggested remediation)

### Out of scope

- Detailed job logs or internal processing state (too technical for teachers)
- Performance metrics or system health indicators
- Queue prioritisation or "bump to front of queue" capability
- Automatic recovery or self-healing without teacher action
- Processing speed optimisation (that is Stage 1 concern)
- Real-time notifications via email or SMS (email notification is future enhancement)
- Cancellation of processing already underway (pause/resume only)

### V1 product decisions

- Upload progress is shown in a modal or dedicated upload panel (not dismissable; teachers must wait or explicitly close)
- Per-file progress is shown as a list of files with individual status badges
- Aggregate progress is shown as a progress bar ("5 of 30 files uploaded")
- Real-time updates are delivered via polling (1-second interval) or WebSocket (preferred)
- Failed submissions show a retry button and a "view error details" link
- Error messages are teacher-friendly (not stack traces)
- Estimated time is shown if upload will take >5 seconds
- Once all submissions are "ready for marking", the upload panel closes or shows completion message
- Submissions appear in the marks list immediately (even if still processing) with status badge
- Teachers can view submission status in marks list independent of upload panel
- No pause/resume in V1 (future enhancement)

## 6. User stories

- As a teacher, I see a progress bar while uploading files, showing % complete and estimated time remaining
- As a teacher, I can see which file is currently uploading and how many files remain
- As a teacher, I can see real-time status of each file (uploading, uploaded, processing, ready)
- As a teacher, if an upload fails, I see a clear error message explaining what went wrong
- As a teacher, I can retry a failed file without re-uploading the entire batch
- As a teacher, I can view my submissions in the marks list and see their processing status (e.g., "Processing text extraction")
- As a teacher, I understand how long processing will take (e.g., "Queued (5 ahead of you, ~2 minutes remaining)")
- As a teacher, I feel confident that my submissions are being processed correctly, even if processing takes several minutes
- As a teacher, I can see when all my submissions are ready for marking and can proceed to the marking interface
- As a teacher, if a submission is queued or processing, I know I can close the browser and come back later to find it ready

## 7. Functional requirements

### Core behaviour

- **Upload Progress Panel**: During file upload, a modal or panel displays showing: overall progress bar (X of Y files uploaded), list of individual files with status, current file name, estimated time remaining.
- **Per-File Status**: Each file in the list shows status badge (uploading, uploaded, queued, processing, ready, failed) and progress indicator (% complete for uploading files).
- **Real-Time Updates**: As files are uploaded and processed, status updates appear in real-time (via WebSocket or polling). Teacher sees status change from "uploading" to "uploaded" to "queued" to "processing" to "ready".
- **Error Messaging**: If a file fails during upload or processing, a clear error message is displayed. Error message includes: what failed (file name), why it failed (reason), suggested action (retry, delete, contact support).
- **Retry Mechanism**: For failed files, a "Retry" button is present. Teacher can retry a single failed file without re-uploading the entire batch.
- **Estimated Time**: If processing will take >5 seconds, estimated time remaining is shown (e.g., "~1 minute remaining" or "Queued (5 ahead of you)").
- **Batch Completion**: Once all files are uploaded and processed, the panel shows completion message. Teacher can close the panel and view submissions in marks list.
- **Submission Status in Marks List**: Each submission in the marks list has a status badge (ready, processing, failed) visible at a glance.
- **Submission Detail Status**: In submission detail view, teacher can see detailed status (current processing step, estimated time, any warnings).
- **No Progress Loss**: If teacher closes the upload panel or browser, status is preserved. Teacher can re-open panel or marks list to see current status without re-uploading.

### Rules and constraints

- Upload progress modal is non-dismissable during active upload (teacher must wait or explicitly close/cancel)
- Estimated time must be clearly marked as estimate (not guaranteed)
- Error messages must be non-technical (no stack traces, error codes explained)
- Failed files are not automatically retried (teacher must explicitly choose to retry)
- Retried files are treated as new uploads (not resuming; re-transmit entire file)
- Status badges must be clear and unambiguous (use colour, icons, and text)
- Real-time updates must not break responsive layout or cause layout shift
- Status information must be queryable via API (for marks list, detail view, etc.)
- Processing status is provisional until submission is confirmed "ready for marking"
- Submissions in "failed" state must not be available for marking until retry succeeds

### Status / lifecycle behaviour

- **Idle**: Teacher has not yet uploaded; no progress shown
- **Uploading**: File transmission in progress; progress bar shows %, current file, time remaining
- **Uploaded**: File received on server; status changes to "Uploaded"; next file begins uploading
- **Queued**: File is queued for processing (e.g., OCR queue); status shows queue position
- **Processing**: File is actively being processed; status shows current step (e.g., "Extracting text...")
- **Ready for Marking**: File processing complete; submission is available for marking; status shows "Ready"
- **Failed**: Upload or processing failed; error message shown; "Retry" button available
- **Retrying**: After teacher clicks retry, failed file moves back to "Uploading" status
- **Completed**: All files uploaded and processed; panel shows completion; teacher can close and proceed

## 8. Data and system implications

### Core entities involved

- Submission (has status field: uploading, uploaded, queued, processing, ready, failed)
- Upload Job / Batch (tracks overall upload operation status)
- File (has status during upload/processing)
- Processing Job (linked to submission; tracks processing steps)
- Processing Queue (tracks submissions waiting for processing)
- User / Teacher (initiates upload and observes status)

### Data inputs

- Submission ID (from created submission record)
- File metadata (size, name, upload progress)
- Processing job status (from job orchestration system)
- Queue position (if submission is queued)
- Error information (if processing fails)

### Data outputs

- Real-time status updates (via WebSocket, polling, or event stream)
- Status badge / indicator in UI (ready, processing, failed)
- Error message and suggested action
- Estimated time / queue position information
- Completion notification

### Schema / backend implications

- **Submission table**: Add status field (enum: uploading, uploaded, queued, processing, ready, failed)
- **Submission table**: Add status_updated_at (timestamp) for tracking last status change
- **Submission table**: Add processing_error_message (text) for storing error details
- **Submission table**: Add processing_error_code (string) for categorizing errors
- **Upload Batch** (new table): Track batch upload operations (ID, status, file count, submission IDs)
- **Processing Status** (new table or queue): Track per-submission processing job status
- **Index**: submission.status should be indexed for efficient status queries
- **Real-time Update Mechanism**: WebSocket or polling endpoint for status updates

### Permissions / access rules

- Only the teacher who owns the assessment can view upload status
- Status information is tied to authenticated user context
- Workspace isolation applies (status is only visible within correct workspace)

### Privacy / security considerations

- Error messages must not leak sensitive information (e.g., file paths, database errors)
- Queue position should not reveal information about other teachers' submissions
- Status updates should be rate-limited to prevent abuse
- Real-time update mechanism must be authenticated (not public WebSocket)

## 9. Edge cases and failure modes

- **Very slow processing**: If processing takes >5 minutes, estimated time becomes unreliable. System should show "Queued, processing taking longer than expected" instead of a specific time.
- **Network disconnection during upload**: If connection drops mid-upload, server retains partial file. Teacher can retry; system resumes from last byte (if resumable) or restarts (non-resumable).
- **Multiple concurrent uploads**: If teacher initiates a new upload while first batch is still processing, system queues both batches separately. Each batch has independent progress display.
- **Server error during processing**: If processing service crashes, submission is left in "processing" state indefinitely. System detects stalled jobs and transitions to "failed" state after timeout (suggest 30 minutes).
- **File deleted after upload but before processing**: If file is deleted from storage, processing fails with "File not found" error. Teacher must retry or re-upload.
- **Submission status query returns stale data**: Real-time update mechanism may lag. Status badge may show outdated status; teacher can refresh to see current state.
- **Upload panel is closed**: If teacher closes panel before all uploads complete, uploads continue in background. Teacher can re-open panel or view marks list to see current status.
- **Polling interval too frequent**: If status update polling is <1 second, it may overwhelm server. Suggest 1-second intervals with exponential backoff if no updates.
- **WebSocket connection drops**: If real-time connection drops, system falls back to polling. Teacher may see delayed updates until connection is re-established.

## 10. Screen impact

### New screens required

- **Upload Progress Panel**: Modal or dedicated panel showing upload progress, per-file status, and error handling.

### Existing screens impacted

- Upload form (integrated progress panel appears above or alongside form)
- Assessment detail page (shows submission status list with badges)
- Marks list / submission view (shows status badges for each submission)
- Submission detail view (shows detailed status and processing steps)
- Error / failure states (clear error messages and retry flows)

### New UI states introduced

- Uploading state (progress bar, per-file list, time estimate)
- Processing state (status badge with current step)
- Failed state (error message, retry button)
- Queued state (queue position, estimated time)
- Ready state (completion message, proceed to marking)
- Stalled state (processing taking longer than expected)

### Screen briefs to create or update

- **05-submission-intake-screens/02-upload-form** (add progress panel)
- **05-submission-intake-screens/04-submission-list** (add status badges)
- **05-submission-intake-screens/05-submission-detail** (add status and progress info)
- **05-submission-intake-screens/06-error-states** (error messages and recovery flows)

## 11. Component implementation notes

### Likely reusable patterns

- Progress bar component (showing %, current item, time estimate)
- Status badge component (shows state: ready, processing, failed, queued)
- Error message component (displays clear, friendly error text)
- Retry button component
- Loading skeleton (shows loading state while fetching status)
- Modal or panel component (upload progress panel)
- List component (file list with per-item status)
- Real-time update hook (WebSocket or polling subscription)
- Toast / notification component (shows status changes as toast if panel is closed)

### Implementation considerations

- Use WebSocket for real-time updates if infrastructure supports; fall back to polling if not
- Debounce status updates to avoid excessive re-renders (batch updates every 100-200ms)
- Cache status information locally; don't re-fetch from server on every query
- Show estimated time only if >5 seconds remaining; avoid showing "0 seconds remaining"
- Use colour and icons in status badges for quick visual scanning (not text alone)
- Make error messages actionable (include what to do next)
- Ensure upload panel is responsive on mobile (may wrap file list vertically)
- Use keyboard shortcut for common actions (e.g., R to retry)
- Provide "copy error details" button for support tickets
- Ensure status updates don't cause layout shift or jank

## 12. Observability and supportability

### Logging / monitoring needs

- Log each submission status transition with timestamp and user ID
- Log all upload failures with error code, reason, and file details
- Track upload success rate (% of uploads completed without errors)
- Monitor processing job queue depth and latency
- Alert if submissions are stalled in "processing" state for >30 minutes
- Track which error codes are most common (identify patterns)
- Monitor real-time update mechanism health (WebSocket uptime, polling latency)
- Track user behaviour (how many times do users retry failed uploads?)

### Support / admin considerations

- Support can view upload/processing history to diagnose issues
- Support can manually transition submission status if it's stuck (admin override)
- Support can view processing logs for specific submissions
- Support should monitor error rate and alert on spikes
- Support can help debug "stuck processing" issues by viewing job queue

### Audit trail requirements

- Log submission status transitions with timestamp and triggering event
- Log upload failures with full error details (code, message, context)
- Log retry attempts with old and new status
- Audit trail should show complete processing history for troubleshooting

## 13. Acceptance criteria

1. During file upload, a progress panel displays showing the percentage uploaded, current file name, and estimated time remaining (if >5 seconds).

2. The progress panel lists each file with an individual status badge (uploading, uploaded, queued, processing, ready, failed).

3. Real-time status updates appear in the progress panel as files move through uploading and processing states.

4. If a file fails to upload or process, a clear, teacher-friendly error message is displayed explaining what went wrong.

5. For failed files, a "Retry" button is available allowing the teacher to retry without re-uploading the entire batch.

6. Once all files are uploaded and processed, the progress panel displays a completion message. Teacher can close the panel.

7. In the marks list or submission view, each submission displays a status badge (ready, processing, failed) without requiring the teacher to open the upload panel.

8. Estimated time remaining is shown as a human-readable estimate (e.g., "~1 minute" or "Queued (5 ahead of you)") and is clearly marked as an estimate.

9. If the teacher closes the upload panel or browser, the upload continues in the background. Status can be checked later by viewing the marks list or reopening the progress panel.

10. Status badges use colour, icons, and text to be quickly recognisable. A processing submission is visually distinct from a failed one.

## 14. QA scenarios

### Happy path

- Teacher uploads 5 files
- Progress panel opens showing "Uploading file 1 of 5 (20% complete, ~2 minutes remaining)"
- Teacher sees file list with status badges: "uploading", "pending", "pending", "pending", "pending"
- As files upload, status changes to "uploaded" then "queued" then "processing"
- Teacher sees status updates in real-time as files move through queue
- After ~2 minutes, all files show "ready"
- Completion message appears; teacher closes panel
- In marks list, all submissions show "Ready" status badge

### Failure scenario

- Teacher uploads 3 files
- File 1 uploads successfully and starts processing
- File 2 fails to upload with error "File too large (50MB max)"
- Error message appears: "File 2 failed. File size exceeds 50MB limit. Try uploading a smaller file or contact support."
- "Retry" button is available
- Teacher closes file 2 error; file 3 continues uploading
- File 1 finishes processing (shows "Ready")
- File 3 finishes uploading and starts processing
- Teacher can click "Retry" to retry file 2

### Processing delay scenario

- Teacher uploads file with 500 pages (combined PDF split)
- File uploads quickly (status changes to "uploaded")
- Processing begins (status shows "Processing pages...")
- Teacher sees queue indicator: "Queued (8 ahead of you, ~5 minutes remaining)"
- Teacher decides to close panel and come back later
- Teacher closes upload panel
- Processing continues in background
- Teacher checks marks list 5 minutes later; submission is now "Ready"

### Network disconnect scenario

- Teacher uploads 10 files
- After uploading 3 files, network connection drops
- Upload panel shows error: "Connection lost. Your submissions have been saved. Retry failed files to continue."
- Teacher can click "Retry" to resume uploading remaining files
- Or teacher can close panel; system will process already-uploaded files
- Teacher can check marks list to see current status of all files

### Permission / security checks

- Unauthenticated user cannot see upload panel (remains on login page)
- Teacher can only see status for assessments they own
- Status information does not leak other teachers' data (workspace isolation)

### Failure / recovery checks

- Upload processing stalls for >30 minutes
  - Expected: System transitions submission to "failed" state with error "Processing timed out. Contact support."
- Processing service crashes
  - Expected: User sees queued submissions; after timeout, receives error and retry option
- File is deleted from storage after upload but before processing
  - Expected: Processing fails; error message "File not found. Original file may have been deleted. Re-upload and retry."

## 15. Open questions

- **Real-time mechanism**: Should the system use WebSocket (better real-time, more complex) or polling (simpler, slight delay)? Assuming WebSocket with polling fallback for V1.
- **Estimated time accuracy**: How should estimated time be calculated? Server-side (process jobs currently in queue) or client-side (based on file size)? Assuming server-side based on queue depth.
- **Pause / resume**: Should large uploads support pause and resume, or should teacher re-upload on interruption? Assuming re-upload for V1; pause/resume is future enhancement.
- **Error codes**: Should error codes be revealed to teacher, or just human-readable messages? Assuming human-readable only; error codes in logs for support.
- **Processing details**: How much detail should processing status show? (e.g., "Extracting text" vs. "Step 3 of 7: OCR")? Assuming high-level steps only (not too technical).
- **Concurrent uploads**: Should teacher be able to upload while first batch is still processing? Assuming yes; batches are independent.

## 16. Final implementation brief

**Objective**: Provide clear, real-time feedback about submission upload and processing status, ensuring teachers understand what is happening at every step and have clear recovery paths for failures.

**Core deliverables**:

1. Upload progress panel showing overall progress, per-file status, current file, estimated time
2. Per-file status badges (uploading, uploaded, queued, processing, ready, failed)
3. Real-time status updates via WebSocket or polling
4. Clear, teacher-friendly error messages for upload and processing failures
5. Retry mechanism for failed files (without re-uploading entire batch)
6. Status badges in marks list and submission detail views
7. Estimated time and queue position information
8. Completion notification and flow to marking interface
9. Persistent status (visible even after closing upload panel)

**Success criteria**: Teachers always know what is happening during upload and processing, never feel like uploads are stuck or lost, can easily retry failed uploads, and understand when submissions are ready for marking. Support burden for "what happened to my upload?" questions is minimised.

---

**Stage**: Submission Intake (Stage 4)
**Timeline**: High priority baseline feature
**Dependencies**: Stage 1 (job orchestration, status API), features 01-06 (preceding intake features), real-time update mechanism
**Owned by**: Marking.ai Product team

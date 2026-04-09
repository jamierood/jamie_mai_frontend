# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Upload Form UX |
| Parent stage | Stage 4: Submission Intake |
| Sub-stage | 02-upload-form-ux |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The user interface and interaction design of the submission upload form. This covers the entire upload experience:

- Drag-and-drop file upload zone
- File picker (native file browser)
- File list display with file names, sizes, and upload progress
- Progress indicators (per-file and overall)
- Progress bars and percentage completion
- File removal/cancellation before upload
- Clear feedback on what is happening at each stage
- Success and error state messaging
- Form actions (Cancel, Upload)

The upload form is one of the most important trust surfaces in the product. Teachers must feel confident, informed, and in control throughout the process.

### Why are we building it?

A well-designed upload form is fundamental to teacher trust. Teachers are uploading student work—sensitive, mission-critical data. They need to see exactly what is being uploaded, understand progress, and feel confident that the system is handling their files correctly. A poorly designed form creates anxiety, leads to duplicate submissions, and damages trust in the product.

### Primary user

Individual teachers uploading student submissions for marking.

### Secondary users

Teachers uploading on behalf of others. School administrators uploading bulk submissions. Students uploading their own work (future enhancement).

## 3. Problem to solve

### User problem

- Teachers cannot see what files are queued for upload
- Upload progress is invisible or unclear
- Teachers do not know if the upload succeeded or failed
- File sizes and metadata are not visible
- The upload interface feels slow or unresponsive
- Teachers cannot cancel uploads or remove files from the queue
- Error messages are vague or unhelpful

### User outcome

- Teachers can see all files they have selected for upload before submitting
- Upload progress is visible per-file and overall
- Teachers understand exactly what is happening at each stage
- File names, sizes, and metadata are clearly displayed
- Feedback is immediate and responsive (no ambiguous delays)
- Teachers can remove files or cancel uploads at any time
- Error messages are specific and actionable
- Teachers feel confident that their submissions are being handled correctly

### Business / product outcome

- Higher confidence in submission upload workflows
- Reduced support inquiries about upload status and failures
- Lower duplicate submission rates (teachers know uploads succeeded)
- Improved product perception (upload feels polished, professional)
- Increased completion rates in the submission intake workflow

## 4. Product context

### Where this sits in the workflow

This is the upload form interface in Stage 4: Submission Intake. Teachers reach this form via entry points (feature 01), fill it with files, validate those files (feature 03), and then proceed to student identity capture (feature 05) or state feedback (feature 07). The upload form is a critical surface for teacher interaction and must communicate clearly.

### Dependencies

- Stage 1: Platform Foundations (file storage, job queuing)
- Feature 01: Submission Entry Points (navigation to this form)
- Feature 03: File Validation (validation logic applied to selected files)
- Feature 05: Student Identity Capture (next step after upload)
- Feature 07: Upload State Feedback (progress tracking during/after upload)

### Related product areas

- Assessment detail page (assessment context displayed)
- File processing pipeline (Stage 5, triggered by upload form submission)
- Submission list (updated after upload completes)
- Design system (upload component patterns)

## 5. Scope

### In scope

- Drag-and-drop upload zone with clear visual affordances
- Native file picker (file browser dialog)
- File list display showing selected files
- File metadata display (name, size, file type icon)
- Per-file upload progress indicator
- Overall upload progress indicator
- Upload progress percentage (0-100%)
- Ability to remove files from the queue before upload
- Ability to cancel ongoing uploads
- Clear feedback on upload state (idle, uploading, complete, failed)
- Error messaging for validation failures
- Success messaging after upload completes
- Form actions: Cancel and Upload buttons
- Loading states and spinners
- Mobile-responsive layout
- Keyboard accessibility (focus, tab order, ARIA labels)

### Out of scope

- File type conversion or transformation (handled by processing pipeline)
- Document processing or page extraction (Stage 5)
- Student identity entry (feature 05)
- Marking guide integration (Stage 5)
- Batch splitting or page-level handling (feature 06)
- Sharing or export of upload results (Stage 7)
- Advanced upload features like resume on failure (future enhancement)

### V1 product decisions

- Drag-and-drop and file picker are both supported (dual affordance for accessibility)
- File list displays name, size, and type icon
- Progress is shown per-file and overall
- Teachers can remove files before upload starts
- Teachers can cancel uploads in progress (if cancellation API is available)
- Error messages display specific validation failure reasons
- Success state shows completion message and next-step affordances
- Form is modal or full-page (not embedded in assessment detail page)
- Mobile layout consolidates controls but preserves affordances

## 6. User stories

- As a teacher, I can drag files onto the upload form and see them added to a file list
- As a teacher, I can click a file picker button and select files from my computer
- As a teacher, I can see the file name, size, and type icon for each selected file
- As a teacher, I can remove individual files from the upload queue before submitting
- As a teacher, I can see upload progress as a percentage for each file and overall
- As a teacher, I can cancel an ongoing upload and stop the process
- As a teacher, I see a clear success message when the upload completes
- As a teacher, I see specific error messages if files fail validation
- As a teacher, I feel confident that the upload process is working correctly and my files are safe
- As a teacher on a mobile device, I can access the upload form and upload files easily

## 7. Functional requirements

### Core behaviour

- **Drag-and-Drop Zone**: A clearly marked drop zone accepts files via drag-and-drop. Visual feedback (highlighting, colour change) indicates the drop zone is active. Files are added to the file list immediately upon drop.
- **File Picker**: A "Select Files" or "Browse" button opens a native file picker dialog, filtering for supported file types (PDF, PNG, JPG, JPEG). Selected files are added to the file list.
- **File List**: Selected files are displayed in a list showing name, size (in KB/MB), and file type icon. Each file row includes a remove button.
- **File Removal**: Clicking the remove button on a file row deletes that file from the queue before upload starts.
- **Upload Submission**: A prominent "Upload" or "Continue" button submits all files in the queue. Button is disabled if the file list is empty.
- **Progress Display**: As files upload, a progress bar (0-100%) is shown per file and overall. Percentage text is displayed alongside progress bar.
- **Upload Cancellation**: A "Cancel" button is visible during upload. Clicking it stops the upload process and removes pending uploads from the queue.
- **Success State**: After upload completes, a success message is displayed: "Submissions uploaded successfully" or similar. A "Next" or "Continue" button navigates to the next step (student identity capture or state feedback).
- **Error State**: If files fail validation (feature 03), specific error messages are displayed below the affected files (e.g., "File too large (exceeds 25 MB limit)"). The user can remove the file or correct the issue.
- **Empty State**: If no files are selected, a message prompts the user to select files via drag-and-drop or file picker.

### Rules and constraints

- File list must display at least 5 files simultaneously (scrollable if more)
- Progress bar must update at least every 500ms (no stale progress)
- Upload button is disabled until at least one valid file is selected
- Cancel button is only visible during active upload
- File size limits are validated before upload (server-side validation still applies)
- File names are truncated in display if they exceed 50 characters (full name in tooltip)
- Maximum number of files in a single upload session is not enforced in V1 (subject to testing)
- File size and type validation happen both client-side (fast feedback) and server-side (security)
- Drag-and-drop zone is always visible and at least 200px tall (mobile-friendly minimum)

### Status / lifecycle behaviour

- **Empty State**: No files selected, drag-and-drop zone is visible and active
- **Files Selected**: One or more files in the list, "Upload" button is enabled
- **Upload In Progress**: Progress bars visible, "Cancel" button is visible, file list may be disabled
- **Upload Complete**: Success message displayed, "Next" or "Continue" button is visible
- **Upload Failed**: Error messages displayed for affected files, user can retry or remove files
- **File Removed**: File is deleted from list, "Upload" button remains enabled if other files exist

## 8. Data and system implications

### Core entities involved

- Submission (will be created after upload)
- File (uploaded file objects)
- Assessment (context for upload)
- User (uploader)

### Data inputs

- File objects from file picker or drag-and-drop
- File metadata (name, size, type, last modified)
- Assessment ID (from form context)
- User ID (from authenticated session)

### Data outputs

- File blobs sent to server for storage
- Upload metadata (file name, size, upload timestamp)
- Upload progress events (for UI feedback)
- Upload completion event with submission ID

### Schema / backend implications

- Submission table must have fields for file storage references
- File storage backend must support multipart uploads (for large files)
- Upload job queue must track per-file progress
- Webhook or callback mechanism needed to notify UI of upload completion
- No new schema required; existing file and submission models are sufficient

### Permissions / access rules

- Only authenticated teachers can upload files
- Teacher must have edit access to the target assessment
- Files are associated with the teacher's workspace
- File storage is access-controlled by workspace and assessment

### Privacy / security considerations

- Files are not virus-scanned at upload time (may be added in processing pipeline)
- File names are preserved and visible to teachers; may contain sensitive information
- Student data in files is not encrypted in transit (HTTPS assumed)
- File size limits prevent abuse (DoS prevention)
- Server-side validation validates file types (client-side validation is for UX only)

## 9. Edge cases and failure modes

- **Network interruption**: If upload is interrupted mid-transfer, an error message is shown. Teacher can retry or remove the file.
- **File deleted after selection**: If a file is deleted from disk after being selected but before upload, the upload will fail with an appropriate error.
- **Rapid file selection**: If teacher selects many files in rapid succession, the file list updates gradually without freezing the UI.
- **Large file handling**: If a file is very large (>500 MB), upload may take time; progress bar should update regularly to show activity.
- **Duplicate files**: If teacher selects the same file twice, it appears twice in the list; no automatic deduplication.
- **Browser tab closed**: If teacher closes the browser tab during upload, the upload is cancelled and files remain on the server (orphaned).
- **Session expiration**: If the session expires during upload, a login prompt is shown and the upload is aborted.
- **Storage quota exceeded**: If the user's storage quota is exceeded, an error message explains the issue and suggests removing old submissions.
- **Validation timeout**: If client-side validation takes too long (>5 seconds), a message indicates validation is in progress.
- **Mobile device storage**: On mobile devices, file picker may have different behaviour (e.g., limited to camera roll); handled gracefully.

## 10. Screen impact

### New screens required

- Upload form screen (modal or full page)

### Existing screens impacted

- Assessment detail page (navigates to upload form)
- Submissions tab (displays new submissions after upload)
- Next step in workflow (student identity form or state feedback)

### New UI states introduced

- Upload form with drag-and-drop zone
- File list with selected files
- Upload progress state
- Upload success state
- Upload error state
- File removal confirmation (optional)

### Screen briefs to create or update

- **05-submission-intake-screens/02-upload-form** (new screen: upload form, file list, progress states)
- **05-submission-intake-screens/02-upload-form-states** (new states: empty, files selected, uploading, success, error)

## 11. Component implementation notes

### Likely reusable patterns

- Drag-and-drop zone component (custom or from design system)
- File picker button (Untitled UI Button)
- File list component (custom or from Table component)
- Progress bar component (Untitled UI Progress)
- Error message component (Alert or Error state)
- Success message component (Toast or inline feedback)
- Modal or drawer (if form is modal-based)
- Spinner/loader (during upload)

### Implementation considerations

- Use Web File API (`<input type="file">` and Drag-and-Drop Events) for file selection
- Implement client-side file size validation for immediate feedback
- Use FormData API for multipart file upload
- Track upload progress using XMLHttpRequest `progress` event or Fetch `ReadableStream`
- Debounce progress bar updates to avoid excessive UI reflows
- Use optimistic rendering (show files immediately in list, validate asynchronously)
- Handle large files gracefully (chunked uploads may be needed for files >100 MB)
- Implement error recovery (retry button for failed files)
- Use ARIA labels and keyboard navigation for accessibility
- Test drag-and-drop on various browsers (IE11 support if needed)

## 12. Observability and supportability

### Logging / monitoring needs

- Log file upload start with file name, size, user ID, timestamp
- Track upload success/failure rates
- Monitor upload duration (average, p95, p99)
- Log validation errors and their frequency
- Alert if average upload latency exceeds threshold
- Track how many files are typically uploaded per session

### Support / admin considerations

- Support team can view upload logs to diagnose issues
- Support can identify common file validation errors (e.g., too large, wrong format)
- No special support considerations for V1

### Audit trail requirements

- Log file upload event with timestamp, user ID, file name, size
- Record validation failures and error codes
- Note: Detailed submission audit logging happens in downstream features

## 13. Acceptance criteria

1. A drag-and-drop zone is clearly visible on the upload form, at least 200px tall, with visual feedback when files are dragged over it.

2. Files dragged onto the drop zone are added to a file list showing name, size, and file type icon within 500ms.

3. A "Select Files" button opens a native file picker filtering for supported file types (PDF, PNG, JPG, JPEG).

4. Files selected via file picker are added to the file list and display identically to drag-and-dropped files.

5. Each file in the list has a "Remove" button that deletes the file from the queue before upload begins.

6. The "Upload" button is disabled when the file list is empty and enabled when at least one file is selected.

7. Clicking the "Upload" button starts the upload process, and a progress bar is displayed per file and overall, updating at least every 500ms.

8. Upload progress is displayed as a percentage (0-100%) alongside the progress bar.

9. A "Cancel" button is visible during upload and stops the process when clicked; pending uploads are removed from the queue.

10. After upload completes successfully, a success message is displayed and a "Next" or "Continue" button navigates to the next workflow step.

11. If a file fails validation, a specific error message is displayed below the file (e.g., "File too large (exceeds 25 MB limit)") and the file is highlighted or marked as invalid.

12. Teachers can remove invalid files and retry the upload without re-selecting all files.

13. If upload is interrupted (network error, session expiration), an error message is displayed and the user can retry or remove affected files.

14. On mobile devices, the upload form is fully functional and drag-and-drop is replaced with file picker as primary input method.

15. All interactive elements (buttons, drag zone, file list items) are keyboard accessible and have appropriate ARIA labels.

## 14. QA scenarios

### Happy path

- Teacher opens upload form
- Teacher sees empty drag-and-drop zone
- Teacher drags 3 PDF files onto the zone
- Files appear in the list with names and sizes
- Teacher clicks "Upload"
- Progress bars appear and update during upload
- All files complete (100%)
- Success message is displayed
- Teacher clicks "Next" to proceed

### Edge cases

- Teacher drags and drops 50 files at once (list scrolls, no UI freeze)
- Teacher selects files via file picker after drag-drop
- Teacher removes a file from the middle of the list
- Teacher cancels upload halfway through
- Teacher uploads a file >100 MB (progress updates regularly)
- Teacher uploads files with special characters in names (names display correctly)
- Teacher on mobile device uses file picker instead of drag-and-drop

### Permission / security checks

- Unauthenticated user cannot see upload form (redirected to login)
- Authenticated user can upload to assessments they own
- User without edit access cannot upload (form shows permission error)

### Failure / recovery checks

- Network interruption during upload: error displayed, user can retry
- File deleted from disk before upload: error displayed for that file
- Session expires during upload: login prompt shown, upload aborted
- Server rejects file (validation fails): specific error message displayed
- Drag file over browser edge: file is not lost; drop zone remains active
- User closes browser tab: upload stops (file may be orphaned on server)

## 15. Open questions

- **File size limit**: What is the maximum file size per submission? Assuming 25 MB per file, 100 MB total per upload session (subject to testing).
- **File type support**: Should the form support additional file types (DOCX, XLSX, etc.)? Assuming PDF, PNG, JPG only in V1.
- **Chunked uploads**: For files >100 MB, should uploads be chunked? Assuming no chunking in V1; revisit if large files are common.
- **Duplicate file handling**: If teacher uploads the same file twice, should it be prevented or allowed? Assuming allowed (duplicates removed during processing).
- **Auto-retry**: Should failed uploads automatically retry, or require user action? Assuming manual retry in V1.
- **Multiple submissions**: Can teacher upload in multiple sessions, or is one upload session per assessment expected? Assuming multiple sessions supported.
- **Progress bar style**: Should progress be cumulative (all files together) or per-file? Assuming both shown.

## 16. Final implementation brief

**Objective**: Create a trustworthy, transparent upload form that makes teachers feel confident uploading student submissions. All actions should provide immediate visual feedback, and the interface should make the upload process feel fast, safe, and under the teacher's control.

**Core deliverables**:

1. Drag-and-drop zone (clear affordance, visual feedback, >200px height)
2. File picker button (native dialog, type filtering)
3. File list component (name, size, type icon, remove button)
4. Upload functionality (multipart, progress tracking)
5. Per-file and overall progress bars (updates every 500ms)
6. Cancel button (visible during upload only)
7. Success and error states (clear messaging)
8. Mobile-responsive layout (file picker primary on mobile)
9. Keyboard accessibility (ARIA labels, focus management)
10. Error recovery paths (retry, remove files)

**Success criteria**: Teachers can upload multiple files, see clear progress, cancel if needed, and feel confident the system is handling their files correctly. Upload feels fast, responsive, and professional.

---

**Stage**: Submission Intake (Stage 4)
**Timeline**: High priority baseline feature
**Dependencies**: Feature 01 (entry points), feature 03 (validation), Stage 1 (file storage)
**Owned by**: Marking.ai Product team

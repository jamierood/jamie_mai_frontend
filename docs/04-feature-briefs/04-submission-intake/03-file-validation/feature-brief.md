# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | File Validation |
| Parent stage | Stage 4: Submission Intake |
| Sub-stage | 03-file-validation |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The validation of uploaded submission files to ensure they meet technical and format requirements before processing. This covers:

- Client-side validation (immediate feedback during upload form interaction)
- Server-side validation (authoritative, security-first checks after upload)
- File type validation (PDF, PNG, JPG only)
- File size validation (per-file and batch limits)
- Page count validation (PDFs with excessive pages are flagged)
- Corrupt file detection (invalid or damaged files are rejected)
- Clear error messaging for validation failures
- Recovery paths (user can remove invalid files and retry)

Validation is not about rejecting bad student work; it is about technical file integrity and supporting the downstream processing pipeline.

### Why are we building it?

Teachers upload student work from various sources (student emails, Google Classroom, pen and paper scans, etc.). Files may be corrupted, overly large, unsupported formats, or malformed. Without validation, invalid files propagate through the system, causing failures in the processing pipeline, obscuring actual student work, and creating support burden. Validation catches problems early, provides clear feedback, and protects the integrity of downstream workflows.

### Primary user

Individual teachers uploading student submissions.

### Secondary users

School administrators uploading bulk submissions. Support team diagnosing upload issues.

## 3. Problem to solve

### User problem

- Teachers upload files that are too large or in unsupported formats
- The system fails to process files without explaining why
- Teachers do not know what file types are acceptable
- Validation errors are vague or unhelpful
- Teachers cannot correct issues and retry
- Invalid files remain in the system, causing confusion

### User outcome

- Clear file format and size requirements are communicated upfront (in form hints or help text)
- Files are validated before being sent to the server (fast feedback)
- Validation errors are specific and actionable (e.g., "PDF exceeds 50 MB" not "File too large")
- Teachers can see which files are invalid and why
- Teachers can remove invalid files and retry upload
- All uploaded files are guaranteed to be processable by the system

### Business / product outcome

- Reduced processing failures and error handling costs
- Lower support burden (fewer "why didn't my file upload?" issues)
- Faster time from upload to marking (no processing delays for invalid files)
- Higher reliability and confidence in the submission pipeline
- Better product experience (errors feel preventable, not magical)

## 4. Product context

### Where this sits in the workflow

This feature validates files during and after the upload form (feature 02) in Stage 4: Submission Intake. Validation gates the transition from upload to student identity capture (feature 05) and state feedback (feature 07). Invalid files are rejected and user is prompted to fix or remove them.

### Dependencies

- Stage 1: Platform Foundations (file storage, job queuing)
- Feature 02: Upload Form UX (validation results displayed in form)
- Feature 05: Student Identity Capture (next step after valid upload)
- Feature 07: Upload State Feedback (processing validation errors)
- Processing Pipeline (Stage 5, depends on valid files)

### Related product areas

- File storage and handling (Stage 1)
- Error handling and user feedback patterns (design system)
- Processing pipeline and job queuing (Stage 5)

## 5. Scope

### In scope

- Client-side file type validation (PDF, PNG, JPG/JPEG only)
- Client-side file size validation (per-file and batch limits)
- Client-side page count estimation (warn if PDF has very many pages)
- Client-side corruption detection (basic checks for file integrity)
- Server-side file type validation (authoritative, security-critical)
- Server-side file size validation (final gate before storage)
- Server-side page count validation (if processing extracts pages)
- Server-side corruption/integrity checks (detailed inspection)
- Clear error messages for each validation failure type
- User feedback during validation (progress, validation status)
- Recovery paths (remove invalid files, retry upload)
- Validation result reporting (which files passed, which failed)

### Out of scope

- Virus/malware scanning (future security enhancement)
- Deep file content analysis (e.g., checking for text extraction quality)
- Format conversion or remediation (e.g., converting DOCX to PDF)
- Student work quality assessment (that is marking, not validation)
- Page splitting or extraction (feature 06)
- Content filtering or moderation (future feature)

### V1 product decisions

- Supported file types: PDF, PNG, JPG/JPEG only
- Maximum file size per file: 25 MB
- Maximum batch size per upload session: 100 MB total
- Maximum page count per PDF: 200 pages (warn, allow with acknowledgement)
- Corrupt file detection: Basic magic number checks, file size vs. declared size
- Validation happens client-side (fast feedback) and server-side (security)
- Invalid files are not stored; rejected before upload completes
- Error messages are specific (e.g., "File too large") not generic

## 6. User stories

- As a teacher, I see file type and size requirements clearly displayed on the upload form
- As a teacher, I attempt to upload a DOCX file and see a message: "File format not supported. Please upload PDF or image files."
- As a teacher, I attempt to upload a 50 MB PDF and see a message: "File too large (exceeds 25 MB limit). Please choose a different file."
- As a teacher, I attempt to upload a corrupted PDF and see a message: "File appears to be corrupted or invalid. Please try again or choose a different file."
- As a teacher, I select multiple files and one is too large; that file is highlighted as invalid and others can still be uploaded
- As a teacher, I remove an invalid file from the upload list and retry upload without selecting all files again
- As a teacher uploading a 150-page PDF, I see a warning: "This PDF has many pages. Make sure all pages are student submissions and not supplementary materials."
- As a teacher, I feel confident that all uploaded files are valid and will not cause processing errors

## 7. Functional requirements

### Core behaviour

- **File Type Validation (Client)**: When a file is selected or dropped, its type is validated immediately. Only PDF, PNG, JPG, JPEG types are allowed. If a file is invalid type, it is marked in the file list with an error message: "File format not supported. Supported formats: PDF, PNG, JPG."
- **File Type Validation (Server)**: After upload completes, server validates file type using magic numbers (file signatures), not just file extension. If validation fails, upload is rejected with error message.
- **File Size Validation (Client)**: Each file's size is checked immediately. Maximum per-file size is 25 MB. If exceeded, error message: "File too large (X MB). Maximum size is 25 MB."
- **Batch Size Validation**: Total size of all files in upload session is checked. Maximum batch size is 100 MB. If exceeded, error message displayed or additional files rejected.
- **Page Count Validation**: For PDFs, attempt to estimate page count (by counting PDF objects). If page count exceeds 200, a warning is shown: "This PDF has 250+ pages. Please ensure all pages are student submissions."
- **Corruption Detection (Client)**: Basic file integrity checks (file header validation, size consistency). If a file appears corrupted, mark with error: "File appears to be corrupted or invalid."
- **Corruption Detection (Server)**: Deeper integrity checks (PDF structure validation, image metadata validation). If validation fails, file is rejected before storage.
- **Validation Status Display**: As files are validated, visual indicators show validation status (checkmark for valid, X for invalid, spinner while validating).
- **Error Message Display**: Each invalid file has an error message displayed inline in the file list, explaining the specific failure reason.
- **Invalid File Removal**: Files marked as invalid remain in the list until teacher removes them or fixes the issue.
- **Recovery**: Teacher can remove invalid files and retry upload; only valid files are submitted.

### Rules and constraints

- Client-side validation is for UX responsiveness only; server-side is authoritative
- File type validation must use magic numbers (signatures), not file extensions
- File size limits are enforced strictly (no exceptions without override option)
- Page count warnings are informational, not blockers (teacher can proceed with high-page PDFs)
- Validation messages must be specific and actionable
- Validation should not block upload form submission if at least one valid file exists
- All validation logic is deterministic (same input always produces same output)
- Validation does not inspect file content (only structure and metadata)
- Rejected files are not stored; rejected before upload completes

### Status / lifecycle behaviour

- **File Selected**: File is immediately validated; status indicator appears
- **Validation In Progress**: Spinner shown while file integrity is being checked
- **Valid**: File is marked as valid, can be uploaded
- **Invalid**: File is marked with error message, cannot be uploaded (highlighted in list)
- **Upload Started**: Only valid files are included in upload
- **Upload Cancelled**: Validation state is reset; file remains in list if teacher wants to retry
- **Upload Complete**: Validation results are reported (X files passed, Y files rejected)

## 8. Data and system implications

### Core entities involved

- File (uploaded file object, validated before storage)
- Submission (created after all files are validated and uploaded)
- Upload Job (tracks validation and upload progress)
- Validation Result (records which files passed/failed validation)

### Data inputs

- File objects from file picker or drag-and-drop
- File metadata (name, size, type, content)
- File content (binary data for integrity checks)

### Data outputs

- Validation result per file (valid or invalid, error reason)
- Upload status (which files uploaded successfully)
- Error log (validation failures, for support/debugging)

### Schema / backend implications

- File table may include "validation_status" field (passed, failed, rejected)
- Upload job table may include "validation_results" field (JSON array of per-file results)
- Error log table for tracking validation failures
- No new schema required for V1; existing file and submission models are sufficient

### Permissions / access rules

- Only authenticated teachers can initiate validation
- Validation is performed on files within teacher's workspace/assessment context
- Validation results are visible to file uploader only (until submission is shared)

### Privacy / security considerations

- File content is inspected only for integrity (no content analysis or scanning)
- Invalid files are not stored; rejected before storage completes
- Validation logic does not expose file content in error messages
- Validation failures are logged (with file name and error reason) for support purposes
- Server-side validation uses secure magic number checking to prevent file type spoofing

## 9. Edge cases and failure modes

- **File modified after selection**: If file is modified on disk after being selected but before upload, validation may fail with "file size mismatch" error
- **Partially corrupted file**: File header is valid but internal structure is corrupted; server-side validation catches this
- **File with wrong extension**: File has .jpg extension but is actually a PDF; magic number validation detects this
- **Very large PDF**: PDF with 500+ pages is selected; page count warning is shown, user can proceed or remove
- **ZIP file misnamed**: Teacher uploads a ZIP file renamed to .pdf; validation detects and rejects it
- **Zero-byte file**: Empty file is selected; validation detects and rejects as corrupted
- **File name encoding issues**: File name contains special characters (emoji, non-ASCII); validation and display handle gracefully
- **Antivirus interference**: Antivirus software on teacher's computer delays file reading; validation timeout is handled gracefully
- **Network timeout during validation**: Validation request times out; error is shown and user can retry
- **Validation server overloaded**: Server validation queue is long; user sees "validation in progress" message

## 10. Screen impact

### New screens required

- None (validation happens within upload form)

### Existing screens impacted

- Upload form (display validation status, error messages)
- File list (show per-file validation indicators)
- Upload progress display (show validation progress)

### New UI states introduced

- File validation in progress (spinner)
- File valid (checkmark)
- File invalid (error icon)
- Validation error message (below file)
- Page count warning (informational)
- Batch size warning (if approaching limit)

### Screen briefs to create or update

- **05-submission-intake-screens/02-upload-form** (update with validation states, error messages)
- **05-submission-intake-screens/02-upload-form-states** (add validation in-progress, valid, invalid states)

## 11. Component implementation notes

### Likely reusable patterns

- File validation hook (custom, reusable across upload flows)
- Validation error message component (Alert or inline error)
- Validation status indicator (Icon with spinner/checkmark/X)
- File list item with validation display
- Help text component (clarify file type/size requirements)
- Progress indicator (for validation scanning)

### Implementation considerations

- Use File Reader API to check file headers (magic numbers) client-side
- Implement PDF page count estimation using text parsing or binary analysis
- For images, validate JPEG/PNG signatures (FFD8 FF for JPEG, 89 50 4E 47 for PNG)
- Use async validation to avoid blocking UI (validate files in background)
- Batch validation requests to server (do not validate each file individually)
- Cache validation results per file to avoid re-validating if user retries
- Handle file encoding issues in error messages (sanitize special characters)
- Display validation progress clearly (which files are validating, which are complete)
- Implement server-side validation first (client-side is optimisation, not security boundary)

## 12. Observability and supportability

### Logging / monitoring needs

- Log validation attempt per file (name, size, type, timestamp)
- Track validation failure rates by failure type (unsupported format, too large, corrupted, etc.)
- Log page count warnings (how many teachers see this warning)
- Monitor validation latency (client-side and server-side)
- Alert if validation failure rate exceeds threshold (may indicate upload quality issue)
- Track which validation errors are most common (product insight)

### Support / admin considerations

- Support can view validation logs to diagnose file issues
- Support can identify trends (e.g., many teachers uploading DOCX files, suggesting need to add support)
- Support can override validation for specific files if needed (future feature)

### Audit trail requirements

- Log validation result per file with timestamp, user ID, assessment ID
- Record validation error code and message for failed files
- Note: Detailed submission audit logging happens in downstream features

## 13. Acceptance criteria

1. File type validation (client-side) rejects files that are not PDF, PNG, or JPG/JPEG within 1 second of selection.

2. An error message "File format not supported. Supported formats: PDF, PNG, JPG." is displayed for invalid file types.

3. File size validation (client-side) rejects files exceeding 25 MB per file, displaying: "File too large (X MB). Maximum size is 25 MB."

4. Batch size validation prevents uploading if total file size exceeds 100 MB; an appropriate error message is displayed.

5. Page count validation estimates PDF page count and warns if exceeding 200 pages: "This PDF has X pages. Please ensure all pages are student submissions."

6. Corruption detection (client-side) flags files with invalid headers or size inconsistencies with error: "File appears to be corrupted or invalid."

7. Validation status is visually indicated per file (checkmark for valid, X for invalid, spinner while validating).

8. Invalid files remain in the file list until removed by the teacher; they cannot be uploaded.

9. Server-side validation (using magic number checking) validates file types before storage and rejects invalid files with specific error messages.

10. Teacher can remove invalid files and retry upload without re-selecting all files.

11. Validation messages are specific and actionable; no generic "error" messages.

12. File type validation uses magic numbers (file signatures), not file extensions, to detect true file type.

13. A help text or label on the upload form clearly states: "Supported file types: PDF, PNG, JPG. Maximum file size: 25 MB per file."

14. Validation latency (client-side) does not exceed 2 seconds per file.

15. Validation results are recorded in logs for support and product insights.

## 14. QA scenarios

### Happy path

- Teacher uploads 3 valid PDFs
- Each file is immediately validated (checkmark appears)
- Teacher clicks "Upload"
- All files are uploaded successfully

### Edge cases

- Teacher uploads 1 valid PDF, 1 DOCX (unsupported), 1 PNG
- DOCX is marked invalid with error message
- PDF and PNG are marked valid
- Teacher clicks "Upload"; only valid files are submitted
- Teacher removes DOCX from list
- Teacher uploads again with remaining 2 valid files

- Teacher uploads a 100-page PDF (valid) and a 300-page PDF (warning)
- 100-page PDF is marked valid
- 300-page PDF shows warning but is still marked valid
- Teacher can proceed or remove the large PDF

- Teacher uploads a file named "document.pdf" that is actually a ZIP file
- Magic number validation detects it is not a valid PDF
- File is marked invalid with error: "File appears to be corrupted or invalid."

### Permission / security checks

- Unauthenticated user cannot upload files (redirected to login)
- Authenticated user can validate files in their workspace only
- Cross-workspace file upload is rejected

### Failure / recovery checks

- Teacher uploads a corrupted PDF
- Server-side validation detects corruption and rejects file
- Error message is displayed: "File appears to be corrupted. Please try again or choose a different file."
- Teacher can remove the file or retry with different PDF

- Teacher uploads files, session expires during validation
- Login prompt is shown; validation state is lost
- Teacher returns to upload form and validation begins again

- Network error occurs during server-side validation
- Appropriate error message is shown
- Teacher can retry validation or remove affected files

## 15. Open questions

- **Page count threshold**: Is 200 pages the right threshold for warning? Should high-page PDFs be blocked instead of warned? Assuming warn, allow with acknowledgement.
- **Batch size limit**: Is 100 MB total the right limit? Should it be enforced or just warned? Assuming 100 MB is hard limit.
- **File extension spoofing**: Should validation check file extension vs. magic number mismatch? Assuming magic number is authoritative (extension is ignored).
- **Additional file types**: Should we support DOCX, XLSX, or other formats? Assuming PDF/PNG/JPG only in V1; revisit based on user requests.
- **Re-validation on retry**: If upload fails and teacher retries, should files be re-validated? Assuming validation is cached per session.
- **Validation timeout**: How long should client-side validation be allowed to take before showing timeout error? Assuming 5 seconds per file, 30 seconds total.
- **Quarantine invalid files**: Should invalid files be quarantined for support review, or discarded immediately? Assuming discarded immediately (not stored).

## 16. Final implementation brief

**Objective**: Validate files early and clearly, providing specific feedback that helps teachers fix issues and move forward. Validation catches problems before they propagate through the processing pipeline, reducing support burden and improving reliability.

**Core deliverables**:

1. Client-side file type validation (PDF, PNG, JPG only)
2. Client-side file size validation (25 MB per file, 100 MB batch)
3. Client-side corruption detection (magic numbers, structure checks)
4. Client-side page count estimation (warn if >200 pages)
5. Server-side validation (authoritative, magic number checking)
6. Per-file validation status indicators (checkmark, X, spinner)
7. Specific, actionable error messages
8. File removal and retry capability
9. Validation progress feedback
10. Logging and monitoring

**Success criteria**: Teachers receive immediate feedback on file validity, invalid files are clearly marked, teachers can remove problematic files and retry, and all files that proceed to processing are guaranteed to be valid and processable.

---

**Stage**: Submission Intake (Stage 4)
**Timeline**: High priority baseline feature
**Dependencies**: Feature 02 (upload form), Stage 1 (file storage), Stage 5 (processing pipeline)
**Owned by**: Marking.ai Product team

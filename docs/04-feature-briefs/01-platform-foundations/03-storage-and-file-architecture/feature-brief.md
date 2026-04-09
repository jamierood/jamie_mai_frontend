# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Storage and File Architecture |
| Parent stage | Stage 1: Platform Foundations |
| Sub-stage | 03-storage-and-file-architecture |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The system for storing, retrieving, and managing files in Marking.ai V3. This covers:

- **Supabase Storage bucket setup and configuration** (separate buckets for different file types)
- **File upload handling** (single and bulk, with progress tracking)
- **File access control** (signed URLs, public/private, time-limited access)
- **File lifecycle management** (uploads, storage, retrieval, deletion, archival)
- **File cleanup and retention policies** (automatic deletion of old/temporary files)
- **Integration with submissions and assessments** (linking files to data model)
- **Export and download handling** (PDF reports, CSV exports)
- **Error recovery** (failed uploads, orphaned files, corruption)

### Why are we building it?

Marking.ai deals with PDFs, images, and generated exports. Without clear file management:

- Files accumulate indefinitely, driving storage costs
- Security is compromised (files accessible without permission)
- Failed uploads leave orphaned files
- File access is slow (no caching, no CDN)
- Compliance requirements (data deletion) cannot be met
- Teacher trust is damaged if files disappear unexpectedly

A clear file architecture ensures files are secure, reliable, and managed efficiently.

### Primary user

System / storage layer.

### Secondary users

Teachers (uploading submissions, downloading exports), students (viewing shared files), support (file recovery).

## 3. Problem to solve

### User problem

- Teachers upload PDFs but don't know if they're stored securely
- Teachers want to download marked submissions as PDFs; downloads are slow or fail
- Teachers delete an assessment; files remain orphaned, wasting storage
- Students try to view shared feedback but file links expire
- Support cannot recover accidentally deleted files

### User outcome

- Uploads are reliable, show progress, and provide clear feedback on success/failure
- Downloads are fast and work consistently
- When an assessment is deleted, associated files are cleaned up automatically
- Share links remain valid for the lifetime of the share
- Deleted files can be recovered within a grace period (7 days)

### Business / product outcome

- Storage costs are optimised through cleanup and efficient archival
- Security is improved (files are private by default, only shared when intended)
- Teacher confidence is high (files don't disappear without warning)
- Compliance can be met (data deletion is auditable and reliable)
- Product scales to handle large PDF uploads and many concurrent users

## 4. Product context

### Where this sits in the workflow

File handling touches many workflows:

- **Assessment upload**: Teachers upload PDFs/images as part of submission setup or intake
- **Submission upload**: Teachers or students upload PDFs/images to be marked
- **Export and sharing**: Teachers download marked submissions as PDF reports, share feedback with students
- **Processing**: Files are extracted (OCR, handwriting recognition) and stored as processing artifacts

### Dependencies

- Core data model (files are linked to submissions via foreign keys)
- Job orchestration (extraction, marking, report generation jobs read from storage)
- Permissions and access control (RLS policies determine who can access files)

### Related product areas

- **Assessment creation**: Upload marking guides or example files
- **Submission handling**: Upload student work
- **Marking workflows**: Extract text from PDFs, store extracted data
- **Sharing**: Generate and share reports with students
- **Analytics**: Store job artifacts and logs

## 5. Scope

### In scope

- Supabase Storage bucket configuration (separate buckets: submissions, exports, temp, archives)
- File upload API (single file, multipart, progress tracking)
- File retrieval and access control (signed URLs, permission checks)
- File deletion and soft-delete (grace period before permanent deletion)
- File size limits and validation (max 50MB per file, valid MIME types)
- Automatic cleanup of orphaned files (scheduled job)
- Automatic cleanup of temporary files (older than 7 days)
- Error handling and recovery (failed uploads, corrupted files, missing files)
- Export generation pipeline (PDF reports from marked submissions)
- File metadata tracking (size, type, upload date, virus scan status)
- Integration with file model in database (files table references storage paths)

### Out of scope

- Virus scanning (assume third-party integration if needed later)
- Advanced compression or format conversion (store as-is initially)
- CDN or global replication (assume single region; future optimization)
- Full-text search of file contents (out of scope for V1)
- Image resizing or thumbnail generation (future if needed)
- Incremental uploads or resumable uploads (assume complete reuploads)
- WebDAV or direct file system access (API-only)

### V1 product decisions

- Use Supabase Storage (PostgreSQL-backed, integrates with RLS)
- Upload files directly from browser (not through application backend)
- Signed URLs for time-limited file access (valid for 24 hours by default)
- Separate buckets per file type (submissions, exports, temp, archives)
- Maximum file size: 50 MB per file, 500 MB per submission
- Supported MIME types: PDF, PNG, JPG, GIF, WEBP, TIFF, TXT
- Cleanup grace period: 7 days before permanent deletion
- Temp files cleaned up after 7 days of inactivity
- File metadata (name, size, type, upload_date) stored in database
- Virus scanning deferred (can be added as middleware if needed)
- No file encryption at rest initially (assume AWS/Supabase encryption sufficient)

## 6. User stories

- As a teacher, I can upload a PDF submission and see upload progress; the file is securely stored
- As a teacher, I can download a marked submission as a PDF report within seconds
- As a student, I can view feedback on a submission via a share link that remains active for the lifetime of the share
- As the system, when a marking job extracts text from a PDF, extracted data is stored safely
- As the system, when an assessment is deleted, all associated submission files are cleaned up automatically
- As the system, when a temporary processing file is older than 7 days, it is automatically deleted
- As a teacher, I can re-upload a file if the first upload failed; the previous failed upload is cleaned up
- As a support person, I can access a file recovery log to restore accidentally deleted files within 7 days
- As the product, we can report total storage usage and forecast costs

## 7. Functional requirements

### Core behaviour

- **File upload**: Teacher selects file(s) from computer, browser shows progress bar, file is uploaded to Supabase Storage with submission_id as part of path, metadata is recorded in files table, success/error message is shown
- **File access**: Application generates signed URL valid for 24 hours; user receives URL and can download; URL expires after 24 hours (can be regenerated)
- **Submission file cleanup**: When submission is deleted, associated files in storage are deleted; grace period applies (file can be recovered within 7 days)
- **Share link file access**: When assessment is shared, signed URLs are generated for student to download feedback PDF; URLs remain valid during share lifetime
- **Export generation**: When teacher requests PDF export of marked submissions, backend generates PDF, stores in exports bucket, returns download link
- **Orphaned file cleanup**: Scheduled job daily checks for files in database that don't have corresponding storage entry; removes from database
- **Temp file cleanup**: Scheduled job daily checks for files in temp bucket older than 7 days; marks for deletion
- **Grace period recovery**: File marked for deletion remains in recovery bucket for 7 days; support can restore if requested

### Rules and constraints

- File names are sanitized (no path traversal, special characters removed)
- File size validated before upload (max 50 MB)
- MIME type validated (only allowed types accepted)
- File path includes workspace_id and submission_id for isolation
- Signed URL access requires valid RLS policy (user must have access to submission)
- Multiple uploads of same file overwrite previous version (versioning handled in database)
- Deleted files moved to recovery bucket, not permanently deleted immediately
- Temp files auto-deleted after 7 days; permanent files retained per retention policy
- File quota per workspace (future; not enforced in V1)
- Virus scanning (if enabled) blocks upload until scan completes

### Status / lifecycle behaviour

- **Upload**:
  - PENDING → UPLOADING → COMPLETED or FAILED
  - Failed uploads are retryable
  - Successful upload moves file to permanent bucket
- **Storage**:
  - ACTIVE (in use, referenced by submission/export) → ARCHIVED (submission deleted, grace period active) → DELETED (7-day grace period expired, permanent deletion)
- **Access**:
  - ACCESSIBLE (user has permission, RLS check passes) → INACCESSIBLE (user loses permission, share expired)
- **Export**:
  - GENERATING (report being created) → READY (available for download) → EXPIRED (older than 30 days, cleaned up)

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `files` | Metadata for stored files (name, size, type, path, upload_date) |
| `submissions.submission_files` (junction) | Link submissions to multiple files |
| `exports` | Generated reports (PDF exports of submissions) |
| `file_recovery_log` | Audit log of deleted files and recovery requests |
| Supabase Storage buckets | Physical file storage |

### Data inputs

- File upload from browser (multipart form data)
- File metadata from database query
- Export request with submission_id
- Scheduled cleanup job scanning database and storage

### Data outputs

- Stored file in Supabase Storage bucket
- Signed URL for download
- Generated PDF export
- File metadata in database
- Recovery log entry for deleted files
- Storage usage metrics

### Schema / backend implications

- `files` table with columns: id, submission_id, file_name, file_size, file_type, storage_path, mime_type, uploaded_by, upload_date, deleted_at, recovery_expires_at
- `exports` table with columns: id, submission_id, export_type (PDF, CSV), generated_by, generated_at, storage_path, expires_at
- File path structure: `/workspaces/{workspace_id}/submissions/{submission_id}/{file_id}-{original_name}`
- Indexes on: submission_id, uploaded_by, upload_date, deleted_at
- RLS policy: users can only access files for submissions they own or have been granted access to

### Permissions / access rules

- **Teacher**: Can upload files, download own files and exports
- **Student**: Can view files via share link (time-limited, read-only)
- **Admin**: Can access all files, trigger recovery, delete permanently
- **Marking.ai system**: Can read files for extraction/marking, write exports

Enforced at database level (RLS) before signed URL is generated.

### Privacy / security considerations

- Files are never publicly accessible; all access requires signed URL or permission check
- Signed URLs are time-limited (24 hours default)
- File paths include workspace_id to prevent cross-workspace access
- Failed uploads don't expose error details that could leak information
- Deleted files retained in recovery bucket (encrypted, separate from active storage)
- Virus scanning can be added as layer between upload and storage
- File metadata is audited (who uploaded, when, from where)

## 9. Edge cases and failure modes

- **Network interruption during upload**: Browser shows error, file is marked as FAILED, user can retry
- **File too large**: Validation rejects before upload starts; user sees message with size limit
- **Storage quota exceeded**: Upload rejected with message; admin is alerted
- **Orphaned file**: File in storage but not referenced in database. Cleanup job removes it within 24 hours
- **Missing file**: Database references file but it's not in storage. Query returns error; support is alerted
- **Corrupted PDF**: File uploads but extraction fails. Mark submission as PROCESSING_FAILED; teacher can retry
- **Share link accessed after expiry**: Return 403 Forbidden; direct user to request new share
- **Export generation fails**: Return error to user; export marked as FAILED in database; user can retry
- **Concurrent uploads to same submission**: Both files are stored; database tracks both references
- **Storage bucket deleted accidentally**: Backups restore; recovery procedure documented
- **Signed URL leaked in logs**: URLs are sensitive; never log full URLs, only file IDs

## 10. Screen impact

### New screens required

None directly. File upload/download is part of submission and export workflows.

### Existing screens impacted

- **Submission upload screen**: Add progress bar, error message, retry button
- **Marked submission view**: Add download report button
- **Sharing screen**: Show download links for student to access shared feedback

### New UI states introduced

- Upload progress (0-100%)
- Upload error with retry option
- Download in progress
- File access denied (permission or share expired)

### Screen briefs to create or update

Screen briefs for upload/download flows in submission handling and sharing features will reference this file architecture.

## 11. Component implementation notes

File upload/download is handled at multiple layers:

### Components

- `FileUpload` component: Handles single/multi-file upload, shows progress, error handling
- `FileDownload` component: Generates signed URL, initiates download
- `ExportGenerator` component: Requests export, shows generation progress, download link

### Utilities

- `lib/storage/upload.ts`: Upload file to Supabase Storage, return file path
- `lib/storage/download.ts`: Generate signed URL, handle permission check
- `lib/storage/export.ts`: Generate PDF export, store in storage
- `lib/storage/cleanup.ts`: Cleanup job logic (orphaned files, temp files, grace period)

### Hooks

- `useFileUpload`: Manage upload state, progress, error
- `useSignedUrl`: Generate and refresh signed URLs
- `useStorageQuota`: Check workspace storage quota

### Likely reusable patterns

- **Upload wrapper**: Abstract upload to Supabase Storage, handle errors and retries
- **Signed URL helper**: Generate signed URLs with permission check
- **File cleanup job**: Reusable cleanup logic for other file types (archives, temp)
- **Export pipeline**: Reusable PDF generation and storage pattern

## 12. Observability and supportability

### Logging / monitoring needs

- File upload success/failure with file ID, size, duration
- File download access with user, file, timestamp
- Export generation success/failure with details
- Cleanup job execution (files removed, recovery log entries)
- Storage quota warnings when approaching limits
- File corruption or missing file detection

### Support / admin considerations

- File recovery interface: search by submission, view deleted files, trigger recovery
- Storage usage dashboard: total usage, usage by workspace, forecast
- File audit log: who uploaded, downloaded, deleted, when
- Orphaned file detection: files in storage not in database, or vice versa
- Export status page: in-progress exports, failed exports, retry options

### Audit trail requirements

- `file_recovery_log` table tracks deleted files and recovery requests
- `files.audit` trigger logs all file operations (upload, delete, access denied)
- Signed URL generation logged (who requested, for which file)
- Export generation logged (who requested, when, status)

## 13. Acceptance criteria

1. Teachers can upload single or multiple files (PDF, image) to a submission; upload shows progress and completes within 30 seconds for a 10 MB file.

2. Upload validates file size (max 50 MB) and type before upload starts; rejects invalid files with clear error message.

3. Files are stored securely in Supabase Storage with paths including workspace_id and submission_id; files are not publicly accessible.

4. Teachers can download a marked submission as a PDF report; download is available within 5 seconds of request and works reliably.

5. Signed URLs are time-limited (24 hours); expired URLs return 403 Forbidden and user is directed to regenerate.

6. When a submission is deleted, associated files are moved to recovery bucket with grace period of 7 days; after 7 days, files are permanently deleted.

7. Orphaned files (in storage but not in database) are detected and cleaned up daily; recovery is logged.

8. Share links for student feedback remain accessible for the lifetime of the share; signed URLs are regenerated as needed.

9. Export generation (PDF report of marked submission) completes within 2 minutes and is stored reliably for download.

10. File metadata (name, size, type, upload date) is stored in database and audited; all file operations are logged.

## 14. QA scenarios

### Happy path

- Teacher uploads 3 PDFs (5MB each) to submission
- Progress bar shows upload status
- All files upload successfully within 30 seconds
- Files are listed in submission detail with download links
- Teacher clicks download; PDF is generated (or retrieved if cached)
- Download completes within 5 seconds
- Student receives share link; student clicks download; PDF is accessible
- Teacher deletes submission; files are moved to recovery

### Edge cases

- Upload fails mid-way (network interruption); user retries; second upload succeeds
- File size is 51MB (over limit); upload rejected before starting
- File type is .exe; upload rejected as invalid MIME type
- Share link shared on social media; URL expires after 24 hours; new access requires new share
- Export generation takes 90 seconds; user sees spinner; download becomes available
- Cleanup job runs; discovers file in storage but not in database; removes file and logs it
- Support recovers deleted file within 7-day grace period; file is restored to active bucket

### Permission / security checks

- Student cannot download files for submission they don't own
- Student can only download feedback via active share link
- Admin can access file audit log showing all uploads and downloads
- Signed URL is never exposed in logs or error messages
- Share link access attempt from different IP logs but still grants access (no IP locking)

### Failure / recovery checks

- Network interruption during upload; error message shown; retry button available
- Storage quota exceeded; error message shown; admin is alerted
- Export generation fails (PDF library error); error message shown; retry available
- File corruption detected during extraction; submission marked as PROCESSING_FAILED

## 15. Open questions

- **File versioning**: If teacher re-uploads a file for the same submission, should we keep the old version? Assuming overwrite with version tracking in database (optional).
- **Bulk export**: Can teacher export all submissions at once (ZIP file)? Assuming single submission export initially; bulk added later.
- **File preview**: Should we generate previews (thumbnails) for image files? Assuming not in V1; added if useful for UX.
- **Offline access**: Can students download feedback and view offline? Assuming no special offline support; standard download works.
- **File encryption at rest**: Should files be encrypted beyond Supabase/AWS encryption? Assuming Supabase encryption sufficient; end-to-end encryption deferred.
- **Workspace file quota**: Should each workspace have a storage limit? Assuming no hard limit in V1; soft warnings added later.
- **Archive storage**: Should old exports be moved to cheaper cold storage after 30 days? Assuming all storage in Supabase for simplicity; tiered storage added later.
- **Import from V2**: How are V2 files migrated to V3? Out of scope; migration tool separate.
- **API for downloads**: Should downloads be available via API (not just web UI)? Assuming API available; use signed URLs.
- **Resumable uploads**: Should large uploads support resumption if interrupted? Assuming standard upload; resumable added if needed.

## 16. Final implementation brief

**Objective**: Implement a secure, reliable, scalable file storage system that supports submission uploads, report exports, and secure sharing with students, while managing file lifecycle and costs effectively.

**Core deliverables**:

1. Supabase Storage bucket configuration (submissions, exports, temp, archives)
2. File upload API with progress tracking and validation
3. Signed URL generation for time-limited file access
4. File metadata tracking in database (files table)
5. File deletion with 7-day grace period (recovery bucket)
6. Automatic cleanup of orphaned and temporary files (scheduled job)
7. Export generation pipeline (PDF reports from marked submissions)
8. File upload/download UI components with error handling
9. Support tools for file recovery and audit log viewing
10. Documentation of file architecture, lifecycle, and recovery procedures

**Success criteria**: Uploads are reliable and fast, downloads work consistently, file access is secure (private by default, shared only when intended), cleanup is automatic and auditable, and storage costs are optimised.

---

**Stage**: Platform Foundations (Stage 1)
**Timeline**: Baseline for all V3 work
**Dependencies**: Environment architecture (storage must be available), Core data model (files table)
**Owned by**: Marking.ai Product team with infrastructure support

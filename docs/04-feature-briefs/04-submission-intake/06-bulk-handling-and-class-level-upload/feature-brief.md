# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Bulk Handling and Class-Level Upload |
| Parent stage | Stage 4: Submission Intake |
| Sub-stage | 06-bulk-handling-and-class-level-upload |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The capability for teachers to upload multiple student submissions at once, either as individual files (one per student) or as a combined PDF that must be split into separate student submissions. The system supports two distinct upload modes:

- **Bulk Individual Files**: Teacher uploads multiple PDF/image files (e.g., 30 student papers). Each file becomes one submission.
- **Bulk Combined PDF**: Teacher uploads a single multi-page PDF (e.g., scanned stack of papers). The system must intelligently split pages into individual student submissions.

For the combined PDF scenario, page-splitting is a complex, error-prone workflow. The design system mandates that page-split extraction is a mandatory review moment: teachers must visually inspect and approve page boundaries before submissions are finalised. The system provides page thumbnail previews, drag-to-adjust split boundaries, merge/split controls, and warnings for suspicious page ranges.

### Why are we building it?

Teachers mark entire classes, not one student at a time. Uploading submissions individually would be prohibitively slow and error-prone. Bulk upload is essential for practical classroom use. However, page splitting is inherently risky: if boundaries are wrong, students receive feedback for the wrong questions. A mandatory review moment protects against this failure mode and maintains teacher trust.

### Primary user

Teachers uploading submissions for an entire class or large cohort.

### Secondary users

Teachers uploading pre-scanned or digitally-combined documents. Teachers who need to re-split or correct page boundaries after initial split.

## 3. Problem to solve

### User problem

- Teachers must upload each student submission individually, which is slow for a class of 30 students
- Teachers have scanned stacks of papers as a single PDF and have no way to split them into individual student submissions
- When system splits pages, boundaries may be incorrect without teacher visibility
- If page splitting is wrong, students receive feedback for the wrong content
- There is no way to adjust page boundaries after the initial split without starting over

### User outcome

- Teachers can upload multiple individual files in one operation
- Teachers can upload a single combined PDF and the system intelligently splits it into per-student submissions
- Before submissions are finalised, the teacher reviews and approves all page boundaries
- The teacher can adjust page boundaries by dragging, merging pages, or splitting pages
- Warnings highlight suspicious page ranges (e.g., blank pages, very short submissions)
- Once approved, page splits are locked and submissions are ready for marking

### Business / product outcome

- Bulk upload reduces friction and time for classroom-scale marking workflows
- Combined PDF splitting is a distinctive feature that appeals to teachers using paper-based workflows
- Mandatory review of page splits maintains teacher trust and reduces marking errors
- Faster submission intake means faster time to marking and markings completion

## 4. Product context

### Where this sits in the workflow

This feature is part of Stage 4: Submission Intake. It is critical for practical classroom use. Teachers cannot mark a class efficiently without bulk upload capability. Page splitting is a significant feature that differentiates Marking.ai and enables teachers to reuse existing scanned paper workflows.

### Dependencies

- Stage 1: Platform Foundations (file storage, job orchestration for page splitting)
- 01-submission-entry-points (entry point for bulk upload)
- 02-upload-form-ux (form presents bulk upload options)
- 03-file-validation (validates files before splitting)
- 04-assessment-to-submission-linking (each split submission is linked to assessment)
- 05-student-identity-capture (student identity can be inferred from page boundaries or manual entry)
- 07-upload-state-feedback (progress tracking for bulk uploads and page splitting)

### Related product areas

- Assessment detail page (displays count of linked submissions)
- Marks list (shows all submissions in one view)
- Stage 5: Marking Execution (marks multiple submissions in sequence)
- Stage 8: Student Records (student identities are reconciled with class records)

## 5. Scope

### In scope

- **Bulk Individual Files**: Support uploading 2+ files in a single operation. Each file becomes a separate submission.
- **Bulk Combined PDF**: Support uploading a single PDF and automatically splitting into per-page or per-submission segments.
- **Page Detection**: System automatically detects likely page boundaries (e.g., page break markers, blank pages between content).
- **Manual Adjustment**: Teacher can drag page boundaries, merge adjacent pages, or split a page range.
- **Page Thumbnails**: System displays visual thumbnails of each page and grouped pages for review.
- **Boundary Preview**: Dragging boundaries updates preview in real-time so teacher sees how pages will be grouped.
- **Warnings and Validation**: System highlights suspicious splits (very short submissions, many blank pages, unexpected page ranges).
- **Merge/Split Controls**: UI buttons allow teacher to merge selected pages or split a grouped range into separate submissions.
- **Submission Confirmation**: Teacher reviews final grouped pages and confirms; submissions are created with finalized boundaries.
- **Batch Status Tracking**: Progress is shown per-file for individual uploads and per-group for combined PDF splits.
- **Reprocessing**: If a teacher rejects the initial split, they can request re-splitting (potentially with different parameters).

### Out of scope

- Automatic page boundary detection using AI/ML (use basic heuristics or manual adjustment required)
- OCR or handwriting extraction during split (OCR happens later if needed)
- Student name inference from page boundaries (student identity is separate, manual or extracted)
- Splitting of individual pages into question-level segments (page-level is the atomic unit)
- Multi-PDF merging into a single combined submission (one file = one submission; if teacher wants combined submission, they merge manually)
- Automatic reordering of pages (teacher can manually reorder if needed, but system does not auto-reorder)

### V1 product decisions

- Both bulk individual files and bulk combined PDF are supported in V1
- Page splitting is automatic (heuristic-based) on initial upload, but always requires teacher review
- Teacher must visually approve all page boundaries before submissions are created
- Page split review is a mandatory modal/screen; teacher cannot skip it
- Page thumbnails show all pages grouped by predicted submission
- Drag-to-adjust boundaries are supported (drag slider between pages to adjust boundary)
- Merge and split buttons are available for teacher-driven adjustments
- Blank page detection is enabled (warns if a page range contains many blank pages)
- Warnings are shown in-line on the review screen
- Once teacher confirms splits, submissions are created and the page-split review is complete (changes require re-upload)
- Individual file uploads (non-combined) skip the page-split review screen (no splitting needed)

## 6. User stories

- As a teacher, I can upload 30 student PDFs in one operation instead of uploading each individually
- As a teacher, I can upload a scanned stack of papers (one multi-page PDF) and the system intelligently splits it into per-student submissions
- As a teacher, I must review and approve page boundaries before submissions are created, ensuring accuracy
- As a teacher, I can drag page boundaries left and right to adjust where one submission ends and the next begins
- As a teacher, I can merge two adjacent page groups if they were incorrectly split
- As a teacher, I can split a page group into multiple submissions if the system grouped too many pages together
- As a teacher, I see warnings if a page group is suspiciously short (e.g., single blank page) or long
- As a teacher, I can see page thumbnails while adjusting boundaries, so I know what content is in each submission
- As a teacher, the system shows me the overall progress of the upload and split operation
- As a teacher, I can cancel the upload if I notice a major error and start over

## 7. Functional requirements

### Core behaviour

- **Bulk File Upload**: Upload form accepts multiple files at once. Teacher can select 2 to N files (configurable maximum, suggest 100 for initial release). Each file is queued and processed independently. Each file becomes a separate submission.
- **Combined PDF Upload**: Upload form accepts a single PDF with multiple pages. System processes the PDF and attempts to split it into logical page groups (predicted submissions). Splitting is based on heuristics (e.g., blank pages, content changes).
- **Page Split Review Screen**: After file processing, system displays a full-screen review interface showing all predicted page groups. Teacher can see thumbnails and adjust boundaries.
- **Real-Time Drag Adjustment**: Teacher can click and drag a page boundary (vertical slider between page groups) to adjust where one submission ends and the next begins. Preview updates in real-time.
- **Merge Pages**: Teacher can select two adjacent page groups and click "Merge" to combine them into a single submission.
- **Split Pages**: Teacher can select a page group and click "Split" to divide it. System shows split options (split at specific page, split into N equal groups, etc.).
- **Warnings and Validation**: System flags suspicious splits: blank pages, very short submissions (e.g., single page with few words), very long submissions. Warnings appear in-line and can be dismissed.
- **Batch Confirmation**: Once satisfied with page boundaries, teacher clicks "Confirm and Create Submissions". System creates individual submission records for each page group.
- **Progress Indication**: For large uploads (30+ files or many-page combined PDF), system shows progress: "Processing 5 of 30 files", "Splitting pages 50 of 200", etc.
- **Individual Files Skip Review**: If uploading individual files (not a combined PDF), each file immediately becomes a submission. No page-split review is needed.

### Rules and constraints

- At least 1 file must be selected for upload; maximum is N files (suggest 100 for V1)
- For combined PDF, maximum is 1 file; multiple PDFs must be uploaded as "bulk individual files"
- All files in a bulk upload must be valid (PDF, image, etc.); invalid files are rejected before processing begins
- Page split review is mandatory; teacher cannot skip or bypass review
- Each page group must be assigned a unique submission (no empty submissions)
- Blank pages can be grouped with content pages but must be flagged
- Teacher cannot save partial/incomplete page splits (confirm all at once or cancel)
- Once page splits are confirmed, they are immutable unless teacher re-uploads the same file
- Workspace context is preserved during bulk upload; all submissions link to same assessment and workspace
- File size limits apply: total upload size must not exceed limit (suggest 500MB for V1)

### Status / lifecycle behaviour

- **Files Selected**: Teacher selects files from file picker; upload form shows file list
- **Uploading**: Files are transmitted to server; progress bar shows per-file and aggregate progress
- **Processing**: Server processes files (e.g., converting images to PDF, extracting pages)
- **Page Splitting** (combined PDF only): Server splits pages into predicted groups; heuristic-based
- **Review**: System displays page-split review screen (combined PDF only); teacher adjusts boundaries
- **Confirmed**: Teacher clicks "Confirm"; submissions are created
- **Complete**: All submissions are created and linked to assessment; ready for student identity capture and marking

## 8. Data and system implications

### Core entities involved

- Submission (multiple created from single bulk upload)
- Assessment (all submissions linked to same assessment)
- Page Group / Submission Boundary (internal: maps page ranges to submissions during review)
- File (original uploaded file, stored temporarily during processing)
- User / Teacher (initiates bulk upload)
- Workspace (context for all created submissions)

### Data inputs

- Multiple files (PDF, images, etc.) or single combined PDF
- Teacher's page-split adjustments (boundary positions, merges, splits)
- File metadata (size, page count, resolution)
- Assessment ID (pre-selected from entry point context)

### Data outputs

- Multiple submission records (one per file or one per page group)
- Page group mapping (internal: which pages belong to which submission)
- Audit log entry recording bulk upload event (number of files, number of pages, page-split review details)
- Processing errors or warnings (recorded for support/troubleshooting)

### Schema / backend implications

- **Submission table**: No new columns required; existing fields sufficient
- **Bulk Upload Job** (new table): Track bulk upload operations with status, file count, page count, created submission IDs
- **Page Split Mapping** (internal): Store mapping of page indices to submission IDs during review; discarded after confirmation
- **Audit table**: Log bulk upload events with details (number of submissions created, page splitting heuristic used, warnings)
- **Index**: Assessment ID should be indexed for efficient queries (fetch all submissions created via bulk upload)
- **Storage**: Temporary files during processing should be cleaned up after submissions are created

### Permissions / access rules

- Only authenticated teachers can initiate bulk uploads
- Teacher can only upload to assessments they own or have explicit edit access to
- Permission check happens before file processing begins
- Bulk upload respects workspace isolation

### Privacy / security considerations

- Uploaded files should not be stored permanently if not needed
- Temporary files during processing should be deleted after submissions are created
- File content is not scanned for sensitive information in V1 (assume teacher responsibility)
- Page thumbnails may contain student work and should not be logged or exposed unnecessarily

## 9. Edge cases and failure modes

- **Large combined PDF (500+ pages)**: Page-split review screen may become slow. System should paginate or virtualize thumbnail display.
- **PDF with image-only pages**: Heuristic page splitting may fail. System attempts splitting but results may be poor; teacher must manually adjust.
- **Completely blank pages**: System flags blank page groups and warns teacher. Teacher can delete blank groups or merge with adjacent content.
- **Mixed orientation pages** (portrait + landscape): Thumbnails may appear misaligned. System should handle gracefully or warn about unusual orientation.
- **Corrupted or invalid PDF**: Processing fails; teacher is shown error message and can re-upload a corrected file.
- **Network interruption during upload**: For very large uploads, network may disconnect mid-transfer. System should support resume or partial upload.
- **Teacher closes page-split review without confirming**: Changes are discarded; teacher can re-open review if they return to the form (or confirm again).
- **Page split heuristic is wrong for many pages**: Teacher may need to manually adjust many boundaries. Merging and splitting tools should be efficient and quick.
- **Very small files or single-page submissions**: System may have unusual behavior for edge cases. Ensure at least one submission is created per file/group.

## 10. Screen impact

### New screens required

- **Page Split Review Screen**: Full-screen modal or dedicated page showing page thumbnails, boundary adjustment controls, merge/split buttons, and warnings.

### Existing screens impacted

- Upload form (add option to select multiple files for bulk upload, or single PDF for split)
- Upload progress view (show per-file and aggregate progress for bulk uploads)
- Assessment detail page (may show "XX submissions uploaded in bulk on [date]" note)
- Submissions list (may indicate which submissions are part of a bulk upload batch)

### New UI states introduced

- Upload form with bulk file selector (multiple files or single PDF)
- Page-split review screen with thumbnails, sliders, and merge/split controls
- Bulk upload progress bar (per-file and aggregate)
- Drag-to-adjust boundary state (visual indicator of draggable boundary, preview update)
- Warning badges on suspicious page groups
- "Confirm and Create" button with confirmation message
- Empty state showing "No pages to review" if upload fails

### Screen briefs to create or update

- **05-submission-intake-screens/02-upload-form** (add bulk file selector, individual vs. combined PDF toggle)
- **05-submission-intake-screens/03-page-split-review** (new screen: thumbnail grid, boundaries, merge/split controls)
- **05-submission-intake-screens/04-bulk-upload-progress** (new screen or modal: progress indication)

## 11. Component implementation notes

### Likely reusable patterns

- File input component (Untitled UI file picker, support multiple selection)
- Progress bar component (per-file and aggregate progress)
- Modal component (page-split review modal)
- Thumbnail grid component (display multiple pages in a grid)
- Slider / range input (drag to adjust page boundary)
- Button component (merge, split, confirm buttons)
- Badge component (warnings for suspicious groups)
- Tooltip component (help text for split heuristics)
- Empty state component (no pages, upload failed)
- Loading state component (processing pages)

### Implementation considerations

- Use a virtualized grid for page thumbnails (if >100 pages) to keep performance acceptable
- Implement drag-and-drop for page boundary adjustment (use HTML5 drag API or library)
- Provide visual feedback when dragging (e.g., highlight affected pages, show preview)
- Implement undo/redo for page adjustments (optional but helpful)
- Use debounced thumbnail generation (don't regenerate all thumbnails while dragging)
- Cache page thumbnails to avoid re-generating during review
- For combined PDFs, pre-compute page splitting on server before displaying review (blocking operation)
- Provide keyboard shortcuts for merge/split (e.g., M to merge, S to split)
- Ensure page-split review is responsive on tablet devices (teachers may use iPads)
- Track which warnings user has dismissed (don't re-show same warning)

## 12. Observability and supportability

### Logging / monitoring needs

- Log bulk upload events with number of files, total pages, number of submissions created
- Log page-split review interactions: number of user adjustments, merge/split operations, warnings dismissed
- Track page-split accuracy: if teacher re-uploads same file, compare original split to new split (indicates if heuristic is improving)
- Monitor upload success rate and common failure modes
- Alert if page splitting service is unavailable or returning poor results
- Track large upload performance (uploads >100 pages should be monitored for latency)

### Support / admin considerations

- Support can view bulk upload details to diagnose issues with individual submissions
- Support can manually correct page splits if teacher dispute arises
- Support should monitor page-split accuracy metrics to identify improvements needed
- Support can help teachers troubleshoot "split in wrong place" issues

### Audit trail requirements

- Log bulk upload event with timestamp, user ID, assessment ID, file count, page count
- Log page-split review completion with final submission count and any warnings
- Log per-submission creation with timestamp and indication it was part of bulk upload
- Audit trail should show original heuristic split vs. final teacher-approved split (if different)

## 13. Acceptance criteria

1. Upload form supports selecting multiple files at once and uploading them in a single operation. Each file becomes a separate submission.

2. Upload form supports selecting a single multi-page PDF and uploading it. The system automatically splits the PDF into page groups based on heuristic analysis.

3. After combined PDF processing, the system displays a page-split review screen showing thumbnails of all pages grouped by predicted submission.

4. Teacher can drag page boundaries left and right to adjust where submissions are split. Real-time preview shows the adjusted grouping.

5. Teacher can merge two adjacent page groups using a "Merge" button. Merged pages form a single submission.

6. Teacher can split a page group into multiple submissions using a "Split" button. Teacher chooses split points.

7. System flags suspicious page groups (e.g., very short, mostly blank) with in-line warnings. Warnings can be dismissed.

8. Once satisfied with page boundaries, teacher clicks "Confirm and Create Submissions". All submissions are created and ready for marking.

9. For bulk individual file uploads (non-combined), each file is immediately converted to a submission without requiring page-split review.

10. Bulk upload progress is shown to the teacher during processing, with per-file and aggregate indicators.

## 14. QA scenarios

### Happy path - bulk individual files

- Teacher selects 5 student PDFs from file picker
- All files are uploaded to server
- System validates and processes all files
- 5 submissions are created (one per file)
- Teacher is shown success message; submissions appear in assessment detail

### Happy path - combined PDF

- Teacher uploads a single 30-page PDF (scanned stack of papers)
- System splits PDF into pages and predicts 30 submissions (one page per student)
- Page-split review screen opens showing all 30 pages arranged in groups
- Teacher reviews page groupings and sees they look correct
- Teacher clicks "Confirm and Create Submissions"
- 30 submissions are created; teacher is shown success message

### Page split adjustment scenario

- Teacher uploads combined PDF with 50 pages
- System predicts 25 submissions (2 pages per submission on average)
- Teacher reviews splits and notices page 17 should start a new submission (system grouped it with previous group)
- Teacher drags the boundary between pages 16 and 17 to create a new split
- Preview updates showing pages 1-16 as group 1, pages 17+ as group 2 (or however adjusted)
- Teacher continues reviewing and confirms splits
- System creates 26 submissions instead of 25

### Merge scenario

- Teacher uploads combined PDF; system predicts 30 submissions
- Teacher reviews and notices submissions 10 and 11 (pages 10-11) should be merged (they are parts of same student answer)
- Teacher selects pages 10-11 and clicks "Merge"
- Pages are now grouped together; preview updates
- Teacher confirms splits; 29 submissions are created (one fewer due to merge)

### Warning scenario

- Teacher uploads combined PDF; system flags pages 22-23 as "Mostly blank (95% white space)"
- Warning badge appears on page group 22-23
- Teacher reviews page group and sees it's mostly blank (scanner artifact)
- Teacher can delete this group or merge it with previous group
- Teacher decides to delete and create only 29 submissions

### Failure scenario

- Teacher attempts to upload 50 files at once, but server rejects because limit is 40
- System shows error message: "Maximum 40 files per upload. You selected 50. Please reduce and try again."
- Teacher re-selects 40 files and uploads successfully

### Permission / security checks

- Teacher without edit access to assessment cannot upload submissions
- Unauthenticated user cannot see upload form (redirected to login)
- Teacher attempting to upload to assessment in different workspace is rejected

### Failure / recovery checks

- Network disconnects during upload of 20 files; only 15 files uploaded
  - Expected: System shows error; teacher can resume upload or start over
- Page splitting service is unavailable during combined PDF processing
  - Expected: System shows error; teacher can retry or upload individual files instead
- Teacher closes page-split review without confirming
  - Expected: Changes are discarded; teacher can re-open form to re-review (or form resets)

## 15. Open questions

- **Maximum file count**: Should V1 support 100 files, or is a lower limit (e.g., 30) more appropriate for initial release?
- **Maximum page count**: Should combined PDF support 500 pages, or is 200 a safer initial limit?
- **Page split heuristics**: What heuristics should be used to predict page splits? (blank pages, content boundaries, page size changes, OCR-based detection?) Assuming simple heuristics (blank pages, page size) for V1.
- **Re-splitting**: If teacher rejects initial split, can they request re-splitting with different heuristics? Assuming no for V1; teacher must manually adjust or re-upload.
- **Student name inference**: Should page splits infer student names from class roster (e.g., first file = first student in list)? Assuming no for V1; student identity is separate and manual.
- **OCR during split**: Should OCR run on pages during splitting to help detect boundaries? Assuming no for V1; OCR is expensive and may be error-prone.
- **Page reordering**: Should teacher be able to reorder pages during review (e.g., if pages are scanned in wrong order)? Assuming no for V1; teacher must re-upload in correct order.

## 16. Final implementation brief

**Objective**: Enable efficient, classroom-scale submission intake by supporting bulk file uploads and intelligent combined-PDF splitting with mandatory teacher review of page boundaries.

**Core deliverables**:

1. Bulk file upload supporting 2-N individual files (or 1 combined PDF)
2. Automatic page-split prediction for combined PDFs (heuristic-based)
3. Full-screen page-split review interface with page thumbnails
4. Drag-to-adjust page boundaries with real-time preview
5. Merge and split controls for teacher-driven adjustments
6. In-line warnings for suspicious page groups
7. Batch confirmation and submission creation
8. Progress indication for large uploads
9. Bypass page-split review for individual file uploads

**Success criteria**: Teachers can upload entire classes in one operation, page splits are automatically detected but always reviewed by the teacher before finalisation, and the review interface makes boundary adjustment straightforward and safe.

---

**Stage**: Submission Intake (Stage 4)
**Timeline**: High priority baseline feature
**Dependencies**: Stage 1 (file storage, job orchestration), features 01-05 (entry point, form, validation, linking, identity)
**Owned by**: Marking.ai Product team

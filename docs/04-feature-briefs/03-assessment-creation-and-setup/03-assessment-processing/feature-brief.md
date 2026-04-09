# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Assessment Processing |
| Parent stage | Stage 3: Assessment Creation and Setup |
| Sub-stage | 03-assessment-processing |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The backend AI-powered processing pipeline that transforms raw assessment documents (PDFs, images) into structured, machine-readable assessment data. Includes PDF parsing, content extraction, question detection, structure analysis, marking guide extraction, and data structuring.

This is an asynchronous background job that produces structured assessment data for question extraction and marking guide capture.

### Why are we building it?

Teachers upload assessment documents in various formats. The system cannot mark submissions unless it understands the assessment structure. AI-powered document processing extracts this structure automatically, saving teacher time and reducing errors.

### Primary user

The product system (backend job orchestration); secondarily, teachers observing processing progress.

### Secondary users

School administrators monitoring processing jobs, support team investigating failures.

## 3. Problem to solve

### User problem

- Teachers must manually transcribe assessment structure
- Manual entry is time-consuming and error-prone
- System cannot understand assessment structure without manual annotation

### User outcome

- Teachers upload documents once and system automatically extracts structure
- Extracted structure is accurate and usable without significant correction
- Teachers see clear feedback about what was extracted
- Processing is fast (minutes) and failures are recoverable

### Business / product outcome

- Reduced teacher friction and setup time
- Higher quality assessment data improves AI marking
- Scalable solution for any document format
- Foundation for richer product experiences

## 4. Product context

### Where this sits in the workflow

Assessment processing is the third step after metadata. It bridges raw documents and structured assessment data. Output feeds into question extraction (feature 04) and marking guide capture (feature 05).

### Dependencies

- Stage 1: Platform Foundations (job orchestration, storage)
- Feature 02: Assessment Metadata (metadata provides context)
- Feature 04: Question Extraction (receives processing output)
- Feature 05: Marking Guide Capture (receives processing output)

### Related product areas

- Document upload workflow
- Assessment validation (feature 07)
- Error handling and retry logic (Stage 1)

## 5. Scope

### In scope

- PDF parsing and text extraction
- Document structure analysis
- Question detection
- Handling multiple-page documents
- Handling images embedded in PDFs
- Marking guide extraction
- Error detection and reporting
- Retry logic for transient failures
- Quality metrics (confidence scores)
- Logging and audit trail
- Async job orchestration
- Progress indication to user

### Out of scope

- Manual question entry (separate feature)
- OCR for scanned handwritten documents in V1
- Handling Word documents beyond PDF/image
- Advanced document understanding
- Automatic rubric generation
- Document versioning

### V1 product decisions

- Support PDF and PNG/JPEG image formats
- Use PDF parsing library for text extraction
- Asynchronous processing (job queued)
- Processing timeout: 60 seconds per document
- Max document size: 50MB
- Max documents per assessment: 5
- Confidence thresholds: flag extractions <0.7 for review
- Retry failed jobs up to 3 times with exponential backoff
- No OCR for handwritten content in V1

## 6. User stories

- As a teacher, I can upload assessment documents and system automatically extracts structure
- As a teacher, I see progress indication while documents are processed
- As a teacher, I am notified when processing is complete
- As a teacher, if processing fails, I see clear error and can retry
- As the AI pipeline, I receive structured assessment data
- As support team, I can view processing logs and retry failed jobs
- As the system, I automatically retry failed jobs

## 7. Functional requirements

### Core behaviour

- **Document Upload**: Teacher uploads PDF or image. Upload is synchronous (completes within 5 seconds).
- **Job Queuing**: After upload, background job is queued.
- **Processing**: Background job runs asynchronously. Extracts text, structure, questions, and marking guidance.
- **Progress Indication**: User sees real-time updates about processing progress.
- **Completion Notification**: User is notified when processing finishes.
- **Structure Output**: Extracted structure stored in database as questions, marks, marking criteria.
- **Confidence Scores**: Each extracted element includes confidence score (0–1).
- **Error Handling**: Job is retried up to 3 times. If all retries fail, user is notified.
- **Logging**: All processing events logged for audit and support.

### Rules and constraints

- Each assessment can have up to 5 documents
- Documents must be PDF or image format (PNG, JPEG)
- Document size must be under 50MB per file
- Processing must complete within 60 seconds per document
- Extracted text must preserve original formatting
- Questions extracted with original numbering and marks
- Marking criteria extracted and structured per question
- Low-confidence extractions (confidence <0.7) are flagged
- Processing is idempotent
- Processing does not modify or delete uploaded documents

### Status / lifecycle behaviour

- **Queued**: Document uploaded, job queued
- **Processing**: Job running, extracting content
- **Completed**: Job finished, structure extracted and stored
- **Failed**: Job failed permanently, user notified
- **Partial Success**: Some documents processed, others failed

## 8. Data and system implications

### Core entities involved

- Assessment (parent record)
- Assessment_documents (uploaded files)
- Assessment_questions (extracted questions)
- Question_marks (mark allocations)
- Marking_criteria (rubric entries)
- Processing_job (async job record)
- Processing_log (detailed logs)

### Data inputs

- Uploaded document file (PDF or image)
- Assessment metadata
- Document metadata

### Data outputs

- Extracted questions
- Extracted marks
- Extracted marking criteria
- Confidence scores
- Processing status and error messages
- Structured assessment_data

### Schema / backend implications

- Assessment_documents table
- Assessment_questions table
- Marking_criteria table
- Processing_job table
- Processing_log table

### Permissions / access rules

- Only assessment creator can upload documents
- Processing jobs scoped to creator's workspace
- Results visible only to assessment creator
- Logs visible to admin and support

### Privacy / security considerations

- Uploaded documents stored in secure storage
- Processing may extract content from documents
- Extracted content treated as confidential
- Documents not shared with third parties
- Logs should not expose content publicly

## 9. Edge cases and failure modes

- **Corrupted PDF**: Parsing fails, user notified to upload different file
- **Image-only document**: No text, OCR not available in V1, user must provide typed document
- **Encrypted PDF**: Parsing fails, user notified
- **Very large document**: Timeout and fail gracefully
- **Multiple formats mixed**: Both processed, results merged
- **Low-confidence extraction**: Flagged for teacher review
- **Partial document extraction**: Some questions extracted, others fail
- **Job timeout**: Processing > 60 seconds, job terminated
- **Retry exhaustion**: All 3 retries fail, user notified
- **Concurrent uploads**: Jobs queued and processed

## 10. Screen impact

### New screens required

- Document upload interface
- Processing progress indicator
- Extracted structure review page

### Existing screens impacted

- Assessment detail page (add document upload section)
- Assessment list (may show document count)

### New UI states introduced

- Upload in progress
- Processing in progress
- Processing completed (success)
- Processing failed
- Partial success
- Low-confidence extraction

### Screen briefs to create or update

- **05-assessment-screens/05-document-upload** (upload interface, progress, errors)
- **05-assessment-screens/06-extracted-structure-review** (display extracted data)

## 11. Component implementation notes

### Likely reusable patterns

- File upload component (drag-drop support)
- Progress indicator / spinner
- Alert / notification component
- Data display component
- Confidence score badge

### Implementation considerations

- Use job queue (Bull, RQ, Supabase queues)
- PDF parsing library (pdfjs-dist, pdf-parse)
- Progress updates via WebSocket, SSE, or polling
- Exponential backoff for retries
- Structured logging (JSON format)

## 12. Observability and supportability

### Logging / monitoring needs

- Log all processing events
- Track processing duration
- Monitor failure rate (target: <1%)
- Alert if failure rate exceeds threshold
- Track confidence scores

### Support / admin considerations

- Support team can view processing logs
- Manual retry button for failed jobs
- Logs include document details and error messages

### Audit trail requirements

- Processing job creation: timestamp, user, document
- Processing completion: timestamp, elements count, confidence stats
- Processing failures: error message, retry count

## 13. Acceptance criteria

1. Teacher can upload PDF or image via upload interface.

2. Background processing job is queued and user receives confirmation.

3. User sees real-time progress indication during processing.

4. Processing completes within 60 seconds per document; timeout handled gracefully.

5. When complete, extracted structure displayed for teacher review.

6. Each extracted element includes confidence score visible to teacher.

7. If processing fails, clear error message shown; user can retry (up to 3 times).

8. All retries exhausted: user offered alternative (upload different file, manual entry, contact support).

9. Extracted structure stored in database accessible to downstream features.

10. All processing events logged with timestamps and job IDs.

## 14. QA scenarios

### Happy path

- Teacher uploads well-formatted PDF
- Job queued, progress indicator shown
- Processing completes within 30 seconds
- Extracted questions, marks, criteria displayed
- Confidence scores >0.8
- Teacher proceeds

### Edge cases

- Teacher uploads low-quality scanned image; partial extraction
- Corrupted PDF; processing fails, user retries with different file
- Teacher uploads 5 documents; all queued and processed sequentially
- Document near size limit (49MB); succeeds
- Document over limit (51MB); rejected with error

### Permission / security checks

- Only creator can upload documents
- Processing logs not visible to teacher
- Extracted content not shared unless assessment shared

### Failure / recovery checks

- Fails on first attempt; auto-retry triggers
- Fails after 3 retries; user notified with options
- User navigates away; job continues, user can check status later
- Server crashes; job resumed on restart

## 15. Open questions

- **OCR support**: Should V1 support OCR? Assuming no, add in future.
- **Parallel processing**: Parallel or sequential? Assuming sequential for V1.
- **Document versioning**: Preserve previous extractions? Assuming no.
- **Confidence threshold**: What triggers flag? Assuming 0.7.
- **Processing service**: In-house or third-party? Assuming in-house for V1.
- **Partial success**: Partial extraction = success or failure? Assuming partial success.

## 16. Final implementation brief

**Objective**: Automatically extract structured assessment data from uploaded documents.

**Core deliverables**:

1. Document upload interface
2. Async processing job orchestration
3. PDF parsing and text extraction
4. Document structure analysis
5. Extracted structure storage
6. Confidence scoring
7. Progress indication and notification
8. Error handling and retry logic
9. Comprehensive logging

**Success criteria**: 99% processing success rate, extraction accurate enough for teacher review, failures recoverable with clear guidance.

---

**Stage**: Assessment Creation and Setup (Stage 3)
**Timeline**: High priority
**Dependencies**: Stage 1 (job orchestration), Feature 02 (metadata)
**Owned by**: Marking.ai Product team

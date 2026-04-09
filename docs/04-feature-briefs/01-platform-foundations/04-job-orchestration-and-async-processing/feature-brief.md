# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Job Orchestration and Async Processing |
| Parent stage | Stage 1: Platform Foundations |
| Sub-stage | 04-job-orchestration-and-async-processing |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The infrastructure for managing long-running, asynchronous jobs in Marking.ai V3. This covers:

- **Job queuing system** (PostgreSQL-backed queue, not external service)
- **Job types**: extraction (PDF text/handwriting), marking (AI scores), feedback generation, report export
- **Job scheduling and dispatching** (process jobs reliably, in order)
- **Progress tracking and reporting** (real-time job status for UI)
- **Retry logic** (handle transient failures, exponential backoff)
- **Job monitoring and observability** (logging, error tracking, performance metrics)
- **Worker architecture** (serverless functions, scheduled tasks, or background workers)
- **Timeout and cancellation handling** (long-running jobs can be stopped gracefully)

### Why are we building it?

Marking.ai workflows depend on AI processing (extraction, marking, feedback) which is slow. Without job orchestration:

- UI blocks while processing happens (bad UX)
- Long requests time out
- Failed jobs are lost (no retry)
- Progress is invisible (user doesn't know what's happening)
- Scaling is impossible (can't run multiple workers)
- Reliability is compromised (no error recovery)

A clear job orchestration system makes async processing first-class and enables the AI-native experience that V3 requires.

### Primary user

System / async processing layer.

### Secondary users

Teachers (see job progress), students (see when feedback is ready), support (monitor job health).

## 3. Problem to solve

### User problem

- Teacher uploads 20 submissions; application seems to hang for 10 minutes while marking happens
- Marking starts but fails halfway; teacher never knows, thinks it's stuck
- AI generates feedback but feedback is lost if application crashes; teacher has to restart
- Teacher doesn't know how long marking will take or what step the system is on
- Multiple submissions marked in parallel; application is overwhelmed

### User outcome

- Teacher uploads submissions; processing happens in background with clear progress
- Teacher sees status (QUEUED, PROCESSING, COMPLETED) with estimated time remaining
- If marking fails, it's retried automatically; teacher is alerted if it ultimately fails
- Teacher can cancel a job if needed
- Multiple submissions can be marked in parallel without overwhelming the system

### Business / product outcome

- UX is responsive (UI doesn't block)
- Reliability is high (jobs are retried, logged, recoverable)
- Scalability is possible (multiple workers, parallel processing)
- Infrastructure costs are optimised (use serverless, scale on demand)
- AI results are trustworthy (auditable, reviewable, recoverable)

## 4. Product context

### Where this sits in the workflow

Job orchestration is critical to nearly every workflow:

- **Submission upload**: Extraction job runs to identify questions and answers
- **Marking workflow**: Marking job runs to AI-score submissions
- **Feedback generation**: Feedback job generates text feedback based on marks
- **Export and reporting**: Export job generates PDF or CSV files
- **Analytics**: Aggregation jobs compute class-level insights

### Dependencies

- Core data model (jobs table to track status)
- Storage and file architecture (jobs read files, write exports)
- Permissions and access control (jobs respect user permissions)

### Related product areas

- **Assessment creation**: May trigger setup jobs
- **Submission handling**: Extraction and marking jobs
- **Feedback generation**: Feedback job
- **Sharing and export**: Export jobs
- **Analytics**: Aggregation jobs
- **Observability**: Job monitoring and metrics

## 5. Scope

### In scope

- **Job queue**: PostgreSQL table to store job records with status, inputs, outputs, error details
- **Job types**: EXTRACTION, MARKING, FEEDBACK_GENERATION, EXPORT, AGGREGATION
- **Job dispatch**: Function to create and queue a job
- **Job processing**: Worker that polls queue, processes jobs, updates status
- **Status tracking**: QUEUED → PROCESSING → COMPLETED or FAILED; terminal states
- **Retry logic**: Exponential backoff, max retry attempts (default 3), dead-letter queue
- **Progress reporting**: Job can emit progress events (0-100%, current step, ETA)
- **Error handling**: Errors captured, logged, included in job result
- **Timeout handling**: Jobs have configurable timeout (default 5 minutes); exceeded timeout marks as FAILED
- **Cancellation**: Jobs can be cancelled if QUEUED or PROCESSING; cancellation is logged
- **Monitoring**: Job queue depth, processing duration, error rates, retry rates
- **Idempotency**: Re-processing a failed job doesn't create duplicate outputs

### Out of scope

- Distributed job processing across multiple machines/regions (assume single region)
- Complex workflow orchestration (DAGs, conditional branching added later if needed)
- Detailed cost optimisation (assume serverless or simple background workers)
- Advanced scheduling (cron jobs, delayed jobs; assume immediate processing)
- Job prioritisation based on user tier (assume FIFO queue)
- Partial job restart (assume full reprocessing)

### V1 product decisions

- Use PostgreSQL table as queue (simple, integrated with data model, no external service)
- Use background worker process (Node.js process in Vercel background or scheduled function)
- Assume synchronous processing (one job at a time); parallel workers added later if needed
- Maximum retry attempts: 3 (configurable)
- Exponential backoff: wait 2^attempt seconds between retries
- Default job timeout: 5 minutes for extraction, 10 minutes for marking, 15 minutes for feedback
- Job queue table: `marking_jobs` with status, inputs, outputs, retry_count, last_error
- Progress tracking: Job can write progress to a progress table or return via webhook
- Worker runs as scheduled function every 10 seconds (or continuously if not serverless)
- Errors logged to Sentry and stored in job record
- Idempotency via submission_id + job_type unique constraint (prevent duplicate jobs)

## 6. User stories

- As a teacher, I can upload submissions and see them queued for marking; progress is shown
- As a teacher, I can see when extraction is complete and marking has begun
- As a teacher, I can cancel a job if I change my mind
- As the system, if extraction fails, it's automatically retried up to 3 times
- As the system, if marking ultimately fails after retries, the submission is marked as FAILED and teacher is notified
- As the system, multiple submissions can be queued simultaneously; they're processed one at a time (or in parallel if workers are scaled)
- As the system, if a job crashes partway through, it's retried from the beginning without duplicate outputs
- As support, I can view the job queue, see stuck jobs, and manually retry or cancel them
- As a data analyst, I can see job statistics (queue depth, processing duration, error rates)

## 7. Functional requirements

### Core behaviour

- **Job creation**: Application calls `createJob(submission_id, job_type, inputs)`, which inserts a row in `marking_jobs` table with status=QUEUED
- **Job processing**: Worker polls `marking_jobs` for QUEUED jobs, updates status to PROCESSING, executes job, captures result/error, updates status to COMPLETED or FAILED
- **Progress reporting**: During processing, job can emit progress events; UI polls job status endpoint to show progress
- **Retry logic**: If job fails, retry_count is incremented; if < 3, job is requeued with status=QUEUED; if >= 3, status=FAILED
- **Timeout handling**: If job processing exceeds timeout, job is marked as FAILED with error "Job timeout exceeded"
- **Cancellation**: If job is QUEUED or PROCESSING and cancellation is requested, status is set to CANCELLED; processing stops if in progress
- **Error handling**: Errors are captured in `last_error` field and logged to Sentry; user is notified if job ultimately fails
- **Idempotency**: Processing same job twice (due to retry or replay) produces same output; no duplicate marks or feedback

### Rules and constraints

- Only one job per (submission_id, job_type) can be QUEUED or PROCESSING at a time (prevent duplicates)
- Job must include all inputs needed to process (submission_id, AI parameters, etc.)
- Job result is immutable once COMPLETED (no edits to job_result)
- Failed jobs remain in queue for support to review or manually retry
- Job timeout is configurable per job type
- Retry delays use exponential backoff: 2, 4, 8 seconds between attempts
- Progress events are transient (not persisted); only final result is stored
- Cancellation of a completed job has no effect
- Job processing must be resilient to partial failures (e.g., file becomes unavailable mid-processing)

### Status / lifecycle behaviour

- **Job statuses**:
  - QUEUED: Job is waiting to be processed
  - PROCESSING: Job is currently running
  - COMPLETED: Job succeeded; result is in job_result
  - FAILED: Job failed after retries; error is in last_error
  - CANCELLED: Job was cancelled by user

- **Transitions**:
  - QUEUED → PROCESSING (worker picks up job)
  - PROCESSING → COMPLETED (job succeeds)
  - PROCESSING → QUEUED (job fails, retries < max, auto-retry scheduled)
  - PROCESSING → FAILED (job fails, retries >= max, or timeout exceeded)
  - QUEUED/PROCESSING → CANCELLED (user requests cancellation)

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `marking_jobs` | Tracks async jobs with status, inputs, outputs, errors |
| `job_progress` (optional) | Transient progress events during job processing |
| Job worker process | Reads from queue, processes jobs, writes results |

### Data inputs

- Submission ID (which submission to process)
- Job type (EXTRACTION, MARKING, FEEDBACK_GENERATION, etc.)
- Job parameters (AI model, marking rubric, feedback prompt)
- Files from storage (PDF/image to extract from)
- Marking guide and rubric (for marking job)

### Data outputs

- Job result (extracted answers, marks, feedback text)
- Job error details (if job failed)
- Progress events (sent via polling or webhook)
- Processed submission (status updated in submission table)

### Schema / backend implications

- `marking_jobs` table with columns: id, submission_id, job_type, status, inputs (JSON), outputs (JSON), retry_count, last_error, created_at, started_at, completed_at
- Unique constraint: (submission_id, job_type) when status IN (QUEUED, PROCESSING)
- Indexes on: status, created_at, submission_id, started_at
- Job inputs/outputs stored as JSON for flexibility
- Errors stored as JSON with stack trace, error message, timestamp

### Permissions / access rules

- **Teacher**: Can view job status for own submissions; can cancel own jobs
- **Student**: Cannot directly interact with jobs; can see progress if submission is their own
- **Admin**: Can view all jobs, manually retry, cancel, or delete
- **System**: Can create, process, and update jobs

Job permissions enforced at API level (teacher can only cancel their own submission's jobs).

### Privacy / security considerations

- Job outputs (marks, feedback) are private; only accessible to teacher/student with permission
- Error messages don't expose sensitive information (file paths, API keys)
- Job processing must respect RLS policies (cannot mark submission unless authorized)
- Long-running jobs don't log request bodies (sensitive data)

## 9. Edge cases and failure modes

- **Job timeout**: Job processing exceeds timeout; marked as FAILED; auto-retry triggered
- **File not found**: Extraction job tries to read file but file is deleted; error caught, job FAILED, teacher notified
- **API rate limit**: Marking job hits AI API rate limit; error caught, job retried with backoff
- **Partial failure**: Extraction identifies some answers but fails on others; partial results stored, marked as FAILED, teacher can manually review
- **Concurrent job creation**: Two submissions uploaded simultaneously; both get separate jobs; no duplicate processing
- **Job crash**: Worker process crashes mid-job; job is left in PROCESSING; scheduled health check restarts job or marks as FAILED
- **Queue overflow**: Many jobs queued; processing slows; jobs wait but don't fail
- **Duplicate job prevention**: Application tries to create second job for same submission; unique constraint prevents duplicate
- **Cancellation during processing**: User cancels job while it's running; job is marked as CANCELLED but may not stop immediately
- **Out-of-order processing**: Job B created after Job A but Job B is processed first; both are processed independently, order doesn't matter

## 10. Screen impact

### New screens required

None directly. Job progress integrated into submission and marking workflows.

### Existing screens impacted

- **Submission upload screen**: Show job status and progress after upload
- **Submission detail view**: Show job status (QUEUED, PROCESSING, COMPLETED, FAILED)
- **Teacher dashboard**: Show pending jobs, recent completions
- **Admin/support console**: Job queue dashboard, manual retry/cancel options

### New UI states introduced

- Job QUEUED: "Waiting to be marked..."
- Job PROCESSING: "Marking in progress... 45% complete"
- Job COMPLETED: "Marking complete"
- Job FAILED: "Marking failed. [Retry] [Details]"
- Job CANCELLED: "Marking was cancelled"

### Screen briefs to create or update

Screen briefs for submission handling, marking workflow, and admin console will reference job status displays.

## 11. Component implementation notes

### Utilities and helpers

- `lib/jobs/createJob`: Insert job into queue
- `lib/jobs/getJobStatus`: Retrieve current job status
- `lib/jobs/cancelJob`: Cancel a queued or processing job
- `lib/jobs/processJob`: Main worker logic that executes jobs
- `lib/jobs/retryJob`: Requeue a failed job
- `lib/jobs/updateJobProgress`: Emit progress events

### Components

- `JobProgress`: Display job status and progress bar
- `JobStatus`: Display job status badge (QUEUED, PROCESSING, COMPLETED, FAILED)
- `AdminJobQueue`: Dashboard showing all jobs, filtering, manual actions

### Worker

- `jobs/worker.ts`: Background process that polls queue, processes jobs, handles retries and timeouts

### Hooks

- `useJobStatus`: Poll job status, show progress
- `useJobCancel`: Trigger job cancellation

### Likely reusable patterns

- **Job dispatch**: Generic function to create job with type, inputs, and callback
- **Job processor**: Wrapper that handles status updates, errors, retries, timeouts
- **Retry backoff**: Exponential backoff calculation and scheduling
- **Job progress**: Pattern for emitting and polling progress events
- **Error handling**: Consistent error capture and logging for jobs

## 12. Observability and supportability

### Logging / monitoring needs

- Job creation logged with submission_id, job_type, timestamp
- Job start logged when PROCESSING begins
- Job completion logged with duration, result summary
- Job failure logged with error details, retry attempt number
- Job timeout logged with timeout value and processing duration
- Job retry logged with retry attempt number, backoff duration
- Job cancellation logged with user and reason
- Queue depth monitored (alert if queue grows too large)
- Processing duration tracked (alert if jobs are slow)
- Error rates tracked (alert if error rate spikes)
- Worker health checked (alert if worker is down or stuck)

### Support / admin considerations

- Job queue dashboard: view all jobs, filter by status/type/submission, sort by age
- Manual retry: support can retry a failed job without reprocessing submission
- Manual cancellation: support can cancel a stuck job
- Job details: view inputs, outputs, error message, full stack trace
- Job history: view all job attempts and outcomes for a submission
- Dead-letter queue: jobs that failed after max retries moved here for manual review

### Audit trail requirements

- Job creation, status transitions, cancellation logged with timestamp and user
- Error details captured and retained
- Job result immutable once completed
- Retry attempts logged (attempt number, error, backoff duration)

## 13. Acceptance criteria

1. When a submission is uploaded, an EXTRACTION job is automatically created and queued; teacher sees "Waiting to be marked..."

2. Worker processes jobs from the queue; job status transitions to PROCESSING and updates the submission status in real-time.

3. When a job completes successfully, status is COMPLETED and results (marks, feedback) are stored in the database and linked to submission.

4. If a job fails, it's automatically retried up to 3 times with exponential backoff (2, 4, 8 seconds); teacher is not alerted until all retries exhausted.

5. If a job fails after 3 retries, status is FAILED and teacher is notified; support can manually retry or investigate.

6. Job processing times out if it exceeds the configured timeout (5 min for extraction, 10 min for marking); timed-out jobs are marked FAILED and retried.

7. Teacher can cancel a job if it's QUEUED or PROCESSING; cancellation is logged; processing stops gracefully.

8. Only one job per (submission_id, job_type) can be QUEUED or PROCESSING simultaneously; duplicate job creation is prevented.

9. Job inputs and outputs are immutable once stored; re-processing a failed job produces identical results (idempotent).

10. Job queue depth, processing duration, error rates, and worker health are monitored and logged; alerts are triggered for anomalies.

## 14. QA scenarios

### Happy path

- Teacher uploads submission
- EXTRACTION job created, queued, processed; answers extracted successfully in 10 seconds
- Submission status updates to READY; teacher sees "Extraction complete"
- MARKING job created, queued, processed; marks generated in 20 seconds
- Teacher sees marks, can review/edit
- FEEDBACK_GENERATION job created, queued, processed; feedback text generated in 15 seconds
- Teacher can share feedback with student

### Edge cases

- Extraction job fails (file is corrupted); auto-retry triggered; retried job succeeds
- Marking job times out (10 min limit exceeded); marked FAILED; teacher can manually retry
- Teacher cancels marking job; job status updates to CANCELLED; no marks are stored
- Two submissions uploaded simultaneously; both get separate EXTRACTION and MARKING jobs; both queued and processed
- Support manually retries failed extraction job; job is requeued and processed again
- Job crashes mid-processing (file deleted, API error); worker detects and retries

### Permission / security checks

- Job result (marks, feedback) is private; only teacher can view
- Teacher can cancel only their own jobs
- Admin can cancel any job
- Job processing respects RLS (cannot mark submission unless user authorized)

### Failure / recovery checks

- Job fails 3 times; marked as dead letter; support can investigate and retry
- Queue grows too large (1000+ jobs); alert is triggered; monitoring shows processing is slow
- Worker process crashes; next scheduled run detects stuck jobs and resumes processing

## 15. Open questions

- **Parallel job processing**: Should multiple jobs be processed in parallel, or strictly FIFO? Assuming FIFO in V1; parallel workers added if needed.
- **Job priorities**: Should urgent jobs (e.g., teacher explicitly requesting marking) skip the queue? Assuming FIFO; priorities added later if needed.
- **Job scheduling**: Should jobs be scheduled for later (e.g., mark at night)? Assuming immediate processing; delayed jobs added later.
- **Workflow orchestration**: Can job B depend on job A (e.g., marking depends on extraction)? Assuming job orchestration handled implicitly (extraction → marking in sequence); explicit DAGs added later.
- **Job deduplication**: If teacher uploads same PDF twice, should we reuse extraction results? Assuming independent jobs; content hashing and deduplication added later if needed.
- **Streaming results**: Should job progress be streamed (WebSocket) or polled (HTTP)? Assuming polling initially; WebSocket added if latency becomes issue.
- **Dead letter handling**: When should jobs be moved to dead letter queue (immediately after 3 retries or after review)? Assuming after 3 retries; manual review workflow separate.
- **Worker scaling**: How many workers in parallel? Assuming 1 worker initially; scaling added when queue depth exceeds threshold.
- **External AI services**: Should job processing call external AI APIs (Claude, OpenAI) or use local models? Out of scope; AI integration separate.
- **Job costs**: Should job costs (API calls, compute) be tracked for billing? Assuming not in V1; cost tracking added later.

## 16. Final implementation brief

**Objective**: Implement a reliable, observable job orchestration system that makes async processing (extraction, marking, feedback generation) first-class in Marking.ai V3, enabling responsive UX and scalable AI workflows.

**Core deliverables**:

1. PostgreSQL-backed job queue (marking_jobs table with status tracking)
2. Job creation API (createJob function)
3. Worker process that polls queue and processes jobs
4. Retry logic with exponential backoff (max 3 retries)
5. Timeout handling (5/10/15 minute limits per job type)
6. Job cancellation support
7. Job progress tracking and reporting (polling endpoint)
8. Error logging and Sentry integration
9. Job queue dashboard for support/admin
10. Monitoring and alerting (queue depth, error rates, processing duration)

**Success criteria**: Jobs are reliable (retry on failure, timeout handled), observable (progress shown to user, errors logged), and scalable (multiple workers can be added later); teacher experience is responsive with clear progress feedback.

---

**Stage**: Platform Foundations (Stage 1)
**Timeline**: Baseline for all V3 work
**Dependencies**: Environment architecture (worker must run), Core data model (marking_jobs table)
**Owned by**: Marking.ai Product team

# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Core Data Model |
| Parent stage | Stage 1: Platform Foundations |
| Sub-stage | 02-core-data-model |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The central relational database schema for Marking.ai V3. This defines all core entities and their relationships:

- **Users and permissions**: Teachers, students, Marking.ai staff
- **Workspaces and organisations**: Foundation for single-teacher and future workspace/school models
- **Assessments and templates**: Assessment definitions, marking guides, rubrics
- **Submissions and answers**: Student work, uploaded files, structured question responses
- **Marks and feedback**: AI-generated and teacher-edited marks, feedback, annotations
- **Questions and marking criteria**: Question definitions, marking rubrics, model answers
- **Classes and cohorts**: Student groupings for reporting and sharing
- **Audit and history**: Who changed what, when, for compliance and recovery

### Why are we building it?

A clear, extensible data model is foundational to everything else in V3. Without it:

- Feature implementation becomes fragile and duplicates logic
- Data integrity cannot be ensured
- Workspace/school functionality cannot be added later
- Audit trails and compliance cannot be achieved
- AI processing cannot reference the right data

The V3 data model should preserve what works from the current product while improving scalability, auditability, and multi-user support.

### Primary user

System / database layer.

### Secondary users

Feature developers, data analysts, support/admin tools, school administrators (future).

## 3. Problem to solve

### User problem

- Current product schema may not scale to workspace/school models
- Audit trails and data ownership are unclear
- Permission models are not flexible enough for teams
- File references and lifecycle are not well-defined
- Marks and feedback history is lost on edits
- Sharing relationships lack clear semantics

### User outcome

- Schema supports single teacher, teams, schools, and workspaces without major migration
- Every data change is auditable and traceable
- Permissions are clear and enforced at the database level
- Files are tracked, linked to entities, and can be safely deleted
- Marks and feedback changes are recorded
- Sharing is explicit and revocable

### Business / product outcome

- Reduced data corruption and support incidents
- Foundation for workspace features (and revenue growth)
- Compliance and audit requirements met
- Faster feature development with clear data contracts
- Ability to migrate multi-user features without schema redesign

## 4. Product context

### Where this sits in the workflow

This is the foundation for all other features. Every feature that stores or retrieves data depends on this schema. Assessments, submissions, marks, feedback, sharing, analytics—all depend on the data model.

### Dependencies

- None directly; schema is independent
- But all subsequent features depend on this being correct

### Related product areas

- **Assessment creation**: Depends on questions, rubrics, marking guides
- **Submission handling**: Depends on submissions, answers, files
- **Marking workflows**: Depends on marks, feedback, annotations
- **Sharing**: Depends on share relationships, permissions
- **Analytics**: Depends on event data, assessment/submission relationships
- **Observability**: Depends on audit logs and error tracking
- **Job orchestration**: Depends on job status and marking job tracking

## 5. Scope

### In scope

- **Core tables**: users, workspaces, assessments, submissions, questions, answers, marks, feedback, marking_guides, rubrics, criteria
- **Organisational entities**: classes, cohorts, student_rosters, teaching_assignments
- **Sharing and permissions**: share_links, permissions, roles, workspace_members
- **Files and attachments**: files, file_uploads, submission_files
- **Audit and history**: audit_logs, mark_history, feedback_history
- **Job tracking**: marking_jobs, job_status
- **Relationships and foreign keys**: Clear parent-child relationships, cascade rules
- **Indexing strategy**: Key indexes for common queries (user assessments, submission lookup, etc.)
- **Timestamps**: created_at, updated_at, deleted_at for soft deletes
- **Constraints**: Unique constraints, check constraints, foreign key constraints

### Out of scope

- Implementation of actual INSERT/UPDATE/DELETE logic (that's application code)
- Detailed query optimisation (baseline schema only)
- Sharding or advanced scaling (assume single-region PostgreSQL)
- Analytics schema (separate OLAP schema if needed later)
- Search indexing (Elasticsearch or similar if needed later)
- Time-series data (different schema if AI processing metrics are tracked)
- Ledger/blockchain features (out of scope for V3)

### V1 product decisions

- Use PostgreSQL as primary datastore (provided by Supabase)
- Use UUID primary keys (better for distributed systems, future-proof)
- Soft deletes via `deleted_at` timestamp (data recovery, audit trails)
- Row-level security (RLS) policies at database level (permissions enforced in SQL)
- No denormalisation initially; join relationships explicitly
- Audit log table for compliance (insert-only)
- Assessment and submission as separate aggregates (not deeply nested)
- Multiple marks per submission (per-question marks, overall mark)
- Feedback as separate from marks (feedback_item entity)
- Sharing as explicit relationships, not inferred from permissions
- Single workspace per user initially (users.default_workspace_id); workspace switching added later
- Teacher owns assessments; students own submissions; Marking.ai employees can access with admin role

## 6. User stories

- As a teacher, I can create an assessment and define questions, rubrics, and marking guides; this is stored and retrievable
- As a teacher, I can upload a PDF or image of student work, which is stored with a reference to the submission
- As the system, I can track which question a student answered and store the extracted answer text
- As the system, I can record marks and feedback generated by AI, and track changes when teacher edits them
- As a teacher, I can share an assessment with other teachers (future), and permissions are enforced
- As a student, I can access feedback on my submission via a public share link, but cannot edit anything
- As an admin, I can see a full audit log of who created/edited/deleted assessments and marks
- As the system, I can track job status (extraction, marking, feedback generation) and progress
- As a teacher, I can delete an assessment and all related data is cleaned up safely
- As the product, I can report on a class's performance across multiple assessments without joining 10 tables

## 7. Functional requirements

### Core behaviour

- **Data creation**: When a teacher creates an assessment, a record is inserted with teacher_id, workspace_id, created_at, status
- **Data updates**: When a teacher edits marks or feedback, a new record is inserted into mark_history / feedback_history; the current mark/feedback row is updated; updated_at is refreshed
- **Data deletion**: When a teacher deletes an assessment, `deleted_at` is set (soft delete); related submissions are not deleted but are orphaned or marked as inactive
- **Audit trail**: Every INSERT, UPDATE, DELETE on core tables is logged to audit_log with user_id, action, table_name, record_id, old_value, new_value, timestamp
- **File tracking**: When a submission file is uploaded, a file record is created with submission_id, file_type, file_size, storage_path, created_at
- **Permissions**: Row-level security policies enforce that users can only access data they own or have been granted access to
- **Job tracking**: When a marking job starts, a marking_job record is created; job_status is updated throughout processing; job_result is stored at completion

### Rules and constraints

- Every record has a `created_at` timestamp (server-side, immutable)
- Every record has an `updated_at` timestamp (server-side, auto-updated on modification)
- Primary keys are UUIDs (not sequential integers)
- Foreign keys must reference existing records; cascade delete or restrict must be explicit
- Assessment can only be deleted by the teacher who created it
- Submission can only be created by the teacher who owns the assessment
- Student can only view their own submission (unless shared)
- Marks can only be created/edited by the teacher or AI (job processing)
- Soft deletes via `deleted_at`; queries exclude deleted records unless explicitly requested
- Audit log is append-only; no deletes or updates allowed
- Workspace_id is required for all user data (foundation for multi-workspace support)

### Status / lifecycle behaviour

- **Assessment**:
  - DRAFT → READY → ARCHIVED
  - Only READY assessments can receive submissions
  - DRAFT can be edited freely; READY is locked for edits (changes create a new version)
- **Submission**:
  - PROCESSING (upload/extraction) → READY → MARKED → SHARED
  - Status transitions as extraction, marking, feedback generation complete
- **Mark**:
  - PENDING (awaiting marking) → AI_GENERATED (AI marked) → APPROVED (teacher confirmed) → EDITED (teacher overridden)
  - History tracks all state changes
- **Feedback**:
  - PENDING → DRAFT (AI-generated) → APPROVED → SHARED (shown to student)
  - History tracks all edits
- **Marking job**:
  - QUEUED → PROCESSING → COMPLETED or FAILED
  - Retry logic for failed jobs

## 8. Data and system implications

### Core entities involved

| Entity | Purpose | Key fields |
|--------|---------|-----------|
| `users` | Teacher, student, admin accounts | id, email, name, role, workspace_id, created_at |
| `workspaces` | Organisational boundary | id, name, owner_id, created_at |
| `assessments` | Assessment definition | id, workspace_id, teacher_id, title, status, created_at |
| `questions` | Question within assessment | id, assessment_id, question_number, text, question_type, created_at |
| `marking_guides` | Rubric and marking guidance | id, assessment_id, question_id, criteria, model_answer, created_at |
| `submissions` | Student work uploaded | id, assessment_id, student_id, submission_number, status, created_at |
| `answers` | Student's answer to a question | id, submission_id, question_id, answer_text, extracted_from_file, created_at |
| `marks` | Score for an answer or submission | id, question_id, answer_id, mark_value, mark_scale, ai_generated, created_at, updated_at |
| `mark_history` | Change log for marks | id, mark_id, old_value, new_value, changed_by, changed_at |
| `feedback` | Feedback text for student | id, submission_id, question_id, feedback_text, ai_generated, created_at, updated_at |
| `feedback_history` | Change log for feedback | id, feedback_id, old_text, new_text, changed_by, changed_at |
| `files` | Uploaded files (PDFs, images) | id, submission_id, file_name, file_type, file_size, storage_path, created_at |
| `share_links` | Public share links | id, assessment_id, token, expires_at, created_at |
| `audit_logs` | Compliance audit trail | id, user_id, action, table_name, record_id, old_value, new_value, created_at |
| `marking_jobs` | Job status tracking | id, submission_id, job_type (EXTRACTION, MARKING, FEEDBACK), status, progress, result, created_at, updated_at |

### Data inputs

- Assessment title, description, questions (from teacher input)
- Question text, marking guidance, rubrics (from teacher input)
- Submission files (PDFs, images from teacher upload)
- Extracted question answers (from extraction pipeline)
- AI-generated marks and feedback (from marking pipeline)
- Teacher edits to marks and feedback
- Share requests and link tokens

### Data outputs

- Student-visible feedback via share links
- Teacher reports (class performance, individual feedback)
- Admin audit logs (compliance)
- Analytics events (assessment created, submission marked, etc.)
- Export data (CSV, PDF reports for students)

### Schema / backend implications

- PostgreSQL with UUID extensions
- Indexes on: (workspace_id, teacher_id), (submission_id), (question_id), (assessment_id, status), created_at
- Foreign key constraints with ON DELETE rules defined
- Check constraints for status fields (enum-like)
- Trigger to auto-populate `updated_at` on row changes
- Trigger to populate `created_at` if not provided
- RLS policies per table (users, assessments, submissions, marks, feedback)
- Audit log trigger on INSERT/UPDATE/DELETE for core tables

### Permissions / access rules

- **Teacher**: Full access to their own assessments, submissions, marks, feedback
- **Student**: Read-only access to their own submission and shared feedback
- **Admin (Marking.ai employee)**: Read access to all data for support; limited write access
- **Anonymous (via share link)**: Read-only access to shared assessment feedback

Enforced at database level via RLS policies.

### Privacy / security considerations

- Passwords hashed (handled by Supabase Auth)
- PII (student names, email) accessed only by teacher who enrolled them
- Audit logs retained for 7+ years for compliance
- Soft deletes preserve data for recovery without permanent deletion
- Share links are time-limited (optional expiry)
- Students cannot see feedback before teacher marks submission (status-gated)
- Marking.ai employees cannot modify teacher/student data without approval

## 9. Edge cases and failure modes

- **Concurrent edits**: Teacher edits mark while AI is also writing feedback. Assume last-write-wins with timestamps; history captures both changes.
- **File deletion during extraction**: File deleted before extraction completes. Job should handle missing file gracefully; submission marks extracted content as unavailable.
- **Submission without answers**: Teacher uploads file but extraction fails to identify answers. Submission exists but answers are empty; teacher can manually edit.
- **Duplicate submissions**: Same student submits twice for same assessment. Each submission is separate; teacher sees both and can choose which to grade.
- **Share link expiry**: Teacher shares assessment, sets expiry; student tries to access after expiry. Access denied with message to contact teacher.
- **Deleted assessment referenced**: Submission belongs to deleted (soft-deleted) assessment. Queries filter out deleted assessments; orphaned submissions are inaccessible unless restored.
- **Mark scale mismatch**: Assessment uses 0-100 scale, but mark saved as 5-star. Conversion logic or validation prevents scale mismatches.
- **Workspace user removed**: Teacher removed from workspace. Their assessments remain but are inaccessible to them. Admin can reassign or delete.
- **Audit log growth**: Audit log grows very large over time. Archiving strategy: old records (>5 years) moved to cold storage or deleted per retention policy.
- **RLS policy bypass**: Application code mistakenly bypasses RLS. RLS enforced at database level; even direct SQL access respects policies.

## 10. Screen impact

### New screens required

None. This is the data layer; no user-facing screens.

### Existing screens impacted

All screens depend on this schema indirectly (they query and mutate this data).

### New UI states introduced

None directly, but schema enables states like:
- Mark approval workflow (AI_GENERATED → APPROVED)
- Feedback draft/publish workflow (DRAFT → APPROVED)
- Submission processing states (PROCESSING → READY → MARKED)

### Screen briefs to create or update

None (data model doesn't create screens).

## 11. Component implementation notes

This feature is not component-based. It is schema and database structure.

### Key implementation areas

- **Schema migration files**: SQL migrations in `supabase/migrations/` that create tables, indexes, constraints
- **RLS policies**: SQL policies in migration files that enforce permissions
- **Audit triggers**: SQL trigger functions to log changes
- **TypeScript types**: `types/database.ts` or similar reflecting schema structure for application use
- **Database helpers**: Utility functions in `lib/db/` for common queries (get assessment by id, list teacher's assessments, etc.)
- **Seed script**: SQL seed file for development data

### Likely reusable patterns

- **Audit log query helper**: Function to fetch audit history for a given record
- **Status transition validator**: Helper to ensure valid status transitions (e.g., DRAFT → READY only)
- **Permission checker**: Function to verify user can access a record (before querying)
- **Soft delete helper**: Function to soft-delete a record and related children
- **Timestamp helpers**: Auto-populated created_at, updated_at fields

## 12. Observability and supportability

### Logging / monitoring needs

- Schema migration execution logs (which migrations ran, when)
- Audit log entries for compliance (immutable, append-only)
- Database query performance metrics (slow queries, lock contention)
- RLS policy violations (access attempts denied)
- Failed job status records (marking job failures)

### Support / admin considerations

- Support tool to query user's assessments and submissions (for troubleshooting)
- Ability to view audit log for a given record
- Ability to manually update mark or feedback if corruption detected
- Ability to restore a soft-deleted assessment (undelete operation)
- Procedure for fixing data inconsistencies (e.g., orphaned submissions)

### Audit trail requirements

- Audit log table records all data changes with user, timestamp, old/new values
- Mark and feedback history captured with changer identity
- File upload/delete tracked in audit log
- Assessment and submission state transitions logged
- Share link creation and access logged

## 13. Acceptance criteria

1. Schema includes all core tables (users, workspaces, assessments, submissions, questions, marks, feedback, files, audit_logs) with correct relationships and constraints.

2. All tables have `created_at` and `updated_at` timestamps; `created_at` is immutable; `updated_at` auto-updates.

3. RLS policies enforce that teachers can only access their own assessments and students can only access their own submissions.

4. Audit log automatically records INSERT, UPDATE, DELETE on core tables with user_id, action, old_value, new_value, timestamp.

5. Mark and feedback history tables track all edits; original creation is never lost.

6. Foreign key constraints prevent orphaning (e.g., question deleted without removing answers first).

7. Soft delete via `deleted_at` column; queries exclude deleted records by default.

8. Schema supports single-teacher use today and workspace/school permissions tomorrow without major migration.

9. Indexes are created on high-frequency query columns (workspace_id, teacher_id, assessment_id, submission_id, created_at).

10. TypeScript types generated from schema match application code; no manual type duplication.

## 14. QA scenarios

### Happy path

- Teacher creates assessment with 5 questions and rubric
- Data is inserted correctly into assessments, questions, marking_guides
- Student submits PDF for assessment
- File is uploaded, submission record created with status=PROCESSING
- Extraction pipeline creates answer records for each question
- Status transitions to READY
- Marking pipeline creates mark and feedback records; status → MARKED
- Teacher views marks, edits one feedback item
- Feedback history captures old and new values
- Student views shared feedback; sees approved version only

### Edge cases

- Teacher deletes assessment; soft delete is applied; submission remains but is orphaned
- Support staff queries audit log to see who marked submission and when
- Concurrent edit: Teacher edits mark while job is writing feedback; both changes captured in history
- Share link expires; student cannot access feedback anymore
- Mark scale mismatch caught by validation; error message guides correction

### Permission / security checks

- Student cannot view another student's submission or marks
- Admin can view audit log but cannot modify assessment data
- Anonymous user with share link can only see approved feedback
- RLS policy blocks direct database access by non-owner
- Passwords never logged in audit trail

### Failure / recovery checks

- File upload fails mid-way; submission remains in PROCESSING; retry uploads new file
- Extraction job fails; marking job is skipped; status is ERROR; teacher can retry
- Database is corrupted; audit log is restored from backup; marks and feedback reconstructed

## 15. Open questions

- **Student entity**: Are students separate users or just records in a roster? Assuming students are users with role=STUDENT, enrolled in classes.
- **Multiple marking guides per question**: Can a question have multiple rubrics (e.g., holistic + analytic)? Assuming one primary marking guide, but extensible.
- **Partial marks**: Can a mark be a decimal (e.g., 7.5/10)? Assuming yes; store as NUMERIC(5,2).
- **Question types**: What question types exist (short answer, essay, multiple choice, etc.)? Assuming flexible question_type field; detailed validation elsewhere.
- **AI confidence scores**: Should we store confidence/certainty of AI marks? Assuming yes; add confidence_score column to marks.
- **Mark scales**: Can different questions use different scales (e.g., one is 0-10, another is 0-100)? Assuming yes; store scale per question.
- **Feedback images/rich text**: Can feedback include images or formatting? Assuming text only initially; rich text schema added later if needed.
- **Versioning assessments**: If assessment is edited after submission, should old submissions reference old assessment version? Assuming submissions reference question snapshot, not assessment; versioning handled implicitly.
- **Workspace invitations**: How do teachers invite each other to workspace? Out of scope for V1; permissions handled in separate feature.
- **Data retention**: How long are soft-deleted records retained? Assuming indefinitely unless policy specifies; GDPR data deletion handled separately.

## 16. Final implementation brief

**Objective**: Design and implement a robust, auditable relational schema that supports Marking.ai V3 core workflows (assessment creation, submission upload, AI marking, feedback generation) while being extensible for future workspace/school features.

**Core deliverables**:

1. PostgreSQL schema with all core tables (users, workspaces, assessments, submissions, questions, marks, feedback, files, audit_logs)
2. Foreign key constraints, indexes, and check constraints
3. RLS policies enforcing permissions at the database level
4. Audit log triggers capturing all data changes
5. Mark and feedback history tracking
6. Migration files in Supabase migration format
7. TypeScript types reflecting schema structure
8. Data seed script for development
9. Database helper utilities for common queries
10. Documentation of schema relationships, constraints, and RLS policies

**Success criteria**: Schema is production-ready, auditable, supports all core workflows, and enables future workspace/school features without major redesign.

---

**Stage**: Platform Foundations (Stage 1)
**Timeline**: Baseline for all V3 work
**Dependencies**: Environment architecture (database must exist)
**Owned by**: Marking.ai Product team with database architect

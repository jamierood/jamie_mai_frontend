# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Assessment to Submission Linking |
| Parent stage | Stage 4: Submission Intake |
| Sub-stage | 04-assessment-to-submission-linking |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The mechanism that links uploaded student submissions to their parent assessment. When a teacher uploads submissions from within an assessment context, those submissions automatically inherit the assessment_id and become associated with that assessment. This establishes the core data relationship:

Assessment → Submissions → Students

Submissions can only belong to one assessment at a time. If a submission needs to be moved or re-linked to a different assessment, the system must support that operation (within constraints). The linking must be validated to ensure the assessment is in a "ready" state before accepting any submissions.

### Why are we building it?

The product depends on reliable, immutable linking between submissions and assessments. Without clear, enforced linking rules, teachers may lose track of which assessment a submission belongs to, confusion may arise during marking, and data integrity suffers. This is a foundational feature that ensures the marking pipeline works as expected.

### Primary user

Individual teachers uploading student submissions to assessments they have created.

### Secondary users

School administrators managing assessments and submissions across multiple teachers. Teachers reviewing or re-linking submissions after upload.

## 3. Problem to solve

### User problem

- Teachers are unsure which assessment a submission is being uploaded to
- Submissions may accidentally be assigned to the wrong assessment and become orphaned or misplaced
- Teachers have no way to move or re-link a submission if it was assigned to the wrong assessment
- The product provides no visibility into the assessment-submission relationship

### User outcome

- Teachers see the assessment name/ID clearly at upload time and throughout the marking process
- Once a submission is uploaded, it is always linked to the correct assessment
- If a submission is uploaded to the wrong assessment, the teacher can move it to the correct assessment
- Teachers feel confident that their submissions are properly organised and linked

### Business / product outcome

- Reliable data integrity in the assessment-submission relationship
- Reduced support burden from mislinked submissions
- Clear foundation for future features like bulk operations, class-level marking, and reports
- Improved auditability and trust in the marking workflow

## 4. Product context

### Where this sits in the workflow

This feature is the core data model relationship that enables Stage 4: Submission Intake. All subsequent marking features (marking, feedback, summaries, exports) depend on correct assessment-submission linking. Without it, the product cannot reliably process or track student work.

### Dependencies

- Stage 1: Platform Foundations (database schema, transaction support)
- Stage 3: Assessment Creation and Setup (assessment must exist in "ready" state)
- 01-submission-entry-points (teacher enters upload from assessment context)
- 02-upload-form-ux (form captures and validates assessment context)
- 03-file-validation (validates files before linking)
- 05-student-identity-capture (student identity is linked after submission is linked to assessment)

### Related product areas

- Stage 5: Marking Execution (marks are recorded against the linked submission)
- Stage 6: Assessment Management (assessment detail view shows linked submissions)
- Stage 7: Feedback and Review (feedback is generated for linked submissions)
- Stage 8: Student Records (student identity is reconciled against linked submission)

## 5. Scope

### In scope

- Automatic inheritance of assessment_id when submission is created from assessment context
- Validation that assessment is in "ready" state before accepting submissions
- Prevention of linking submissions to assessments in draft, archived, or deleted states
- One-to-many relationship enforcement (one assessment, many submissions)
- Display of assessment context/confirmation at upload time
- One-to-one relationship enforcement (one submission, one assessment)
- Ability to move a submission to a different assessment (if the destination assessment is in "ready" state)
- Audit trail of assessment-submission linking and any moves
- Workspace isolation (submissions cannot be linked to assessments in other workspaces)

### Out of scope

- Bulk re-linking of multiple submissions at once (future enhancement)
- Cross-workspace submission transfers (not supported; each workspace is isolated)
- Unlinking a submission from an assessment (not supported; submissions always belong to an assessment)
- Historical tracking of which assessments a submission was previously linked to (audit log tracks this)
- Automated re-linking or reconciliation (teacher must explicitly choose destination assessment)

### V1 product decisions

- Submissions are automatically linked to the assessment from which they were uploaded
- Linking happens at submission creation time, not as a separate operation
- Assessment ID is pre-selected in upload form; teacher cannot change it in V1
- If teacher attempts to change assessment during upload, form prevents the change and shows error
- Assessment must be in "ready" state to accept new submissions
- A "move submission to different assessment" feature is available from the submission detail view or marks list, but only to ready assessments
- Workspace isolation is enforced at the database level

## 6. User stories

- As a teacher, I am confident that my submissions are linked to the assessment I intended when I upload them
- As a teacher, I can see which assessment a submission belongs to at all times
- As a teacher, I can move a mislinked submission to a different assessment (if I notice the mistake after upload)
- As a teacher, I cannot accidentally upload a submission to an archived or deleted assessment
- As a teacher, I understand the data relationship between assessments, submissions, and marking
- As an administrator, I can audit which submissions are linked to which assessments
- As a teacher, I cannot move a submission to an assessment in a different workspace

## 7. Functional requirements

### Core behaviour

- **Automatic Linking**: When a submission is created from an assessment upload context, the submission's assessment_id field is automatically populated with the source assessment's ID. No teacher action is required.
- **Assessment Context Validation**: Before linking, the system validates that the target assessment exists and is in "ready" state. If the assessment is not in "ready" state (e.g., draft, archived, deleted), the submission upload is rejected with a clear error message.
- **One-to-Many Relationship**: One assessment can have many submissions. One submission can only belong to one assessment at any given time.
- **Workspace Isolation**: Submissions can only be linked to assessments within the same workspace. Cross-workspace linking is not permitted.
- **Visual Confirmation**: At upload time and throughout the marking workflow, the assessment name and ID are displayed prominently so the teacher can verify the correct assessment is selected.
- **Move Functionality**: From the submission detail view or marks list, a teacher can move a submission to a different assessment (a "re-link" operation). The destination assessment must be in "ready" state.
- **Immutable Link**: Once a submission is linked to an assessment, the link is permanent unless the teacher explicitly chooses to move the submission. The link cannot be accidentally overwritten.

### Rules and constraints

- A submission must always be linked to exactly one assessment; orphaned submissions are not permitted
- An assessment must exist and be in "ready" state before submissions can be linked to it
- A submission cannot be moved to an assessment in a different workspace
- A submission cannot be moved to an assessment in "draft" or "archived" state
- All submissions in a batch upload must be linked to the same assessment
- The assessment ID must be validated at the database level (foreign key constraint)
- Teachers can only link submissions to assessments they own or have explicit access to (permission check)
- Assessment readiness is checked before accepting submissions; no backdating or manual override is permitted

### Status / lifecycle behaviour

- **Assessment Draft**: No submissions can be linked to a draft assessment
- **Assessment Ready**: Submissions can be created and automatically linked to the assessment
- **Submission Created**: assessment_id is set immediately; cannot be null
- **Submission Marked**: assessment_id remains unchanged; marks are recorded against this link
- **Assessment Archived**: No new submissions can be linked; existing linked submissions remain linked (no unlinking)
- **Submission Moved**: assessment_id is updated to the new assessment's ID; audit trail records the move

## 8. Data and system implications

### Core entities involved

- Assessment (parent entity; must be in "ready" state)
- Submission (child entity; must have assessment_id foreign key)
- User / Teacher (must own or have access to both assessment and submission)
- Workspace (both assessment and submission must belong to same workspace)

### Data inputs

- Assessment ID (from upload context or URL parameter)
- Submission data (files, metadata)
- Teacher ID (from authenticated session)
- Workspace ID (from user context)

### Data outputs

- Submission record with assessment_id field populated
- Audit log entry recording the link creation
- Submission becomes visible in the assessment's submission list
- Submission becomes available for marking within that assessment context

### Schema / backend implications

- **Submissions table**: Must include assessment_id foreign key column pointing to assessments.id
- **Foreign key constraint**: assessment_id must reference valid assessments.id; constraint should enforce referential integrity
- **Assessment status check**: Database or application layer must validate assessment.status = 'ready' before insert/link
- **Workspace check**: Both assessment and submission must have workspace_id; linked submissions must belong to same workspace
- **Index**: assessment_id should be indexed for efficient queries (fetch all submissions for an assessment)
- **Audit table**: Link creation and moves must be logged (who, when, which assessment, which submission)

### Permissions / access rules

- Only authenticated teachers can create submissions
- Teacher can only link submissions to assessments they own or have explicit edit access to
- Assessment ownership/access is checked at submission creation time
- Permission validation must happen before submission is persisted
- Workspace context determines visible assessments and submissions

### Privacy / security considerations

- Assessment ID and submission ID are not sensitive in themselves
- Linking is deterministic and immutable (no sensitive logic)
- Audit trail should be accessible only to assessment owner and administrators
- Cross-workspace linking is impossible by design (workspace isolation enforced at schema level)
- No student data is exposed through the assessment-submission link alone

## 9. Edge cases and failure modes

- **Assessment transitions to draft**: If an assessment becomes draft while submissions are being uploaded, new submissions should be rejected. Existing submissions remain linked.
- **Assessment deleted**: If an assessment is deleted/soft-deleted, linked submissions should not be orphaned; they should either be retained with a "deleted assessment" state or moved to a holding area. This requires product decision.
- **Rapid uploads to same assessment**: Multiple concurrent uploads to the same assessment should all link correctly without race conditions. Database transaction handling should ensure consistency.
- **Teacher loses permission**: If a teacher's access to an assessment is revoked after upload form loads but before submission is created, the submission creation should be rejected.
- **Workspace mismatch**: If teacher somehow has assessment from workspace A and tries to upload to assessment from workspace B, permission layer should block it.
- **Network failure during linking**: If the submission is created but linking fails mid-transaction, the submission should either be fully created with assessment_id or fully rolled back. Partial creation is not acceptable.
- **Concurrent move operations**: If teacher attempts to move the same submission to two different assessments simultaneously, database lock or transaction should resolve the race condition cleanly.
- **Move to same assessment**: If teacher moves a submission to the same assessment it is already linked to, the operation should be a no-op (no error, but no unnecessary audit log entries).

## 10. Screen impact

### New screens required

- None (uses existing assessment detail page and submission upload form)

### Existing screens impacted

- Assessment detail page (displays assessment context and confirmation that submissions belong to it)
- Submission upload form (displays assessment name/ID; teacher confirms this is the correct assessment)
- Submission detail / marks view (displays assessment name and "move to different assessment" option if applicable)
- Assessment list (displays count of linked submissions)

### New UI states introduced

- Assessment confirmed state (teacher sees "Uploading to [Assessment Name]" confirmation)
- Assessment mismatch error state (if teacher tries to upload to wrong assessment)
- "Move submission" dialog or flow (to move submission to different assessment)
- Submission linked state (visual indicator that submission is linked to an assessment)

### Screen briefs to create or update

- **05-submission-intake-screens/01-assessment-detail** (show submission count, confirmation of linked submissions)
- **05-submission-intake-screens/02-submissions-list** (show assessment context)
- **05-submission-intake-screens/03-upload-form** (show assessment name and confirmation)
- **05-submission-intake-screens/04-submission-detail** (show assessment context and move option)

## 11. Component implementation notes

### Likely reusable patterns

- Assessment context badge or indicator (shows assessment name/ID)
- Confirmation component (shows "uploading to [Assessment]" message)
- Move submission dialog (reusable modal for re-linking)
- Error state component (invalid assessment error)
- Loading state component (validating assessment state)
- Audit trail / history component (shows linking events)

### Implementation considerations

- Pre-validate assessment state before allowing submission creation to begin
- Use database foreign key constraints to enforce relationship integrity
- Implement optimistic rendering (show assessment context immediately) with server validation
- Handle permission checks at both frontend (conditional UI) and backend (transaction validation)
- Log all link creation and move events with timestamp and user ID
- Consider soft deletes for assessments: linked submissions should remain queryable
- Use transactions to ensure assessment validation and submission creation are atomic
- Provide clear error messages if assessment is not ready or teacher lacks access

## 12. Observability and supportability

### Logging / monitoring needs

- Log each submission creation with assessment ID, user ID, workspace ID, timestamp
- Log each submission move operation with old assessment ID, new assessment ID, user ID, timestamp
- Track assessment readiness validation failures (how many attempts fail because assessment is not ready?)
- Monitor for orphaned submissions (should be zero if feature is working correctly)
- Alert if foreign key constraint violations occur (indicates data integrity issue)
- Track submission creation latency (should be fast; slow creation might indicate database issue)

### Support / admin considerations

- Support team can query submission-assessment relationship to diagnose mislinked submissions
- Support can manually move submissions if teacher request is legitimate
- Support should be able to verify assessment state and permission context when troubleshooting
- No special support considerations for V1 (linking is automatic and straightforward)

### Audit trail requirements

- Record submission creation event with assessment ID, timestamp, user ID, workspace ID
- Record submission move event with old assessment ID, new assessment ID, timestamp, user ID
- Audit trail must be queryable by assessment owner
- Audit trail should be immutable and tamper-evident

## 13. Acceptance criteria

1. When a submission is created from an assessment upload context, the submission's assessment_id is automatically populated with the source assessment's ID and cannot be null.

2. Before accepting a submission, the system validates that the target assessment exists and is in "ready" state. If not, the submission upload is rejected with a clear error message.

3. A submission can only belong to one assessment at any given time. Attempting to link a submission to multiple assessments is prevented.

4. Submissions can only be linked to assessments within the same workspace. Cross-workspace linking is rejected.

5. The assessment name and ID are prominently displayed during upload so the teacher can confirm they are uploading to the correct assessment.

6. A teacher can move a submission to a different assessment using the submission detail view or marks list, provided the destination assessment is in "ready" state.

7. When a submission is moved to a different assessment, the move is recorded in the audit trail with timestamp, user ID, old assessment ID, and new assessment ID.

8. If a teacher's access to an assessment is revoked, they cannot create new submissions linked to that assessment.

9. A foreign key constraint in the database ensures that assessment_id always references a valid assessment ID. Orphaned submissions cannot exist.

10. Submissions remain linked to an assessment even if the assessment transitions to archived state (no automatic unlinking).

## 14. QA scenarios

### Happy path

- Teacher uploads submission from assessment detail page
- Submission is automatically linked to the correct assessment
- Teacher sees assessment confirmation message
- Submission appears in assessment's submission list
- Submission is marked and feedback is generated against the correct assessment context

### Edge cases

- Teacher opens assessment detail page, then clicks upload, but assessment transitions to draft before upload completes
  - Expected: Submission creation should fail with appropriate error message
- Teacher uploads submission to Assessment A, then notices the mistake and moves it to Assessment B
  - Expected: Submission is re-linked to Assessment B; audit trail records both links
- Teacher uploads multiple submissions in a batch to the same assessment
  - Expected: All submissions are linked to the same assessment; no race condition or partial linking
- Teacher attempts to upload to an assessment in a different workspace
  - Expected: Permission check blocks upload with clear error message

### Permission / security checks

- Unauthenticated user cannot create submissions (remains on login page)
- Teacher with view-only access cannot create submissions to an assessment
- Teacher in workspace A cannot link submissions to assessments in workspace B
- If assessment is deleted after teacher clicks upload button but before submission is created, upload should fail gracefully

### Failure / recovery checks

- Assessment status changes to "draft" during upload
  - Expected: Submission creation fails; teacher is shown error and can retry after assessment is returned to "ready"
- Network failure during submission creation
  - Expected: Submission is either fully created with assessment_id or fully rolled back; no partial state
- Concurrent uploads to the same assessment
  - Expected: Both submissions are linked to the correct assessment without race conditions
- Teacher moves submission to same assessment it is already linked to
  - Expected: Operation is a no-op; no unnecessary audit log entry (or entry is marked as no-op)

## 15. Open questions

- **Deleted assessments**: If an assessment is deleted, should linked submissions be soft-linked (kept with deleted assessment reference) or should they be moved to a holding area? Requires product decision.
- **Unlinking submissions**: Should teachers be able to unlink a submission from an assessment (move to a "Submissions" workspace or "Inbox")? Or must every submission always belong to an assessment? Assuming every submission must belong to an assessment in V1.
- **Assessment readiness in URL**: If teacher bookmarks an upload URL for a specific assessment, what happens if the assessment transitions to draft? Should upload form refuse the link, or warn the teacher? Assuming refuse with clear error.
- **Batch move**: Should there be a feature to move multiple submissions to a different assessment in one operation? Assuming no for V1; single-submission moves only.
- **Cascading deletes**: If an assessment is deleted, should all linked submissions be deleted as well? Or should they remain as linked-to-deleted-assessment? Assuming they remain; no cascading delete.

## 16. Final implementation brief

**Objective**: Establish and enforce a reliable, immutable, validated one-to-many relationship between assessments and submissions, ensuring all submissions belong to the correct assessment and are only created when the assessment is ready.

**Core deliverables**:

1. Automatic assessment_id population when submission is created from assessment context
2. Pre-creation validation that assessment is in "ready" state
3. Database foreign key constraint enforcing assessment_id referential integrity
4. Workspace isolation (submissions cannot be linked to assessments in other workspaces)
5. Visual confirmation of assessment context at upload time
6. Move submission functionality (re-link to different assessment)
7. Audit trail for all link creation and move events
8. Permission validation ensuring teacher can link to target assessment

**Success criteria**: All submissions are linked to the correct assessment at creation time, assessment readiness is validated before linking, submissions cannot be orphaned or mislinked, and the relationship is immutable unless the teacher explicitly chooses to move the submission.

---

**Stage**: Submission Intake (Stage 4)
**Timeline**: High priority baseline feature
**Dependencies**: Stage 1 (database schema), Stage 3 (assessment ready state), feature 01-02 (upload entry and form)
**Owned by**: Marking.ai Product team

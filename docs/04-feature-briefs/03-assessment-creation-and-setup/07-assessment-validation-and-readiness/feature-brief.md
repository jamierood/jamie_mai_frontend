# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Assessment Validation and Readiness |
| Parent stage | Stage 3: Assessment Creation and Setup |
| Sub-stage | 07-assessment-validation-and-readiness |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

A validation and readiness check that confirms an assessment is complete and correctly structured before moving to submission intake and marking. Includes completeness checks (all required fields filled), question validation (extracted, edited, confirmed), question consistency (marks match total), marking criteria validation (all questions have criteria), and readiness reporting.

When an assessment passes all validation checks, it is marked as "ready" and can accept student submissions. If validation fails, teachers see clear feedback about what needs fixing.

### Why are we building it?

The assessment creation workflow has many steps and many opportunities for incomplete data. Without formal validation, assessments can proceed to marking when missing critical information (marking criteria, questions, marks). This leads to incorrect marking, marking disputes, wasted effort, and data integrity loss.

A formal validation step acts as a quality gate, ensuring only complete and consistent assessments proceed to marking.

### Primary user

Teachers finalising assessments before students submit work.

### Secondary users

Product system ensuring data integrity, teachers fixing validation errors.

## 3. Problem to solve

### User problem

- Teachers unsure if assessment is complete and ready
- Marking fails or produces poor results due to incomplete structure
- No clear guidance on what's missing or how to fix it
- Teachers must manually check multiple screens to verify completeness

### User outcome

- Teachers see clear "ready to mark" status or list of issues to fix
- Validation provides specific, actionable feedback
- Teachers see at a glance what's complete and what's incomplete
- Once assessment passes validation, teachers have confidence it's ready
- Remediation is straightforward

### Business / product outcome

- Fewer marking errors due to incomplete assessment data
- Reduced support burden
- Higher data quality and consistency
- Faster assessment completion
- Better user satisfaction

## 4. Product context

### Where this sits in the workflow

Assessment validation and readiness is the final step in Stage 3. It comes after all other features (entry points, metadata, processing, question extraction, question editing, marking guide capture). Once validation passes, assessment is marked "ready" and can proceed to Stage 4: Submission Intake.

### Dependencies

- Feature 02: Assessment Metadata (validates metadata completeness)
- Feature 04: Question Extraction (validates questions)
- Feature 06: Question Editing (teacher must confirm edited questions)
- Feature 05: Marking Guide Capture (validates criteria)
- All features in Stage 3

### Related product areas

- Submission intake (Stage 4) cannot proceed until "ready"
- AI marking pipeline (Stage 5) receives only "ready" assessments
- Assessment management (Stage 6)

## 5. Scope

### In scope

- Validation checks for metadata (title, subject, year level, total marks, description)
- Validation checks for questions (all present, numbered consistently, have marks)
- Validation checks for question marks (sum equals total_marks, all positive)
- Validation checks for marking criteria (all questions have criteria)
- Validation checks for criteria marks (sum equals question marks)
- Validation checks for document uploads
- Validation checks for hierarchy consistency
- Readiness status enum (draft, processing, review, ready, archived)
- Readiness report / summary
- Validation result display (errors, warnings, successes)
- Clear remediation guidance
- Transition to "ready" state
- Validation re-run capability
- Readiness dashboard or summary view

### Out of scope

- Content validation (checking if question text is too vague)
- Best-practice checking (suggesting if marks are evenly distributed)
- Marking quality pre-checks
- Automatic fixing of errors
- Rollback from ready state
- Validation history or audit log

### V1 product decisions

- Validation is synchronous (completes in <2 seconds)
- Triggered by explicit button click
- Validation checks are strict; no warnings, only hard errors
- Assessment cannot be marked ready if any check fails
- Validation errors presented with clear guidance
- Once "ready", assessment can still be edited
- No validation history in V1

## 6. User stories

- As a teacher, I can see summary of assessment completeness before marking
- As a teacher, I can click button to validate assessment
- As a teacher, I see clear feedback: either "Ready to mark" or list of issues
- As a teacher, if validation fails, I see specific guidance
- As a teacher, I can click on error to jump to part needing fix
- As a teacher, after fixing issues, I can re-validate to confirm resolution
- As a teacher, once marked "ready", I can accept student submissions
- As the system, I ensure only valid, complete assessments proceed to marking

## 7. Functional requirements

### Core behaviour

- **Validation Check**: Teacher clicks "Validate" or "Mark as Ready". System performs all checks synchronously.
- **Validation Results**: System displays result (pass/fail) with summary.
- **Error Report**: If fails, detailed report lists all errors with specific guidance.
- **Error Navigation**: Errors include links/buttons to jump to relevant section.
- **Success State**: If passes, assessment transitioned to "ready". Teacher sees confirmation.
- **Status Visibility**: Readiness status prominently displayed (draft, processing, review, ready, archived).
- **Validation Checks**:
  - Metadata: title, subject, year level, total marks present and valid
  - Questions: at least one exists, all have text and marks, marks sum to total_marks
  - Hierarchy: sub-questions have correct parent-child links
  - Marking criteria: all questions have at least one criterion, criteria marks sum to question marks
  - Documents: at least one uploaded and processed
  - No duplicate question numbers (or allowed with parent tracking)
- **Severity Levels**: Errors block readiness; warnings advisory (future enhancement)
- **Re-validation**: Teacher can edit and re-run validation.

### Rules and constraints

- All validation checks must pass before marking ready
- Assessment cannot accept submissions until marked ready
- Only authenticated creator can validate/mark ready
- Validation must complete within 2 seconds
- Validation results not persisted (re-run each time)
- Validation checks comprehensive enough to catch common issues
- Validation errors specific and actionable
- Once ready, assessment can still be edited (no lock)

### Status / lifecycle behaviour

- **Draft**: Just created, no validation attempted
- **Processing**: Documents being processed, validation may be incomplete
- **Review**: Setup completed, ready for validation
- **Ready**: Validation passed, can accept submissions
- **In Progress**: Submissions being marked (editing still allowed)
- **Archived**: No longer active

## 8. Data and system implications

### Core entities involved

- Assessment (status field tracks readiness state)
- Assessment_questions (all questions)
- Assessment_metadata (title, subject, etc.)
- Marking_criteria (per-question criteria)
- Assessment_documents (uploaded documents)
- Validation_results (could store for audit—future)

### Data inputs

- Assessment metadata
- Questions (text, marks, numbers)
- Marking criteria (text, mark allocations)
- Documents (upload status)

### Data outputs

- Assessment status updated to "ready"
- Validation report (errors, warnings, summary)
- Readiness timestamp

### Schema / backend implications

- Assessment table needs `status` column with enum: draft, processing, review, ready, in_progress, archived
- Assessment table may have `marked_ready_at` timestamp
- Validation results could be stored in separate table for auditing (future)

### Permissions / access rules

- Only creator can mark assessment as ready
- Workspace members (future) may have view/comment
- AI marking system can access only "ready" assessments

### Privacy / security considerations

- Validation results may contain sensitive content
- Visible only to creator
- No sensitive data exposed in error messages

## 9. Edge cases and failure modes

- **Zero questions**: Validation fails with clear message
- **Zero criteria**: Questions exist, no criteria; validation fails with guidance
- **Mark mismatch**: Sum 47, total 50; fails with specific numbers
- **Duplicate question numbers**: May flag as warning or error (decide per hierarchy)
- **Validation timeout**: >2 seconds; fails gracefully, message to retry
- **Partial document processing**: One succeeded, one failed; pass if at least one succeeded
- **Teacher edits after validation**: Validates from fresh state on next run
- **Very large assessment**: 100+ questions; completes but optimise if needed
- **Concurrent validations**: Two clicks rapidly; second request queued/ignored

## 10. Screen impact

### New screens required

- Validation report / readiness screen
- Readiness summary dashboard or widget

### Existing screens impacted

- Assessment detail page (shows status, "Mark as Ready" button, link to report)
- Assessment list (may show status as column/badge)
- Submission intake page (only ready assessments)

### New UI states introduced

- Validation in progress (loading spinner)
- Validation passed (success state)
- Validation failed (error state, list of issues)
- Readiness status badge

### Screen briefs to create or update

- **05-assessment-screens/11-validation-and-readiness** (validation report)
- **05-assessment-screens/03-assessment-detail** (update with status and button)

## 11. Component implementation notes

### Likely reusable patterns

- Alert / notification component
- Data table or list component for errors
- Button component
- Loading spinner
- Badge or status indicator
- Error/warning icons with text
- Link or navigation to error location

### Implementation considerations

- **Validation logic**: Service function callable from multiple places
- **Specific error messages**: Each failure has specific, actionable message
- **Error prioritisation**: Most critical errors first
- **Navigation**: Errors include links to jump to relevant section
- **Caching**: Could cache results briefly, but re-run on edit
- **Async**: Could be async for performance (V1 assumes synchronous)

## 12. Observability and supportability

### Logging / monitoring needs

- Log validation events (when, results, pass/fail)
- Track failure reasons (which checks most fail)
- Monitor re-validation frequency
- Alert if high percentage fail

### Support / admin considerations

- Support team can view validation results
- Logs help diagnose issues
- If validation too strict/lenient, logs identify needed adjustments

### Audit trail requirements

- Validation result timestamp
- Pass or fail
- Specific errors
- When marked ready

## 13. Acceptance criteria

1. Teacher can click "Validate Assessment" or "Mark as Ready" button from assessment detail.

2. Validation completes within 2 seconds with pass or fail report.

3. If passes, assessment transitioned to "ready" with success message.

4. If fails, report shows specific errors, not generic messages (e.g., "Question 3 has no marks allocated").

5. Each error includes link/button to navigate to relevant part of assessment.

6. Validation checks include: metadata completeness, question presence/marks, criteria presence, document upload, mark alignment.

7. Assessment status displayed prominently (draft, ready, etc.).

8. Teacher can edit and re-run validation to check if issues fixed.

9. System prevents submission intake from proceeding with assessments not marked "ready".

10. All validation checks comprehensive enough to catch common errors.

## 14. QA scenarios

### Happy path

- Teacher opens assessment detail
- Completed all setup steps
- Clicks "Mark as Ready"
- Validation runs and passes
- Status changes to "ready"
- Confirmation shown
- Can now accept student submissions

### Edge cases

- Teacher clicks validate before completing steps; fails with errors
- Teacher fixes one error (adds marks to question 3)
- Re-validates; previous error resolved but new one appears (criteria missing)
- Teacher fixes all and re-validates; passes

### Permission / security checks

- Only creator can mark ready

### Failure / recovery checks

- Validation fails unexpectedly; generic error shown, can retry
- Network failure; handled gracefully
- Navigates away during validation; cancelled or completes in background

## 15. Open questions

- **Partial document processing**: If one document succeeds, one fails, pass or fail? Assuming pass if at least one succeeded.
- **Duplicate question numbers**: Flag as error? Assuming yes (unless parent-child tracked).
- **Warnings vs. errors**: Should exist? Assuming all checks are errors for V1.
- **Post-ready editing**: Can teacher edit after marking ready? Assuming yes (no lock), but recommend re-validation.
- **Validation history**: Keep history of runs? Assuming no for V1.
- **Strict vs. lenient**: Permissive or strict? Assuming strict for V1.

## 16. Final implementation brief

**Objective**: Implement comprehensive validation gate confirming assessments complete and correctly structured before proceeding to submission intake and marking.

**Core deliverables**:

1. Validation check logic
2. Validation result reporting
3. Error navigation and remediation guidance
4. Assessment status tracking
5. Readiness status display
6. Integration with submission intake
7. Validation re-run capability

**Success criteria**: Teachers understand exactly what needs fixing, validation catches all common errors, only genuinely complete assessments proceed to marking.

---

**Stage**: Assessment Creation and Setup (Stage 3)
**Timeline**: High priority
**Dependencies**: All features in Stage 3 (features 01–06)
**Owned by**: Marking.ai Product team

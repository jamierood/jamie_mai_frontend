# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Submission Entry Points |
| Parent stage | Stage 4: Submission Intake |
| Sub-stage | 01-submission-entry-points |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The entry points and workflows that allow teachers to begin uploading student submissions into an assessment. This covers all the ways a teacher can start the submission upload process:

- Assessment detail page: "Upload Submissions" or "Add Submissions" button (primary entry point)
- Submissions tab: "Upload Submissions" button for adding more submissions after initial batch
- Bulk action: A dedicated bulk upload button or wizard
- Navigation from assessment list (context-aware upload)
- Keyboard shortcut for power users (future enhancement)

Each entry point leads to the same submission upload flow, which attaches submissions to a specific, ready-state assessment.

### Why are we building it?

Teachers must be able to easily add student submissions to an assessment after the assessment is created and ready. If entry points are unclear or hidden, teachers will struggle to upload work and may abandon the marking workflow. This is a critical step in the student marking pipeline and must feel obvious and frictionless.

### Primary user

Individual teachers uploading student submissions for marking.

### Secondary users

School administrators and workspace managers monitoring submission upload activity. Teachers uploading on behalf of others (delegated submission intake).

## 3. Problem to solve

### User problem

- Teachers don't know where to start uploading submissions after an assessment is ready
- Entry points are not obvious or are buried in the assessment detail interface
- The workflow requires too many navigations or clicks to reach the upload form
- It is unclear which assessment submissions are being uploaded to

### User outcome

- Teachers can see an obvious "Upload Submissions" button or similar affordance on the assessment detail page
- Multiple entry points make the workflow discoverable from different contexts
- Clicking any entry point immediately shows the upload form with the correct assessment already selected
- Teachers feel confident that submissions are being uploaded to the right assessment

### Business / product outcome

- Reduced friction in submission upload, a critical workflow stage
- Increased likelihood of successful submission intake
- Clear signalling to teachers that the product supports submission upload workflows
- Faster time from assessment ready to first markings (reduces time to marking)

## 4. Product context

### Where this sits in the workflow

This is the entry point to Stage 4: Submission Intake. It is the second major stage in the marking workflow pipeline, following assessment creation and setup (Stage 3). Without clear entry points, teachers cannot proceed to submission upload, file validation, or any downstream marking functionality.

### Dependencies

- Stage 1: Platform Foundations (file storage, job queuing)
- Stage 2: Authentication and Workspace Setup (teachers must be authenticated)
- Stage 3: Assessment Creation and Setup (assessment must exist and be in "ready" state)
- 02-upload-form-ux (the upload form teachers navigate to)
- 07-upload-state-feedback (state display after upload begins)

### Related product areas

- Assessment detail page (Stage 6)
- Assessment list and management (Stage 6)
- Submissions list and management (Stage 4, feature 07)
- Student identity and class management (Stage 8)

## 5. Scope

### In scope

- Primary "Upload Submissions" button placement on assessment detail page
- Submissions tab entry point (for adding more submissions after initial upload)
- Bulk upload button or wizard entry point (if assessment has no submissions yet)
- Context-aware pre-population of assessment ID/reference
- Navigation to the submission upload form (feature 02)
- Visibility rules (button only visible when assessment is in "ready" state)
- Loading and error states during navigation to upload form
- Confirmation that upload form is ready to use

### Out of scope

- The upload form itself (feature 02)
- File validation or processing (feature 03)
- Student identity entry (feature 05)
- Bulk splitting or page handling (feature 06)
- Progress tracking during upload (feature 07)
- Assessment state transitions or readiness checks (Stage 3)

### V1 product decisions

- Primary entry point is assessment detail page "Upload Submissions" button
- Submissions tab is available for adding more submissions after initial batch
- Bulk upload button is displayed when no submissions exist yet
- Assessment ID is pre-selected automatically when entering upload form from assessment context
- Button is only visible when assessment status is "ready"
- Keyboard shortcuts are not in V1 (future enhancement)
- No template-based submission workflows in V1 (future)

## 6. User stories

- As a teacher, I can see an "Upload Submissions" button on the assessment detail page
- As a teacher, I can click the button and immediately see the upload form with my assessment pre-selected
- As a teacher, I can access the upload form from the Submissions tab to add more submissions after an initial batch
- As a teacher, I can see a bulk upload option when the assessment has no submissions yet
- As a teacher, I expect the upload entry point to be obvious and always available once my assessment is ready
- As a teacher, I can return to the assessment detail page after uploading submissions
- As a teacher, I understand which assessment my submissions are being uploaded to at all times

## 7. Functional requirements

### Core behaviour

- **Assessment Detail Button**: A prominent "Upload Submissions" button is visible on the assessment detail page when the assessment status is "ready". Clicking it opens the submission upload form with the assessment pre-selected.
- **Submissions Tab**: A "Submissions" tab on the assessment detail page contains an "Upload Submissions" or "Add Submissions" button. Clicking it opens the upload form with the assessment context.
- **Bulk Upload Button**: When an assessment has no submissions yet, a prominent call-to-action like "Start by uploading submissions" or a bulk upload button is displayed. Clicking it opens the upload form.
- **Assessment Pre-selection**: The assessment ID or reference is automatically pre-selected in the upload form, so teachers do not need to manually choose which assessment to upload to.
- **State Visibility**: The "Upload Submissions" button is only visible when the assessment status is "ready" (not in draft, archived, or other states).
- **Navigation**: After clicking any entry point, the teacher is immediately navigated to the submission upload form (feature 02) with the assessment context loaded.
- **Return Navigation**: After completing or cancelling the upload form, the teacher is returned to the assessment detail page or submission list.

### Rules and constraints

- Upload submission buttons are only visible when assessment status is "ready"
- Assessment ID must be pre-selected in the upload form (no manual selection required)
- All authenticated teachers can upload submissions to assessments they own or have been granted access to
- Entry points must be discoverable without scrolling (if possible) on mobile and desktop
- The button text should clearly indicate the action (e.g., "Upload Submissions" not "Import" or "Add Files")
- Upload entry points must remain consistent across different assessment view states

### Status / lifecycle behaviour

- **Assessment Draft**: No upload button is visible; assessment is not ready for submissions
- **Assessment Ready**: Upload button(s) become visible; teacher can click to upload
- **Upload Initiated**: Teacher clicks entry point and is navigated to upload form
- **Submissions Exist**: More upload buttons remain available for adding additional submissions
- **Assessment Archived**: Upload button may be hidden (teacher cannot add new submissions to archived assessments)

## 8. Data and system implications

### Core entities involved

- Assessment (must be in "ready" state)
- Submission (new records will be created via upload form)
- Teacher / User (must own or have access to assessment)
- Workspace (submission belongs to same workspace as assessment)

### Data inputs

- Triggered by user action (click on entry point)
- Assessment ID from page context (pre-selected)
- User ID from authenticated session
- Workspace ID from user context

### Data outputs

- No data created at this stage; entry point only navigates to upload form
- Upload form will create submission records (handled by feature 02+)

### Schema / backend implications

- Assessment table must include "status" field to control button visibility
- Assessment detail page must load assessment status for button conditional rendering
- No schema changes required; existing assessment and user models are sufficient

### Permissions / access rules

- Only authenticated teachers can see upload entry points
- Teachers can only upload to assessments they own or have been explicitly granted access to
- Upload button visibility is based on assessment ownership and status
- Workspace context determines which assessments the teacher can upload to

### Privacy / security considerations

- Assessment ID is visible in the UI and should not be considered sensitive
- Upload entry points do not expose student data yet (students are added during upload)
- Teachers cannot upload to assessments they do not have access to (permission check happens when upload form loads)
- Assessment context is tied to the authenticated user's workspace

## 9. Edge cases and failure modes

- **Assessment status changed**: If assessment transitions from "ready" to another state while teacher is viewing the detail page, button should disappear (requires real-time state sync or page refresh)
- **Teacher loses permission**: If teacher's access to the assessment is revoked while viewing the page, button should disappear and upload form should reject the submission
- **Assessment deleted**: If assessment is deleted after teacher clicks upload button, form should show appropriate error
- **Rapid button clicks**: Multiple clicks on "Upload Submissions" should not open multiple upload form instances; debouncing or modal state prevents this
- **Navigation back**: If teacher navigates away from upload form without submitting, assessment context should be preserved if they return via entry point
- **Mobile viewport**: Entry points may need to be repositioned or consolidated on smaller screens to remain discoverable
- **Workspace mismatch**: If teacher somehow accesses assessment from different workspace context, permission layer should block access

## 10. Screen impact

### New screens required

- None (uses existing assessment detail page)

### Existing screens impacted

- Assessment detail page (add "Upload Submissions" button, update with submissions tab)
- Submissions list / tab (add "Upload Submissions" or "Add Submissions" button)
- Navigation/breadcrumbs (may need to show submission upload context)
- Submission upload form (feature 02)—user is navigated here after clicking entry point

### New UI states introduced

- Assessment detail page with "Upload Submissions" button
- Submissions tab with "Upload Submissions" button
- Ready assessment state with visible upload affordances
- Loading state when navigating to upload form
- Empty state showing "Start uploading submissions" call-to-action

### Screen briefs to create or update

- **05-submission-intake-screens/01-assessment-detail** (add "Upload Submissions" button, update with Submissions tab)
- **05-submission-intake-screens/02-submissions-list** (add "Upload Submissions" button, empty state)
- **05-submission-intake-screens/03-upload-form** (entry point from assessment context)

## 11. Component implementation notes

### Likely reusable patterns

- Button component (Untitled UI) for "Upload Submissions" call-to-action
- Tab component (Untitled UI) for Submissions tab
- Empty state component for zero-submissions state
- Modal or drawer component (if using modal for upload, reuse from design system)
- Icon component (upload icon, plus icon)
- Badge or status indicator (assessment status "ready")

### Implementation considerations

- Use a shared "Navigate to Upload Form" action or hook to avoid duplication across entry points
- Debounce click handlers to prevent multiple form instances opening
- Pre-populate assessment context in the upload form via URL parameters or state
- Conditionally render upload button based on assessment.status === "ready"
- Handle permission checks gracefully; if user loses access, show appropriate message instead of blank button
- Use optimistic rendering (show button immediately) with server-side permission validation
- Consider mobile layout: entry points may be consolidated into a single action menu on small screens

## 12. Observability and supportability

### Logging / monitoring needs

- Log each submission upload initiation with user ID, assessment ID, timestamp
- Track which entry point is most commonly used (detail page button vs. submissions tab vs. bulk button)
- Monitor how many teachers attempt uploads vs. complete them (funnel metric)
- Track permission errors or access denials during upload initiation
- Alert if upload entry point page load time exceeds expected threshold

### Support / admin considerations

- Support team can view upload initiation logs to diagnose issues
- Support can manually verify assessment status if button visibility issues are reported
- No special support considerations for V1 (simple navigation pattern)

### Audit trail requirements

- Log upload initiation event with timestamp, user ID, assessment ID
- Record which entry point was used to start the upload
- Note: Detailed submission data logging happens in features 02-07

## 13. Acceptance criteria

1. An "Upload Submissions" button is visible and prominent on the assessment detail page when the assessment status is "ready".

2. Clicking the "Upload Submissions" button on the assessment detail page navigates to the submission upload form within 1 second, with the assessment pre-selected and visible.

3. A Submissions tab is visible on the assessment detail page, and an "Upload Submissions" or "Add Submissions" button within that tab functions identically to the main detail page button.

4. When an assessment has zero submissions, a prominent call-to-action (e.g., "Start by uploading submissions" or a bulk upload button) is displayed and accessible.

5. The upload entry point button is only visible when the assessment status is "ready" (not visible in draft, archived, or other states).

6. The assessment ID is pre-selected in the upload form when navigated to from an entry point; teachers do not need to manually choose an assessment.

7. If a teacher's access to the assessment is revoked while they are viewing the detail page, the upload button disappears and the upload form rejects any submissions.

8. Rapid clicking on the "Upload Submissions" button does not result in multiple upload form instances opening.

9. Teachers can navigate away from the upload form and return to the assessment detail page without losing context.

10. On mobile viewports, upload entry points remain discoverable and do not require excessive scrolling to find.

## 14. QA scenarios

### Happy path

- Teacher navigates to assessment detail page for a "ready" assessment
- Teacher sees "Upload Submissions" button
- Teacher clicks the button
- Upload form opens with assessment pre-selected
- Teacher sees submission upload interface

### Edge cases

- Teacher uses Submissions tab entry point instead of detail page button
- Teacher navigates to assessment detail page for a "draft" assessment (no button visible)
- Teacher clicks upload button, then another user deletes the assessment
- Teacher views assessment on mobile device (button layout/position)
- Teacher returns to assessment detail page after cancelling upload form

### Permission / security checks

- Unauthenticated user cannot see "Upload Submissions" button (remains on login page)
- Teacher can only see button for assessments in their workspace
- Teacher with view-only access cannot see upload button (only edit/owner access)
- If permissions are revoked after page load, button should disappear or form should reject upload

### Failure / recovery checks

- If assessment status changes to "draft" after page load, button should be hidden or disabled
- If navigation to upload form fails, user sees error message and remains on assessment detail page
- If session expires, user is redirected to login; assessment context is lost
- If assessment is deleted while teacher views detail page, appropriate message is shown

## 15. Open questions

- **Assessment status transitions**: How should the UI respond if assessment transitions from "ready" to another state while the teacher is viewing the detail page? Should the button disappear immediately (requires real-time state sync)?
- **Mobile layout**: Should upload entry points be consolidated into a single action menu on mobile, or should all buttons remain visible?
- **Multiple uploads**: Should teachers be able to upload submissions to the same assessment multiple times, or is a single "upload session" expected? Assuming multiple uploads are supported.
- **Bulk vs. single**: Should there be separate entry points for uploading a single file vs. multiple files, or is one unified form preferred? Assuming unified form.
- **Assessment context in URL**: Should the assessment ID be passed as a URL parameter, state, or context? Assuming URL parameter for shareable/bookmarkable context.
- **Keyboard shortcuts**: Should there be a keyboard shortcut to jump to the upload form? Assuming no for V1, add in future.

## 16. Final implementation brief

**Objective**: Provide clear, obvious entry points for teachers to start uploading student submissions to a ready assessment, with automatic assessment context pre-selection.

**Core deliverables**:

1. "Upload Submissions" button on assessment detail page (visible only when status === "ready")
2. "Upload Submissions" button in Submissions tab
3. Bulk upload call-to-action for zero-submissions state
4. Assessment ID auto-selection in upload form (via URL parameter or state)
5. Permission validation to ensure teacher can upload to selected assessment
6. Debouncing to prevent multiple form instances
7. Mobile-responsive layout for entry point visibility
8. Clear error messaging if assessment context is lost

**Success criteria**: Teachers can start submission upload from assessment detail page in one click, the assessment context is automatically correct, and entry points are visible and obvious when appropriate.

---

**Stage**: Submission Intake (Stage 4)
**Timeline**: High priority baseline feature
**Dependencies**: Stage 1 (foundations), Stage 3 (assessment ready state), feature 02 (upload form)
**Owned by**: Marking.ai Product team

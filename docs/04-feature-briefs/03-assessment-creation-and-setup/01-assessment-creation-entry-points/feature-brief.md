# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Assessment Creation Entry Points |
| Parent stage | Stage 3: Assessment Creation and Setup |
| Sub-stage | 01-assessment-creation-entry-points |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The entry points and workflows that allow teachers to initiate a new assessment. This covers all the ways a teacher can start the assessment creation process:

- Dashboard "Create Assessment" button (prominent call-to-action)
- Empty state card on the dashboard when no assessments exist
- Navigation menu action
- Quick-create modal or wizard launch
- Keyboard shortcut (future enhancement)

Each entry point leads to the same assessment creation flow, which establishes a new assessment record in draft state.

### Why are we building it?

Teachers need an obvious, fast way to start the assessment creation process. If entry points are unclear or buried in the UI, teachers will struggle to find the workflow and may abandon the product. This is the first major action a teacher takes after onboarding, so it must feel natural and effortless.

### Primary user

Individual teachers creating a new assessment.

### Secondary users

School administrators and workspace managers monitoring assessment creation activity.

## 3. Problem to solve

### User problem

- Teachers don't know where to start creating a new assessment
- Entry points are not obvious or consistently placed
- Creating an assessment requires too many clicks or navigation steps
- The workflow is not discoverable or intuitive

### User outcome

- Teachers can start creating an assessment from multiple obvious entry points on the dashboard
- The flow is immediate—clicking a button creates an assessment and launches the setup wizard
- Teachers feel confident and in control at the start of the workflow
- The action is discoverable and feels natural

### Business / product outcome

- Reduced friction in the first critical workflow teachers encounter
- Increased likelihood of successful assessment creation
- Clear signal to teachers about the product's core capability
- Faster time to first assessment (reduces time to value)

## 4. Product context

### Where this sits in the workflow

This is the entry point to Stage 3: Assessment Creation and Setup. It is the first step in the marking workflow pipeline. Without a clear entry point, teachers cannot proceed to assessment metadata, document upload, or any downstream marking functionality.

### Dependencies

- Stage 1: Platform Foundations (environment, authentication, core data model)
- Stage 2: Authentication and Workspace Setup (teachers must be authenticated and have a workspace)
- 02-assessment-metadata (assessment metadata form)
- 03-assessment-processing (backend job handling)

### Related product areas

- Dashboard and navigation layout (Stage 2)
- Assessment list and management (Stage 6)
- Workspace and class management (Stage 8)

## 5. Scope

### In scope

- Primary "Create Assessment" button placement on dashboard
- Empty state card design and interaction (for teachers with no assessments)
- Navigation menu option to create assessment
- Assessment creation modal or wizard launch flow
- Immediate creation of assessment record in draft state
- Transition from entry point to assessment metadata form
- Loading and error states during assessment creation
- Confirmation that assessment has been created

### Out of scope

- The assessment metadata form itself (feature 02)
- Document upload flow (feature 03)
- Question extraction and structuring (feature 04)
- Assessment editing after initial creation (feature 06)
- Bulk assessment import or templates (future enhancement)
- Assessment duplication or cloning (future enhancement)

### V1 product decisions

- Assessment creation creates a draft record immediately (no modal form barriers)
- Primary entry point is prominent dashboard button
- Empty state card appears only when no assessments exist
- Navigation menu item is always visible
- Keyboard shortcuts are not in V1 (future)
- No template selection in V1 (future enhancement)
- Single assessment creation per action (bulk import is future)

## 6. User stories

- As a teacher, I can see a prominent "Create Assessment" button on the dashboard
- As a teacher viewing an empty dashboard, I see a helpful empty state card with a call-to-action to create my first assessment
- As a teacher, I can click the navigation menu and find an option to create a new assessment
- As a teacher, I can click "Create Assessment" from anywhere and immediately start the assessment metadata form
- As a teacher, I see confirmation that my assessment has been created and am ready to proceed
- As a teacher, I can navigate away from assessment creation at any point and return to the dashboard
- As a teacher, I expect the creation flow to be fast and obvious (no unnecessary steps)

## 7. Functional requirements

### Core behaviour

- **Dashboard Button**: Prominent "Create Assessment" button is always visible on the dashboard. Clicking it creates a new draft assessment and navigates to the metadata form.
- **Empty State Card**: When a teacher has no assessments, an empty state card is displayed with a headline, description, and "Create Your First Assessment" button. Clicking the button creates an assessment and launches the metadata form.
- **Navigation Menu**: A "Create Assessment" or "New Assessment" option is available in the main navigation menu or user menu. Clicking it creates an assessment and navigates to the metadata form.
- **Immediate Creation**: Clicking any entry point creates the assessment record synchronously (no async delay). The assessment is in draft state and ready for metadata entry.
- **Transition to Metadata**: After assessment creation, the user is immediately navigated to the assessment metadata form (feature 02).
- **Success Indication**: The UI clearly indicates the assessment has been created (page title, breadcrumb, or confirmation message).
- **Cancellation**: Users can cancel at any point and return to the dashboard without losing the draft assessment (assessment persists in draft state).

### Rules and constraints

- Assessment creation must be synchronous and fast (under 500ms including database insert)
- All teachers must have equal access to create assessments (no role restrictions in V1)
- Each assessment must have a globally unique ID generated at creation time
- Draft assessments are always editable by the creating teacher
- Empty state card appears only when assessment count is 0
- Navigation menu entry point is always visible (not conditional)
- Dashboard button must have sufficient contrast and size to be discoverable

### Status / lifecycle behaviour

- **Pre-Creation**: Teacher is on dashboard or navigating within the app
- **Creation Triggered**: Teacher clicks entry point (button, empty state card, or menu)
- **Draft State**: Assessment is created in draft state, not yet ready for submissions
- **Metadata Entry**: Teacher is navigated to the metadata form to fill in assessment details
- **Ongoing**: Assessment remains in draft until all required setup steps are complete (feature 07)

## 8. Data and system implications

### Core entities involved

- Assessment (new record created)
- Teacher / User (creator, owner of assessment)
- Workspace (assessment belongs to workspace)
- Assessment creation event (audit trail)

### Data inputs

- Triggered by user action (click)
- User ID from authenticated session
- Workspace ID from user context

### Data outputs

- New assessment record in database with:
  - `id` (UUID)
  - `created_by` (user ID)
  - `workspace_id` (workspace ID)
  - `status` (draft)
  - `created_at` (timestamp)
  - `updated_at` (timestamp)
  - Null values for all metadata fields (title, subject, etc.)

### Schema / backend implications

- Assessment table must exist with UUID primary key
- Assessment status enum includes "draft" value
- Foreign keys to user and workspace tables
- Timestamps (created_at, updated_at) tracked automatically
- No audit logging required at this stage (will be added in observability feature)

### Permissions / access rules

- Only authenticated teachers can create assessments
- Assessment is automatically owned by the creating teacher
- Creator is initially the only person who can edit the assessment
- Workspace context determines which workspace the assessment belongs to (in multi-workspace scenarios)

### Privacy / security considerations

- Assessment creation is immediate (no data validation delay)
- Draft assessments are not visible to other teachers until explicitly shared
- User cannot create assessments outside their workspace
- Assessment ownership is immutable (cannot be transferred in V1)

## 9. Edge cases and failure modes

- **Database connection failure**: Creation fails, user sees error message, remains on dashboard
- **User loses session during creation**: Rare (synchronous), but if it occurs, assessment may be orphaned; cleanup job handles this
- **Workspace context missing**: Should not occur if authentication is working; validation prevents creation
- **Rapid double-click**: Multiple requests to create may result in duplicate assessments; idempotency key or debounce prevents this
- **Navigation race condition**: User clicks entry point twice before page navigates; second click should be ignored or debounced
- **Empty state not clearing**: If assessment count is 1, empty state card should disappear; requires cache invalidation

## 10. Screen impact

### New screens required

- None (uses existing dashboard)

### Existing screens impacted

- Dashboard (add "Create Assessment" button, update empty state)
- Navigation menu (add "Create Assessment" option)
- Assessment metadata form (feature 02)—user is navigated here after creation

### New UI states introduced

- Empty state card (when no assessments exist)
- Dashboard with "Create Assessment" button
- Navigation menu with assessment creation option
- Loading state during assessment creation (brief, usually imperceptible)

### Screen briefs to create or update

- **05-assessment-screens/01-dashboard** (update with "Create Assessment" button and empty state)
- **05-assessment-screens/02-assessment-metadata** (entry point from creation)

## 11. Component implementation notes

### Likely reusable patterns

- Button component (Untitled UI) for "Create Assessment" CTA
- Empty state component (Untitled UI) for no-assessments state
- Modal or drawer component (if using modal wizard, reuse from design system)
- Loading spinner (reuse from shared UI)
- Navigation menu item (reuse from layout)

### Implementation considerations

- Use a shared "Create Assessment" action (hook or server action) to avoid duplication across entry points
- Debounce click handlers to prevent duplicate submissions
- Use optimistic updates to show assessment immediately while database update completes
- Store the newly created assessment ID in state/URL to guide navigation to metadata form
- Handle error state gracefully with user-friendly messaging

## 12. Observability and supportability

### Logging / monitoring needs

- Log each assessment creation event with user ID, workspace ID, timestamp
- Track how many assessments are created per day (product metric)
- Track which entry point is most commonly used (button vs. empty state vs. menu)
- Monitor creation latency (should be under 500ms)
- Alert if creation failure rate exceeds 0.1%

### Support / admin considerations

- Support team can view assessment creation logs to diagnose issues
- No special support considerations for V1 (simple synchronous operation)
- Orphaned draft assessments (created but abandoned) may be cleaned up periodically

### Audit trail requirements

- Assessment creation event logged with timestamp and creator ID
- Workspace ID recorded for audit purposes
- No modification history needed at this stage (creation is the only event)

## 13. Acceptance criteria

1. A "Create Assessment" button is visible and prominent on the dashboard, regardless of the number of existing assessments.

2. Clicking the "Create Assessment" button creates a new assessment in draft state and navigates to the assessment metadata form within 1 second.

3. When a teacher has zero assessments, an empty state card is displayed with a headline, description, and call-to-action button that functions identically to the main "Create Assessment" button.

4. A "Create Assessment" or "New Assessment" option is available in the navigation menu or user menu and functions identically to the dashboard button.

5. After clicking any entry point, the newly created assessment is immediately accessible and in draft state (visible in the assessment list after navigating away and back).

6. The assessment is automatically associated with the authenticated user as the creator and the current workspace.

7. A teacher can cancel the assessment metadata form after creation and the draft assessment persists (can be edited later).

8. Rapid double-clicking the "Create Assessment" button does not result in duplicate assessments (debouncing or idempotency prevents duplicates).

9. If assessment creation fails (database error, network error), the user sees a clear error message and remains on the dashboard; they can retry.

10. The empty state card disappears immediately after the first assessment is created (no page reload required).

## 14. QA scenarios

### Happy path

- Teacher lands on empty dashboard
- Teacher sees empty state card with "Create Your First Assessment" button
- Teacher clicks the button
- New assessment is created in draft state
- Teacher is navigated to the assessment metadata form
- Teacher fills in metadata
- Assessment progresses through the setup workflow

### Edge cases

- Teacher uses "Create Assessment" button on dashboard with existing assessments
- Teacher uses navigation menu option instead of dashboard button
- Teacher creates multiple assessments in succession
- Teacher closes the browser tab immediately after clicking "Create Assessment"
- Teacher navigates away from the metadata form and returns to dashboard

### Permission / security checks

- Unauthenticated user cannot see "Create Assessment" button (remains on login page)
- User in one workspace cannot create assessments that appear in another workspace
- Teacher can only create assessments they own (creator is immutable)

### Failure / recovery checks

- If database connection fails during creation, user sees error and can retry
- If user loses internet connectivity, error is handled gracefully
- If session expires during creation, user is redirected to login
- Duplicate assessment creation is prevented (no orphaned duplicates)

## 15. Open questions

- **Modal vs. inline navigation**: Should assessment creation launch a modal/drawer or navigate to a new page? Assuming navigation to metadata form for better UX and clarity.
- **Empty state visibility**: Should the empty state card persist if assessments exist? Assuming no—it appears only when count is 0.
- **Rapid creation**: Should users be able to create multiple assessments rapidly (e.g., 5 in a row)? Assuming yes, with debouncing to prevent duplicates.
- **Keyboard shortcuts**: Should there be a keyboard shortcut (e.g., Cmd+Shift+N) to create an assessment? Assuming no for V1, add in future.
- **Assessment duplication**: Should there be a "Duplicate Assessment" option? Assuming no for V1, add as enhancement.
- **Workspace selection**: In future multi-workspace scenarios, should users select a workspace before creating? Assuming no for V1 (single workspace context).

## 16. Final implementation brief

**Objective**: Provide a clear, obvious, and frictionless entry point for teachers to start creating a new assessment from anywhere in the application.

**Core deliverables**:

1. Prominent "Create Assessment" button on the dashboard
2. Empty state card design for zero-assessment scenario
3. Navigation menu option for assessment creation
4. Synchronous assessment creation logic with error handling
5. Debouncing and idempotency to prevent duplicate assessments
6. Smooth navigation from entry point to assessment metadata form
7. Clear error messaging and recovery paths

**Success criteria**: Teachers can start assessment creation in under 2 clicks from the dashboard, the flow feels natural and obvious, and no duplicate assessments are created from rapid interactions.

---

**Stage**: Assessment Creation and Setup (Stage 3)
**Timeline**: High priority baseline feature
**Dependencies**: Stage 1 (foundations), Stage 2 (authentication), feature 02 (metadata form)
**Owned by**: Marking.ai Product team

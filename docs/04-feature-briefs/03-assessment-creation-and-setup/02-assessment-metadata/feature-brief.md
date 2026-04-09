# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Assessment Metadata |
| Parent stage | Stage 3: Assessment Creation and Setup |
| Sub-stage | 02-assessment-metadata |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The metadata form and storage for key information about each assessment including title, subject, year level, curriculum area, total marks, and description. Some fields are required, others optional. All metadata is editable after creation and used for organisation, filtering, AI context, and student-facing outputs.

### Why are we building it?

Teachers need to describe and contextualise each assessment. Metadata helps teachers find assessments later, gives AI marking models critical context, and provides structure for filtering, reporting, and workspace management.

### Primary user

Individual teachers creating and managing assessments.

### Secondary users

School administrators viewing assessment metadata, students viewing assessment information in reports.

## 3. Problem to solve

### User problem

- Teachers don't have a consistent way to record assessment details
- Without context (subject, year level, marks), AI cannot accurately mark submissions
- Teachers cannot easily find or filter assessments later

### User outcome

- Teachers can quickly fill in key details about an assessment
- All assessments have consistent metadata
- AI marking pipeline receives critical context for accurate marking
- Teachers can later find, filter, and organise assessments by subject, year level, etc.

### Business / product outcome

- Improved AI marking accuracy through richer context
- Better assessment discoverability and management
- Foundation for future features (reporting, analytics, filtering)

## 4. Product context

### Where this sits in the workflow

Assessment metadata is the second step in assessment creation, immediately after entry point creation. Teachers fill in metadata before uploading documents. The metadata is essential for all downstream features.

### Dependencies

- Stage 1: Platform Foundations (data model, storage)
- Feature 01: Assessment Creation Entry Points
- Feature 03: Assessment Processing (metadata provides AI context)

### Related product areas

- Assessment list and filtering (Stage 6)
- Marking workflows (Stage 5)
- Reporting and insights (Stage 7)

## 5. Scope

### In scope

- Metadata form with required and optional fields
- Form validation (required field checking, input constraints)
- Form submission and data storage
- Edit assessment metadata after creation
- Metadata display in assessment list and detail views
- Use of metadata by AI processing pipelines
- Curriculum area suggestion/autocomplete
- Year level / grade validation and standardisation
- Total marks input validation

### Out of scope

- Curriculum standard mapping or alignment (future)
- Assessment templates or pre-filled metadata
- Bulk metadata import or upload
- Metadata export or reporting
- Custom metadata fields (future)

### V1 product decisions

- Simple form with no conditional fields
- Required fields: title, subject, year level, total marks
- Optional fields: curriculum area, description, assessment date
- Metadata is editable anytime (not locked after upload)
- Curriculum area is free text (no predefined list)
- Year level uses a simple dropdown
- Subject uses a simple dropdown
- No rich text in description field (plain text only)
- Total marks must be a positive integer (1–999)

## 6. User stories

- As a teacher, I can fill in the title, subject, and year level of my assessment in a simple form
- As a teacher, I must provide a title, subject, year level, and total marks before I can proceed
- As a teacher, I can add optional details like curriculum area and description
- As a teacher, I can return to and edit my assessment metadata at any time
- As a teacher, I see my assessment metadata displayed in the assessment list and detail views
- As the AI marking system, I receive the assessment metadata to contextualise marking

## 7. Functional requirements

### Core behaviour

- **Metadata Form**: Form with fields for title, subject, year level, curriculum area, total marks, and description after assessment creation.
- **Required Fields**: Title, subject, year level, and total marks are required.
- **Optional Fields**: Curriculum area and description are optional.
- **Form Validation**:
  - Title: Required, 1–255 characters
  - Subject: Required, selected from dropdown
  - Year level: Required, selected from dropdown
  - Total marks: Required, positive integer (1–999)
  - Curriculum area: Optional, free text (1–255 characters)
  - Description: Optional, free text (1–1000 characters)
- **Submission**: Clicking "Save" validates and stores metadata.
- **Editing**: Metadata is editable anytime.
- **Feedback**: User sees confirmation message when metadata is saved.
- **Error Handling**: Clear error messages if submission fails.

### Rules and constraints

- Title must be unique within the teacher's assessments
- Subject and year level must match predefined dropdowns
- Total marks must be consistent with uploaded document (validated later in feature 07)
- Metadata cannot be deleted
- Curriculum area should be suggested/autocompleted if matching predefined values

### Status / lifecycle behaviour

- **Draft**: Assessment created, metadata form is empty
- **Metadata Provided**: Teacher fills in required fields and saves
- **Editable**: Metadata remains editable until assessment is archived
- **Used by AI**: Metadata is passed to marking pipeline

## 8. Data and system implications

### Core entities involved

- Assessment (metadata stored as columns)
- Subject (reference data, predefined dropdown)
- Year level (reference data, predefined dropdown)

### Data inputs

- Title, Subject, Year level, Curriculum area, Total marks, Description

### Data outputs

- Assessment record updated with metadata fields
- Metadata available for display and AI processing

### Schema / backend implications

- Assessment table columns:
  - `title` (text, required, unique per user)
  - `subject` (text, required, enum)
  - `year_level` (text, required, enum)
  - `curriculum_area` (text, optional)
  - `total_marks` (integer, required, positive)
  - `description` (text, optional)
  - `updated_at` (timestamp)

### Permissions / access rules

- Only the assessment creator can edit metadata
- Metadata is visible to AI processing pipelines

### Privacy / security considerations

- Metadata may contain sensitive information
- Draft assessments not shared by default

## 9. Edge cases and failure modes

- **Duplicate title**: Form validation prevents two assessments with the same title
- **Special characters in title**: User enters emojis or Unicode; stored and displayed correctly
- **Very long description**: Form accepts up to 1000 and truncates or warns user
- **Integer overflow in total marks**: Form limits to 999
- **Database failure during save**: User sees error and can retry
- **Subject/year level not in dropdown**: Free text fallback or request to add new option

## 10. Screen impact

### New screens required

- None (form embedded in assessment detail page)

### Existing screens impacted

- **Assessment Detail Page**: Displays and allows editing of metadata
- **Assessment List**: May display metadata as columns
- **Dashboard**: May show assessment metadata in summary cards

### New UI states introduced

- Metadata form (empty, filled, editing)
- Form validation errors
- Form success state

### Screen briefs to create or update

- **05-assessment-screens/02-assessment-metadata** (form layout, validation)
- **05-assessment-screens/03-assessment-detail** (displays metadata)

## 11. Component implementation notes

### Likely reusable patterns

- Form component with validation
- Text input, dropdown select components
- Error message component
- Success confirmation component
- Loading spinner

## 12. Observability and supportability

### Logging / monitoring needs

- Log metadata form submissions
- Track validation errors
- Monitor form abandonment
- Track time to fill in metadata

### Support / admin considerations

- Support team can view assessment metadata to help diagnose issues

### Audit trail requirements

- Assessment metadata changes logged with timestamp and user ID

## 13. Acceptance criteria

1. Metadata form is displayed after assessment creation with all required and optional fields.

2. Form validation enforces that title, subject, year level, and total marks are provided.

3. Subject and year level are selected from predefined dropdown lists.

4. Total marks accepts only positive integers between 1 and 999.

5. Optional fields can be left blank without blocking form submission.

6. Clicking "Save" stores metadata in the database within 1 second.

7. Metadata is editable anytime by navigating to the assessment detail page.

8. If a teacher enters a duplicate title, the form shows a validation error.

9. Assessment metadata is visible and correctly displayed in assessment list and detail views.

10. No metadata field contains HTML, markdown, or rich formatting.

## 14. QA scenarios

### Happy path

- Teacher creates a new assessment
- Metadata form is displayed
- Teacher fills in title, subject, year level, total marks
- Teacher optionally fills in curriculum area and description
- Teacher clicks "Save"
- Confirmation message appears
- Teacher navigates to assessment detail and sees metadata displayed

### Edge cases

- Teacher enters title with special characters (Unicode, emojis)
- Teacher enters very long description (900+ characters)
- Teacher enters total marks as 999 (edge of valid range)
- Teacher fills in optional fields but not required fields (form submission blocked)
- Teacher rapidly clicks "Save" twice (no duplicate submissions)

### Permission / security checks

- Only the assessment creator can edit metadata

### Failure / recovery checks

- Form submission fails; user sees error message and can retry

## 15. Open questions

- **Subject standardisation**: Should subject be a fixed list or user-definable? Assuming predefined list.
- **Curriculum area mapping**: Should curriculum area be mapped to a standard? Assuming free text for V1.
- **Assessment date**: Should assessment date be separate from creation date? Assuming optional metadata field.
- **Year level consistency**: Should year level be tied to geography? Assuming UK-centric for V1.

## 16. Final implementation brief

**Objective**: Capture and store essential assessment metadata to provide context for teachers and AI marking systems.

**Core deliverables**:

1. Metadata form with required and optional fields
2. Form validation with user-friendly error messages
3. Metadata storage in assessment table
4. Edit metadata functionality
5. Metadata display in assessment list and detail views
6. Subject and year level reference data (dropdowns)
7. Error handling and recovery

**Success criteria**: Teachers can complete metadata in under 1 minute, all metadata is stored correctly and editable, and AI marking systems receive full context about assessments.

---

**Stage**: Assessment Creation and Setup (Stage 3)
**Timeline**: High priority baseline feature
**Dependencies**: Feature 01 (entry points), Stage 1 (data model)
**Owned by**: Marking.ai Product team

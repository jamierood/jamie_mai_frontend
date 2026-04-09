# Feature Brief

## 1\. Feature metadata

| Item | Value |
| :---- | :---- |
| Feature name | Student Identity Capture |
| Parent stage | Stage 4: Submission Intake |
| Sub-stage | 05-student-identity-capture |
| Status | Draft |
| Priority | Medium |
| Owner | Marking.ai Product |

## 2\. Overview

### What is this feature?

The mechanism for associating student names, identifiers, or other identity information with a submitted assignment. Student identity can be captured through multiple workflows:

- **Manual entry during upload**: Teacher manually types or selects student name/ID while uploading  
- **Extracted from document**: System extracts name from PDF or image (e.g., name written on student's paper)  
- **Entered or edited later**: Teacher provides or corrects student identity from the marks view after upload  
- **Anonymous marking**: Teacher intentionally masks student identity during marking, revealing it only after marks are final

Student identity must be flexible: it can be unknown at upload time and added later. It is editable throughout the marking workflow until final submission. The system supports anonymous marking workflows where identity is intentionally hidden.

### Why are we building it?

Teachers need to know whose work they are marking. Submissions without clear student identity become orphaned, difficult to return to students, and problematic for reporting. However, the workflow must be flexible enough to handle cases where student names aren't immediately available (e.g., scanned handwriting, bulk uploads from external systems). Anonymous marking support is increasingly important for fair assessment practices.

### Primary user

Individual teachers capturing and managing student identity information for submissions.

### Secondary users

Teachers using anonymous marking workflows. Students receiving feedback linked to their submission. School administrators reconciling submissions with student records.

## 3\. Problem to solve

### User problem

- Teachers don't know which student each submission belongs to if no name is provided  
- Extracting student names from documents is manual and error-prone  
- Student identity is sometimes unknown at upload time (e.g., handwritten submissions)  
- Teachers have no way to correct or add student names after upload  
- Anonymous marking workflows are not supported, limiting fair assessment practices  
- Feedback and marks are difficult to return to students without clear identity linkage

### User outcome

- Teachers can easily provide or select student names during upload (via text entry, dropdown, or autocomplete)  
- The system can extract student names from documents when available  
- Teachers can add or correct student names at any point before final submission  
- Teachers can enable anonymous marking mode to hide student identity during marking  
- Student identity becomes visible in the marks view and export  
- Student identity is linked to feedback that can be returned to students

### Business / product outcome

- Student submissions are clearly associated with individual students  
- Markings can be meaningfully returned to students and parents  
- Teacher confidence in the marking workflow increases  
- Support for anonymous marking increases adoption among progressive educators  
- Future integration with student records (Stage 8\) is enabled  
- Reports and analytics can be aggregated by student

## 4\. Product context

### Where this sits in the workflow

This feature is part of Stage 4: Submission Intake and bridges to Stage 8: Student Records. All submissions should ideally have student identity associated, though the product gracefully handles cases where identity is unknown. Identity is captured or confirmed before marking begins (Stage 5\) and is essential for feedback generation and student-facing outputs.

### Dependencies

- Stage 4: Submission Intake (submission must exist before identity can be captured)  
- 02-upload-form-ux (upload form provides initial identity input UI)  
- 03-file-validation (system processes files to extract identity if available)  
- 04-assessment-to-submission-linking (submission is linked to assessment)  
- Stage 5: Marking Execution (marks are recorded against submission with student identity)  
- Stage 8: Student Records (student identity reconciliation and linking to student database)

### Related product areas

- Marks list / submission view (displays student identity prominently)  
- Feedback generation (feedback is returned to the student by name)  
- Export and reporting (reports are organized by student)  
- Student-facing outputs (reports are sent to students with their name)  
- Assessment detail page (shows student submissions in a list)

## 5\. Scope

### In scope

- Manual student identity entry during upload (text field, dropdown, or autocomplete)  
- Automatic extraction of student name from PDF or image (if available)  
- Bulk entry of student names or identifiers via CSV or spreadsheet  
- Ability to edit or correct student identity after upload and before final submission  
- Anonymous marking mode (teacher enables flag; identity is hidden during marking and revealed after)  
- Display of student identity in marks view, submission detail, and feedback contexts  
- Linking student identity to student records (Stage 8\) if student exists in system  
- Support for non-standard identifiers (e.g., roll number, student ID) in addition to names  
- Validation that student identities are unique within an assessment (e.g., no duplicate names)

### Out of scope

- Automatic student record creation based on submission identity (that is Stage 8\)  
- Reconciliation of misspelled or variant names with existing student records (Stage 8 concern)  
- Student-initiated identity confirmation via token or email link (future enhancement)  
- Multi-language name support (assume English; expand later if needed)  
- Name parsing / normalization by component (first name, last name, etc.); treat as opaque string  
- Biometric or image-based student identification  
- Integration with third-party SIS (Student Information System) for identity validation (future)

### V1 product decisions

- Manual text entry is the primary identity capture mechanism  
- Optional autocomplete / dropdown of previously used names or linked student records  
- System attempts to extract name from document; if extraction fails or produces low-confidence result, teacher must enter manually  
- Student identity can be entered, edited, or corrected at any time before final submission  
- Anonymous marking is supported: teacher can enable a flag at assessment level, which hides all student names during marking  
- Anonymous flag is set at assessment level and applies to all submissions for that assessment  
- In anonymous mode, student identity is stored but not displayed until the teacher explicitly reveals it (e.g., after all marks are finalized)  
- Bulk identity entry is not supported in V1 (single-submission identity entry only; batch workflows come later)

## 6\. User stories

- As a teacher, I can type the student's name in the upload form when adding a submission  
- As a teacher, I can select a student name from a dropdown if I have previously marked this student  
- As a teacher, the system can attempt to extract the student's name from their submission PDF or image  
- As a teacher, I can correct or update the student's name after uploading, before marking  
- As a teacher, I can use anonymous marking mode to hide all student names during marking  
- As a teacher, I can reveal student names after marking is complete to finalize results  
- As a teacher, I can generate a report with student names and their marks  
- As a student (indirect user), I receive feedback and marks associated with my name  
- As an administrator, I can audit which student is associated with which submission

## 7\. Functional requirements

### Core behaviour

- **Manual Identity Entry**: Upload form includes a "Student Name" or "Student Identifier" field. Teacher can type the student's name or identifier. Field supports text input with optional autocomplete suggestions.  
- **Autocomplete Suggestions**: If student records exist (linked from Stage 8), the form displays matching student names as the teacher types. Teacher can select a match or ignore suggestions and type a custom name.  
- **Automatic Extraction**: After file is uploaded, the system attempts to extract student name from document (if applicable: e.g., name at top of PDF, text detection from image). If extraction succeeds with high confidence, name is pre-populated in the identity field. If extraction is low-confidence or fails, field remains empty and teacher must enter manually.  
- **Post-Upload Identity Editing**: From the submission detail view or marks list, teacher can edit the student identity field. Changes are saved immediately and reflected in all views.  
- **Uniqueness Validation**: Within an assessment, student identities should be unique. If teacher attempts to assign the same name to two different submissions, the system warns the teacher and asks for confirmation (intentional duplicate or mistake?).  
- **Anonymous Marking Mode**: At assessment level, teacher can enable "Anonymous Marking" flag. When enabled, all student names are hidden in the marks list, submission detail view, and marking interface. Identity remains stored but not displayed.  
- **Anonymous Reveal**: Once the teacher marks the last submission in an assessment with anonymous marking enabled, the system prompts the teacher to reveal student identities. Teacher can choose to reveal all at once or review the reveal list before confirming.  
- **Null Identity Handling**: Submissions without student identity are supported. They appear as "Unnamed Submission" or "Student \[123\]" (based on submission ID). These submissions can still be marked, but feedback generation and student-facing exports are impacted.

### Rules and constraints

- Student identity field is optional at upload time (submission can exist without identity)  
- Student identity field is a text string (no structure; treated as opaque)  
- Student identity must be unique within an assessment (no two submissions with identical identity string)  
- Anonymous marking flag is an assessment-level setting (applies to all submissions)  
- Anonymous mode can be enabled or disabled at any time before final submission  
- Student identity cannot be deleted; it can only be changed to a different value  
- Once a submission is marked, student identity cannot be changed without warning the teacher  
- Extracted identity must have high confidence (≥80% confidence score) to be auto-populated; lower confidence requires teacher confirmation  
- Student identity is visible in audit logs, even if anonymous mode is active

### Status / lifecycle behaviour

- **Identity Absent**: Submission uploaded without student name; appears as "Unnamed Submission"  
- **Identity Pending**: Extraction is in progress; form shows loading state  
- **Identity Extracted**: Name is extracted from document; pre-populated in form; teacher can accept or correct  
- **Identity Manual Entry**: Teacher manually types or selects name from autocomplete  
- **Identity Confirmed**: Teacher has confirmed or entered identity; submission moves to marking phase  
- **Anonymous Mode Enabled**: All submissions are hidden by name in marking interface  
- **Anonymous Revealed**: Teacher has revealed identities; marks and student names are now visible together  
- **Submission Complete**: Identity is locked in; cannot be changed (or warning is shown)

## 8\. Data and system implications

### Core entities involved

- Submission (has student\_identity field, anonymous\_marking flag)  
- Assessment (has anonymous\_marking flag, applies to all linked submissions)  
- Student (linked from Stage 8; used for autocomplete and reconciliation)  
- User / Teacher (captures and edits identity information)  
- File (source of extracted identity if applicable)

### Data inputs

- Student name / identifier (from teacher entry or autocomplete selection)  
- Document content (for extraction; PDF text, OCR from image)  
- Extraction confidence score (from OCR or document parsing engine)  
- Anonymous marking flag (from assessment settings)  
- Reveal event (teacher action to show identities in anonymous mode)

### Data outputs

- Submission record with student\_identity field populated  
- Audit log entry recording identity capture method (manual entry, extracted, autocomplete selection)  
- List of submissions with student identities (for marks view, export, student-facing outputs)  
- Anonymous masking of identities in marking interface (if anonymous mode enabled)  
- Student records linked to submissions (reconciliation with Stage 8\)

### Schema / backend implications

- **Submissions table**: Add student\_identity (text, nullable) column  
- **Submissions table**: Add identity\_source (enum: manual\_entry, extracted, autocomplete\_selection, null) to track capture method  
- **Submissions table**: Add identity\_extraction\_confidence (float, 0-1, nullable) to track extraction confidence  
- **Assessments table**: Add anonymous\_marking (boolean, default false) flag  
- **Assessments table**: Add anonymous\_reveal\_at (timestamp, nullable) to track when identities were revealed  
- **Audit table**: Log identity capture and changes with source, confidence, timestamp, user ID  
- **Index**: student\_identity should be indexed for efficient search and uniqueness checks

### Permissions / access rules

- Only the teacher who owns the assessment can capture or edit student identity  
- Teachers with view-only access cannot edit identity information  
- Student identity is visible to assessment owner and administrators  
- Workspace context determines which submissions are visible  
- Anonymous mode is controlled by assessment owner only

### Privacy / security considerations

- Student names are personal information and should not be logged excessively  
- Audit trail should be restricted to authorized personnel  
- Anonymous marking mode is privacy-protective; student name is not exposed to the marking algorithm (if AI-assisted)  
- Extracted identity confidence should not expose PII unnecessarily in logs  
- Extracted identity must not leak from failed extraction attempts (e.g., in error messages)

## 9\. Edge cases and failure modes

- **Extraction fails or produces gibberish**: If OCR or document parsing fails, student\_identity field remains empty and teacher must enter manually. No error is shown; field is simply empty.  
- **Extracted name has low confidence**: If extraction confidence is \<80%, the field is not pre-populated. Instead, a suggestion is shown (e.g., "Suggested: John Smith (60% confidence)") and teacher must confirm or enter manually.  
- **Multiple names detected in document**: If document contains multiple names (e.g., title page with author names), system picks the most likely candidate (e.g., based on position or size). If ambiguous, extraction is not attempted and teacher must enter.  
- **Student has no name in current submission**: Some assessments may intentionally not require names (e.g., screening test). Submissions without names should be handled gracefully; marking and feedback still work, but student-facing outputs are not possible.  
- **Duplicate student names**: If teacher assigns the same name to two different submissions (intentional or accident), system warns and asks for confirmation. If confirmed, audit log notes the duplicate.  
- **Anonymous mode enabled mid-marking**: If teacher enables anonymous mode after some submissions are already marked, all identities are immediately hidden. Teacher sees "Submission \[ID\]" instead of name in existing marks.  
- **Network failure during identity extraction**: If extraction is interrupted, submission is still created but identity field is null. Teacher can manually enter name later.  
- **Anonymous reveal reverses**: If teacher accidentally disables anonymous mode, all identities are immediately visible again (no way to "re-hide"). Audit log records this action.  
- **Student record linked and then unlinked**: If a student record is deleted from Stage 8, the submission's student\_identity text remains intact; it is not cascade-deleted.

## 10\. Screen impact

### New screens required

- None (uses existing upload form, submission detail view, marks list)

### Existing screens impacted

- Upload form (add "Student Name" field with autocomplete)  
- Submission detail view (add "Student Identity" field with edit capability)  
- Marks list / submission list (display student names; hide if anonymous mode enabled)  
- Assessment detail page (add "Anonymous Marking" toggle in settings)  
- Feedback view (display student name or mask if anonymous mode)  
- Export dialog (include student names in exported reports)

### New UI states introduced

- Upload form with student name field and autocomplete suggestions  
- Post-upload identity edit mode  
- Anonymous marking toggle in assessment settings  
- "Anonymous Revealed" state confirmation dialog  
- Unnamed submission display (shows "Unnamed Submission" or "Submission \[ID\]")  
- Extraction confidence suggestion (if extracted name has medium confidence)  
- Duplicate name warning (if teacher assigns same name to two submissions)

### Screen briefs to create or update

- **05-submission-intake-screens/02-upload-form** (add student identity capture field)  
- **05-submission-intake-screens/03-submission-detail** (add student identity edit capability)  
- **05-submission-intake-screens/04-marks-list** (display student names, support anonymous masking)  
- **14-assessment-settings-screens/01-assessment-settings** (add anonymous marking toggle)

## 11\. Component implementation notes

### Likely reusable patterns

- Text input with autocomplete (reuse Untitled UI Combobox or similar)  
- Dropdown selector (reuse Untitled UI Select)  
- Edit mode / in-place editing component  
- Warning / confirmation dialog (reuse modal pattern)  
- Extraction suggestion component (shows suggestion with confidence score)  
- Badge component (shows "Anonymous" or "Revealed" state)  
- Skeleton / loading state (during extraction)

### Implementation considerations

- Debounce autocomplete queries to avoid excessive student record lookups  
- Cache extracted names to avoid re-running OCR on the same file  
- Use frontend validation to ensure student\_identity is not empty if required  
- Use backend validation to ensure unique identity within assessment before save  
- Handle extraction gracefully: if it fails, don't block submission creation  
- Display extraction confidence in UI (e.g., "Confidence: 95%") so teacher can decide whether to trust it  
- Consider extracting multiple candidate names and letting teacher choose if multiple names are found  
- Implement anonymous mode as a submission filter (filter out identity in rendering, not in data model)  
- Provide a "clear identity" action in case teacher needs to remove a name (set to null)

## 12\. Observability and supportability

### Logging / monitoring needs

- Log each identity capture event with source (manual, extracted, autocomplete), confidence score, timestamp, user ID  
- Track which identity capture methods are most commonly used  
- Monitor extraction success rate and accuracy (teacher corrections)  
- Track anonymous marking adoption and reveal rate  
- Monitor duplicate name warnings (potential data quality issue)  
- Alert if extraction service is failing (zero successful extractions)  
- Track identity edit frequency (high frequency might indicate extraction issues)

### Support / admin considerations

- Support can manually correct student identities if teacher makes mistake  
- Support can query submissions by student identity to help teachers find work  
- Support should monitor extraction accuracy; if low, extraction feature may need improvement  
- Support can help debug anonymous marking reveal issues if identities are not revealed correctly

### Audit trail requirements

- Log identity capture event with source, confidence, timestamp, user ID, assessment ID, submission ID  
- Log identity edit event with old identity, new identity, timestamp, user ID  
- Log anonymous mode toggle event with timestamp, user ID, assessment ID  
- Log anonymous reveal event with timestamp, user ID, assessment ID  
- Audit trail must be queryable by assessment owner and administrators

## 13\. Acceptance criteria

1. Upload form displays a "Student Name" or "Student Identifier" field where the teacher can manually type the student's name.  
     
2. If student records are linked (Stage 8), autocomplete suggestions appear as the teacher types, showing matching student names.  
     
3. After file upload, the system attempts to extract the student name from the document. If extraction confidence is ≥80%, the name is pre-populated in the identity field.  
     
4. From the submission detail view, the teacher can edit the student identity field at any time before final submission. Changes are saved immediately.  
     
5. If the teacher attempts to assign the same student name to two different submissions in the same assessment, the system displays a warning and asks for confirmation.  
     
6. The teacher can enable "Anonymous Marking" at the assessment level, which hides all student names in the marks list, submission detail, and marking interface.  
     
7. When anonymous marking is enabled, student identities are stored but not displayed. Teacher can reveal identities by confirming an action (e.g., "Reveal all student names").  
     
8. Once identities are revealed in anonymous marking mode, they remain visible in all views (no re-hiding).  
     
9. Submissions without student identity are displayed as "Unnamed Submission" or "Student \[ID\]" in the marks list and submission views.  
     
10. Student identity appears correctly in exported reports and student-facing feedback outputs.

## 14\. QA scenarios

### Happy path

- Teacher uploads submission with student name field  
- Teacher manually types student name "Alice Smith"  
- Submission is created with student\_identity \= "Alice Smith"  
- Teacher views marks list and sees "Alice Smith" next to the submission  
- Teacher exports report and student name appears in exported file

### Extraction scenarios

- Teacher uploads PDF with student name clearly visible  
    
- System extracts name with 95% confidence  
    
- Name is pre-populated in identity field; teacher accepts it  
    
- Submission is created with extracted student\_identity  
    
- Teacher can see "Extracted (95%)" indicator showing how the name was captured  
    
- Teacher uploads image with handwritten name (low quality)  
    
- System attempts extraction but confidence is only 55%  
    
- Field shows suggestion: "Suggested: Anna Smith (55% confidence)" but requires teacher confirmation  
    
- Teacher either accepts suggestion or types a different name  
    
- Autocomplete submission is recorded with source=manual\_entry

### Anonymous marking scenarios

- Teacher enables anonymous marking on assessment  
- Teacher uploads 5 submissions with student names  
- In marks list, all submissions show as "Submission 1", "Submission 2", etc.  
- Student names are not visible anywhere in marking interface  
- Teacher finishes marking all submissions  
- Teacher clicks "Reveal Student Names" button  
- Names are revealed; marks list shows "Alice Smith \- 85%", "Bob Jones \- 90%", etc.  
- Audit log records the reveal event

### Edge cases

- Teacher uploads submission without entering student name  
  - Expected: Submission is created with student\_identity \= null; displayed as "Unnamed Submission"  
- Teacher edits a submission's student name after marking has begun  
  - Expected: Name is updated; warning is shown that marked submission identity has changed  
- Teacher uploads two submissions, both extracting to "John Smith", and confirms it's a duplicate  
  - Expected: Both submissions have student\_identity \= "John Smith"; audit log notes the duplicate was confirmed  
- Network fails during extraction  
  - Expected: Submission is created with student\_identity \= null; teacher can enter name manually later

### Permission / security checks

- Teacher with view-only access cannot edit student identities (form is disabled)  
- Unauthenticated user cannot capture identities (remains on login page)  
- Teacher can only manage identities for assessments they own or have edit access to  
- Anonymous marking can only be toggled by assessment owner

### Failure / recovery checks

- Extraction service is unavailable  
  - Expected: Submission is still created; identity field is empty; teacher must enter manually (no error message; extraction is non-blocking)  
- Student record is deleted from Stage 8  
  - Expected: Submission identity text remains unchanged; autocomplete no longer suggests that student name  
- Duplicate identity confirmation timeout  
  - Expected: Submission creation is rejected or identity field is cleared; teacher must resolve duplicate manually

## 15\. Open questions

- **Bulk identity entry**: Should teachers be able to upload a CSV with student names and match them to submissions? Assuming no for V1; single-submission entry only.  
- **Identity requirements**: Is student identity mandatory for all submissions, or optional? Assuming optional for V1; some assessments may not require names.  
- **Anonymous reveal timing**: Should anonymous reveal happen automatically after all submissions are marked, or should it be manual? Assuming manual (teacher chooses when to reveal).  
- **Extracted identity correction**: If teacher corrects an extracted name, should the system learn from this correction to improve future extractions? Assuming no for V1; extraction is stateless.  
- **Multi-language names**: Should the system support non-English names, accents, diacritics, etc.? Assuming English-first for V1; expand later if needed.  
- **Name parsing**: Should the system split names into first/last components for sorting/grouping? Assuming no for V1; treat as opaque string.  
- **Student ID vs. name**: Should the system support student ID or roll number in addition to or instead of name? Assuming yes (teacher can enter either); autocomplete can suggest both.

## 16\. Final implementation brief

**Objective**: Enable flexible, accurate capture and management of student identity information during submission intake, with support for manual entry, automatic extraction, and anonymous marking workflows.

**Core deliverables**:

1. "Student Name" text input field in upload form with optional autocomplete  
2. Automatic name extraction from PDF/image with confidence scoring  
3. Post-upload identity editing in submission detail view  
4. Uniqueness validation within assessment (warning for duplicates)  
5. Anonymous marking toggle at assessment level  
6. Anonymous identity reveal confirmation flow  
7. "Unnamed Submission" handling for submissions without identity  
8. Audit trail for identity capture, edits, and anonymous mode changes  
9. Student identity display in marks list, export, and feedback views

**Success criteria**: Teachers can easily capture student identity at upload time through multiple methods (manual, extracted, autocomplete), can correct identity after upload, and can use anonymous marking to ensure fair assessment. All submissions are clearly associated with the correct student, and feedback can be returned by name.

---

**Stage**: Submission Intake (Stage 4\) **Timeline**: Medium priority baseline feature **Dependencies**: Stage 4 (submission must exist), Stage 5 (marking uses identity), Stage 8 (student record linking) **Owned by**: Marking.ai Product team  

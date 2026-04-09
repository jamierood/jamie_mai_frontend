# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Question Editing |
| Parent stage | Stage 3: Assessment Creation and Setup |
| Sub-stage | 06-question-editing |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The ability for teachers to review, edit, and refine extracted questions after automatic extraction. Covers viewing extracted questions, editing text, adjusting mark allocations, modifying expected answers, reordering, adding missing questions, removing duplicates, merging sub-questions, and splitting questions.

This is a mandatory review step in assessment creation. Teachers must be able to correct extraction errors before the assessment is considered complete.

### Why are we building it?

Automatic question extraction is fast but imperfect. Different assessment formats, handwriting, and layouts cause errors: incorrectly split questions, merged questions, wrong marks, incomplete text. Teachers need an obvious, easy way to fix these errors. Without a quality editing interface, teachers lose trust and may abandon the system.

### Primary user

Teachers correcting and validating extracted questions before proceeding.

### Secondary users

Teachers adding new questions or making structural changes.

## 3. Problem to solve

### User problem

- Extracted questions have errors or are incomplete
- Teachers don't know how to fix extraction errors
- Editing interface is buried or unclear
- Correction is time-consuming
- Teachers lose confidence after seeing errors

### User outcome

- Teachers can easily view and edit any extracted question
- Common errors (wrong marks, split questions) fixed in seconds
- Interface is obvious and accessible
- Immediate feedback when changes made
- Teachers regain confidence after validating data

### Business / product outcome

- Reduced teacher friction in assessment setup
- Increased assessment completion rate
- Better quality assessment data
- Higher user satisfaction and trust

## 4. Product context

### Where this sits in the workflow

Question editing is the sixth feature. It's not a separate step but an in-context capability available during question review (feature 04). Teachers can edit anytime during setup and even later (Stage 6) when reviewing marks.

### Dependencies

- Feature 04: Question Extraction (generates questions to edit)
- Feature 02: Assessment Metadata
- Feature 05: Marking Guide Capture
- Feature 07: Assessment Validation

### Related product areas

- Assessment detail and management (Stage 6)
- Mark review and adjustment (Stage 6)
- Feedback generation (Stage 7)

## 5. Scope

### In scope

- View individual question details
- Edit question text
- Edit question number/identifier
- Edit marks allocated
- Edit question type
- Edit difficulty level
- Edit expected answer guidance
- Add, remove, or edit tags/categories
- Reorder questions (drag-and-drop or buttons)
- Add new questions manually
- Delete questions (with confirmation)
- Merge multiple questions
- Split one question into multiple
- View and edit question hierarchy
- Save individual edits
- Undo/redo edits (if feasible)
- View change history/audit trail

### Out of scope

- Rewriting question text to improve clarity
- Automatic question type classification beyond heuristics
- Question similarity detection
- Bulk editing multiple questions
- Batch operations (apply change to all)
- Question versioning or time-travel
- Collaborative editing (multiple teachers simultaneously)
- Question export or import

### V1 product decisions

- Edit interface inline where possible
- Complex edits (text, splitting, merging) open modal/side panel
- Reordering via drag-and-drop
- Deleting questions requires confirmation
- Undo/redo not implemented in V1
- Audit trail minimal in V1
- All edits immediately saved
- Editing available anytime

## 6. User stories

- As a teacher, I can click any question to view and edit details
- As a teacher, I can edit question text to correct errors or improve wording
- As a teacher, I can change mark allocations if extracted marks are wrong
- As a teacher, I can change question type
- As a teacher, I can drag questions to reorder them
- As a teacher, I can merge two incorrectly extracted separate questions
- As a teacher, I can split one question if incorrectly extracted as one
- As a teacher, I can delete a question if incorrectly extracted
- As a teacher, I can add a new question manually
- As a teacher, I expect edits to take effect immediately
- As a teacher, I expect editing to be fast and intuitive

## 7. Functional requirements

### Core behaviour

- **View Questions**: Displayed in clear, scannable format. Clicking opens detail editor.
- **Inline Editing**: Simple fields (marks, type, difficulty) editable inline without modal.
- **Modal Editor**: Complex edits (text, reordering, merging, splitting) open detailed editor modal or panel.
- **Question Text**: Teacher can edit full question text (plain text).
- **Mark Adjustment**: Change marks allocated. Validation ensures total doesn't exceed assessment total_marks.
- **Question Type**: Select from dropdown (short answer, essay, multiple choice, calculation, etc.).
- **Difficulty Level**: Set (easy, medium, hard) or leave as auto-estimated.
- **Expected Answers**: Edit or add guidance / exemplar answers.
- **Reordering**: Drag questions to reorder. New order immediately saved.
- **Adding Questions**: Click "Add Question" to manually create with empty fields.
- **Deleting Questions**: Delete with confirmation. Total marks recalculated.
- **Merging Questions**: Select multiple and merge (combines text, adds marks).
- **Splitting Questions**: Edit question to mark where split (splits into two separate).
- **Immediate Save**: Edits saved immediately (no explicit save button per field).
- **Error Feedback**: If edit violates rule, immediate error message.

### Rules and constraints

- Question text cannot be empty
- Marks must be positive (1–999) and not exceed assessment total_marks
- Question number/identifier must be unique (or allow duplicates with parent tracking)
- Total marks across all questions must equal assessment total_marks
- Editing text doesn't change position unless explicitly reordered
- Deleting questions with associated responses restricted after marking starts
- Merging/splitting only before marking starts
- Question type cannot be edited after marking (marks assume type)
- Expected answer guidance optional

### Status / lifecycle behaviour

- **Extractable**: Displayed for first time after extraction
- **Editable**: Teacher can view and edit anytime
- **Under Review**: Teacher actively editing
- **Confirmed**: Teacher finished editing, locked (no further changes without override)
- **In Use**: Marking applied; further edits restricted

## 8. Data and system implications

### Core entities involved

- Assessment_questions (being edited)
- Question_marks (mark allocations)
- Question_metadata (type, difficulty)
- Question_edit_log (audit trail—future)

### Data inputs

- Teacher edits to text, marks, type, difficulty
- Drag-and-drop reordering
- Delete/merge/split commands

### Data outputs

- Updated question record
- Recalculated total marks
- Updated order/sequence
- New question records (if splitting)
- Deleted question records (if deleting)

### Schema / backend implications

- Assessment_questions table columns must be editable
- No soft deletes required in V1
- Audit trail added in future

### Permissions / access rules

- Only creator can edit questions
- Allowed anytime in V1 (no "locked" state)
- Workspace members (future) may have edit/comment

### Privacy / security considerations

- Question text may contain sensitive exam content
- Edit history should not expose previous versions publicly
- Edits tracked in audit logs

## 9. Edge cases and failure modes

- **Total marks exceeded**: Teacher sets marks higher than assessment total_marks; validation blocks with error
- **Very long question text**: Long text extracted; UI truncates display but stores full
- **Rapid edits**: Quick multiple edits; all queued and saved in order
- **Concurrent edits**: Two teachers edit same question simultaneously; last edit wins (no conflict resolution V1)
- **Deleting referenced question**: Question referenced in criteria; deletion may orphan criteria (warning, allow, criteria remains)
- **Reordering with hierarchy**: Hierarchy 3, 3a, 3b; reordering must preserve hierarchy or flatten (teacher decides)
- **Merging with mark conflict**: Two questions (5+3 marks) merged; total 8 (teacher confirms)
- **Splitting with mark**: 5-mark question split into two; teacher allocates marks (3+2, 2.5+2.5, etc.)
- **Adding manually**: New question added; numbering assigned (1, 2, 3, 3.5, etc.)
- **Undo after save**: No undo in V1; user manually corrects

## 10. Screen impact

### New screens required

- None (editing is in-context)

### Existing screens impacted

- **Question Review Screen** (feature 04): Add edit buttons for each question
- **Assessment Detail Page**: Link to editor
- **Question List**: Inline editing, edit button per row

### New UI states introduced

- Inline edit mode
- Modal editor view
- Reordering mode
- Delete confirmation
- Merge/split confirmation
- Success/error feedback

### Screen briefs to create or update

- **05-assessment-screens/08-question-editor** (detailed editor)
- **05-assessment-screens/07-extracted-questions-review** (add inline editing)

## 11. Component implementation notes

### Likely reusable patterns

- Data table with editable cells
- Modal/dialog component
- Text input, number input, dropdown
- Drag-and-drop reorder handler (dnd-kit, react-beautiful-dnd)
- Delete confirmation dialog
- Toast notifications
- Loading spinner
- Icon buttons (edit, delete, add)

### Implementation considerations

- **Inline vs. modal**: Inline for simple fields, modal for complex edits
- **Auto-save**: Save immediately on blur/change, show "saving...", then success
- **Debouncing**: Text edits debounced (wait 500ms after keystroke)
- **Validation**: Validate on blur/onChange, show errors inline
- **Reordering**: DnD library, visual drop zones, update sort_order
- **Undo/redo**: Not in V1, add if time permits
- **Keyboard**: Tab through fields, Enter to save, Escape to cancel

## 12. Observability and supportability

### Logging / monitoring needs

- Log question edits (which field, before/after, timestamp, user)
- Track edit frequency
- Monitor validation errors
- Alert if questions deleted frequently

### Support / admin considerations

- Support team can view edit logs
- If mistake made, support can undo (future)
- Edit logs help diagnose disputes

### Audit trail requirements

- Log all edits with timestamp, user, field, before/after values
- Preserve original values (useful for improving extraction)
- Deletion logs (what, when, who)

## 13. Acceptance criteria

1. Teacher can click any question to view full details in editor view.

2. Simple fields (marks, type, difficulty) editable inline without modal.

3. Complex edits (text, splitting, merging) open detailed editor modal or side panel.

4. Edits saved immediately after field change (no explicit save button).

5. User sees brief confirmation feedback when edits saved (e.g., "Saving..." then success).

6. Validation prevents saving edited question if violates rule (e.g., marks exceed total_marks).

7. Teacher can drag questions to reorder; new order immediately persisted.

8. Teacher can delete question with confirmation; total marks recalculated.

9. Teacher can add new question manually by clicking "Add Question".

10. Teacher can merge or split questions; confirmation dialogs guide process.

## 14. QA scenarios

### Happy path

- Teacher opens question review screen
- Sees 5 extracted questions
- Notices one question's marks wrong (extracted as 5, should be 3)
- Clicks to edit, changes marks field
- Change saved immediately with confirmation
- Teacher proceeds

### Edge cases

- Very long question text; UI wraps correctly
- Drag question to reorder; hierarchy preserved (3a and 3b move with 3)
- Notices duplicate question; merges using merge dialog
- Tries to set marks to 100 (>assessment total_marks 50); validation error
- Deletes question; confirmation dialog appears
- Adds new question manually

### Permission / security checks

- Only creator can see edit buttons

### Failure / recovery checks

- Edit fails (server error); error shown, user can retry
- User navigates away with unsaved edits; auto-save means no loss

## 15. Open questions

- **Question numbering**: If reorder, auto-adjust numbering or preserve original? Assuming preserve original.
- **Undo/redo**: Implement for V1? Assuming no, add if time permits.
- **Bulk editing**: Edit multiple questions at once? Assuming no for V1.
- **Question comments**: Leave comments on questions? Assuming no for V1.
- **Question templates**: Pre-built questions? Assuming no for V1.

## 16. Final implementation brief

**Objective**: Provide intuitive, fast interface for teachers to review and correct extracted questions before proceeding with assessment setup.

**Core deliverables**:

1. Inline editing for simple fields
2. Modal editor for complex edits
3. Auto-save with immediate feedback
4. Validation with error messages
5. Drag-and-drop reordering
6. Add/delete/merge/split capabilities
7. Confirmation dialogs
8. Quick access to editor from questions list

**Success criteria**: Teachers correct typical error in <30 seconds, feel confident in accuracy, trust system enough to proceed with marking.

---

**Stage**: Assessment Creation and Setup (Stage 3)
**Timeline**: High priority
**Dependencies**: Feature 04 (questions), Feature 05 (criteria)
**Owned by**: Marking.ai Product team

# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Question Extraction and Structuring |
| Parent stage | Stage 3: Assessment Creation and Setup |
| Sub-stage | 04-question-extraction-and-structuring |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The process of extracting individual questions from assessment documents and structuring them in a standard format. Each question includes: number, text, marks allocated, expected answer guidance, question type, difficulty level, and context.

This feature takes raw extracted content from Assessment Processing (feature 03) and structures it into discrete, individually understandable questions that are independently markable.

### Why are we building it?

Different assessment formats have different question structures (numbered lists, lettered sub-questions, nested hierarchies, inline questions in prose, matrix-style questions, etc.). Extracting and standardising these into a consistent format is essential for AI marking accuracy, teacher review clarity, student feedback structure, and data consistency.

### Primary user

Teachers reviewing and validating extracted questions before uploading.

### Secondary users

AI marking system using structured questions, product analytics tracking question structures.

## 3. Problem to solve

### User problem

- Assessment documents have varied question formats
- System cannot understand individual questions unless extracted
- Teachers must manually identify questions if extraction fails
- Without clear question boundaries, marking becomes ambiguous

### User outcome

- Teachers see clear list of extracted questions with consistent formatting
- Each question is independently understandable with text, marks, guidance
- Teachers can see at a glance what questions will be marked
- Teachers can edit questions to correct extraction errors
- Questions are ready for immediate marking

### Business / product outcome

- Reliable, consistent question structure for all assessments
- Improved AI marking accuracy
- Reduced ambiguity in marking
- Better feedback generation
- Data consistency for future analytics

## 4. Product context

### Where this sits in the workflow

Question extraction is the fourth step in assessment creation. It takes raw extracted content from feature 03 and refines it into discrete, usable questions. Teachers review and edit extracted questions. The structured questions feed into marking guide capture (feature 05) and later used by AI marking pipeline.

### Dependencies

- Feature 02: Assessment Metadata (provides context)
- Feature 03: Assessment Processing (provides raw extracted content)
- Feature 06: Question Editing (allows teacher refinement)
- Feature 07: Assessment Validation (validates complete structure)

### Related product areas

- Marking guide capture (feature 05)
- AI marking pipeline (Stage 5)
- Feedback generation (Stage 7)

## 5. Scope

### In scope

- Parsing raw extracted content into discrete questions
- Identifying question boundaries and numbering
- Extracting mark allocations
- Handling varied question formats (numbered, lettered, nested)
- Detecting and handling sub-questions
- Extracting expected answer guidance
- Inferring question type
- Estimating question difficulty
- Extracting context/section information
- Structuring questions in standard format
- Detecting extraction confidence and flagging uncertain questions
- Preserving original question numbering
- Teacher review interface for extracted questions
- Question editing (feature 06 – detailed in separate brief)

### Out of scope

- Automatic question type classification beyond heuristics
- Automatic difficulty assignment beyond heuristics
- Rewriting question text
- Creating questions from scratch
- Merging or splitting questions
- Adding images or media
- Automatic question-to-criteria mapping

### V1 product decisions

- Extraction algorithm handles numbered lists, letters (a,b,c), Roman numerals
- Nested questions extracted with hierarchy preserved (3a, 3b under 3)
- Question text includes preceding context
- Sub-questions are individual rows with parent reference
- Question type inferred by heuristics
- Difficulty estimated from mark allocation
- Expected answer guidance extracted from marking guide if present
- Questions presented in editable list format
- Teacher must explicitly confirm extracted questions before proceeding

## 6. User stories

- As a teacher, I can see clear list of extracted questions from my document
- As a teacher, I can see each question's number, text, mark allocation, guidance
- As a teacher, I can review extracted questions and confirm they're correct before proceeding
- As a teacher, I can identify extraction errors (missing, split, wrong marks)
- As a teacher, I can edit individual questions to correct errors (feature 06)
- As a teacher, I can see question relationships (sub-questions)
- As a teacher, I expect extracted questions to be accurate without re-entry
- As a teacher, I can see confidence scores to understand which parts may need review
- As the AI system, I receive structured questions with clear text and mark allocations

## 7. Functional requirements

### Core behaviour

- **Extraction from Raw Content**: Parses raw text into discrete questions.
- **Question Identification**: Identifies boundaries based on numbering patterns (1, 2, 3, 3a, 3b, i, ii, iii, a, b, c).
- **Question Structuring**: Creates structured record for each with number, text, marks, guidance, type, difficulty.
- **Hierarchy Handling**: Preserves parent-child relationships.
- **Mark Allocation**: Extracts marks from each question or infers from rubric.
- **Guidance Extraction**: Pulls expected answer patterns from marking guide.
- **Question Type Inference**: Assigns preliminary type based on structure/length.
- **Difficulty Estimation**: Estimates from mark allocation and context.
- **Confidence Scoring**: Each question includes confidence score.
- **Review Interface**: Displays extracted questions clearly for teacher review.
- **Confirmation Step**: Teacher must explicitly confirm or edit before locking.

### Rules and constraints

- Question numbers must be preserved exactly
- Sub-questions linked to parent questions
- Mark allocation must be positive (1–999)
- Total marks across questions must match assessment total_marks
- Question text must be complete and self-contained
- Expected answer guidance extracted or left empty (not invented)
- Confidence threshold: questions <0.7 are flagged
- No questions deleted unless explicitly empty
- Question ordering preserved

### Status / lifecycle behaviour

- **Raw Content**: Not yet structured
- **Extracted**: Parsed and structured, ready for review
- **Pending Review**: Displayed to teacher for confirmation
- **Reviewed**: Teacher has confirmed or edited
- **Locked**: Locked for marking (editable if needed)
- **Marked**: Marking applied (editing restricted)

## 8. Data and system implications

### Core entities involved

- Assessment (parent)
- Assessment_questions (one per question)
- Question_marks (mark allocations)
- Question_guidance (expected answer patterns)
- Question_hierarchy (parent-child relationships)
- Extraction_metadata (confidence scores)

### Data inputs

- Raw extracted content from feature 03
- Assessment metadata
- Document structure

### Data outputs

- Structured questions table
- Mark allocations
- Guidance and criteria
- Hierarchy relationships
- Review status

### Schema / backend implications

- Assessment_questions table (primary structure)
- Question_marks linking questions to values
- Question_guidance for answer patterns
- Question_parent relationship for hierarchy
- Extraction_metadata tracking confidence and source

### Permissions / access rules

- Only creator can view and edit questions
- AI system accesses questions via service-level access (read-only)

### Privacy / security considerations

- Questions may contain sensitive exam content
- Restricted to creator by default
- Not visible to students unless assessment shared

## 9. Edge cases and failure modes

- **Extraction ambiguity**: Unclear numbering; system extracts best guess, flags for review
- **Nested questions**: Question 3 with sub-questions 3a, 3b, 3c; parent-child relationships created
- **Missing mark allocations**: Question extracted, marks not found; teacher fills (validation prevents proceeding)
- **Marks don't sum**: Sum doesn't equal assessment total_marks; feature 07 validation catches
- **Duplicate question numbers**: Two "Question 2"; treated as separate (no deduplication)
- **Very long questions**: Long text extracted, UI wraps correctly
- **Questions with images**: Text extracted, images separate (teacher adds links manually)
- **Low confidence extraction**: Question extracted but confidence <0.7; flagged for review
- **Empty questions**: Placeholder questions removed
- **Malformed marks**: Text instead of numbers; flagged for teacher entry

## 10. Screen impact

### New screens required

- Question review and confirmation screen

### Existing screens impacted

- Assessment detail page (links to review)
- Question editing interface (feature 06)
- Assessment validation page (shows question count, total marks)

### New UI states introduced

- Extracted questions list
- Flagged questions
- Edit mode
- Confirmation state

### Screen briefs to create or update

- **05-assessment-screens/07-extracted-questions-review** (displays extracted questions)
- **05-assessment-screens/08-question-editor** (detailed editor)

## 11. Component implementation notes

### Likely reusable patterns

- Data table component for displaying questions
- Expandable rows for details
- Confidence score badge
- Alert component for flagged questions
- Edit button / link
- Confirmation button
- Loading state

## 12. Observability and supportability

### Logging / monitoring needs

- Log extraction events
- Track extraction quality metrics
- Monitor extraction accuracy
- Alert if extraction produces anomalies

### Support / admin considerations

- Support team can view extracted questions
- Extraction logs show confidence, warnings
- Re-trigger extraction if poor

### Audit trail requirements

- Extraction timestamp and source
- Teacher review/confirmation timestamp
- Edits tracked separately (feature 06)

## 13. Acceptance criteria

1. Questions review screen displays all extracted questions clearly and scannably.

2. Each question shown with number, text, mark allocation, guidance, type, confidence score.

3. Sub-questions correctly identified and shown as children of parent question.

4. Questions with confidence <0.7 visually flagged or highlighted.

5. Empty/placeholder questions removed from extracted list.

6. Total marks across questions displayed and compared to assessment total_marks.

7. Teacher can navigate to editor (feature 06) to review and edit any question.

8. After reviewing, teacher can confirm extracted structure with explicit button.

9. Once confirmed, questions locked (cannot be accidentally deleted).

10. All questions stored in database in standardised format accessible to downstream features.

## 14. QA scenarios

### Happy path

- Processing completes
- Questions review screen displayed
- 5 questions with correct numbering, text, marks
- All confidence scores >0.8
- Teacher confirms questions
- Questions locked, ready for marking guide capture

### Edge cases

- Nested questions (3a, 3b, 3c); hierarchy correctly displayed
- One question confidence 0.65 (below 0.7); flagged for review
- Marks not extracted; teacher prompted to enter
- Sum of marks doesn't equal assessment total_marks; warning displayed
- Placeholder questions present; removed from extracted list

### Permission / security checks

- Only creator can view and confirm questions

### Failure / recovery checks

- Extraction fails; teacher offered to re-run or manually add
- Teacher identifies missing question after confirmation; can edit (feature 06) to add

## 15. Open questions

- **Question type**: Automatic inference or manual selection? Assuming automatic heuristics for V1.
- **Question merging/splitting**: Available in editor? Assuming yes (feature 06).
- **Images/media**: How handled? Assuming text extracted, images uploaded separately.
- **Reordering**: Can teacher reorder? Assuming yes (feature 06), numbering preserved.
- **Mark inference**: If not stated, infer from rubric or leave empty? Assuming inferred if possible.
- **Duplicate detection**: How handled? Assuming treated as separate questions.

## 16. Final implementation brief

**Objective**: Extract and structure individual questions into consistent, reviewable format that teachers can confirm before proceeding to marking.

**Core deliverables**:

1. Question parsing algorithm
2. Question structuring into standard format
3. Hierarchy detection and preservation
4. Mark allocation extraction and validation
5. Question type inference
6. Difficulty estimation
7. Confidence scoring
8. Question review interface
9. Flagging system for low-confidence questions
10. Confirmation workflow

**Success criteria**: Extraction accuracy >95%, confidence scores calibrated to guide teacher attention, teachers understand questions without re-reading original documents.

---

**Stage**: Assessment Creation and Setup (Stage 3)
**Timeline**: High priority
**Dependencies**: Feature 03 (processing), Feature 02 (metadata)
**Owned by**: Marking.ai Product team

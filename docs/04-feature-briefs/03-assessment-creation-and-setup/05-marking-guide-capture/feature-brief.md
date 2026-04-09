# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Marking Guide Capture |
| Parent stage | Stage 3: Assessment Creation and Setup |
| Sub-stage | 05-marking-guide-capture |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The process of capturing and structuring the marking rubric/guide that defines how each question will be marked. Includes marking criteria, mark allocations, acceptable answer patterns, grade boundaries, exemplar answers, and partial credit rules.

The marking guide can come from: extracted marking guide document, extracted from assessment paper itself, or manually entered by teacher. Once captured, it's used by AI marking pipeline to apply consistent, high-quality marks and provides teachers with rationale for marks awarded.

### Why are we building it?

Teachers must define clear marking criteria before AI can mark consistently and fairly. Without explicit marking guidance, AI models cannot distinguish partial from full marks, understand acceptable answers, apply consistent standards, or explain rationales. A well-structured marking guide is the foundation of accurate, defensible marking.

### Primary user

Teachers capturing and refining marking criteria.

### Secondary users

AI marking system using criteria to mark submissions, students viewing mark rationales in feedback.

## 3. Problem to solve

### User problem

- Marking criteria scattered across documents or in teacher heads
- No consistent format for acceptable answers or partial credit
- AI cannot mark fairly without understanding rubric
- When marks contested, no clear written standard to reference

### User outcome

- Teachers can define marking criteria per question clearly
- Criteria come from extracted documents or manual entry
- Teachers see marking standards in one place
- AI has explicit criteria to apply when marking
- Marks awarded by AI are traceable to specific criteria

### Business / product outcome

- Higher-quality marking through clear, consistent criteria
- Better AI accuracy (explicit rubric vs. implicit models)
- Improved teacher trust (AI marks are explainable)
- Reduced disputes (criteria documented and transparent)
- Better student outcomes (students understand expectations)

## 4. Product context

### Where this sits in the workflow

Marking guide capture is the fifth step. It comes after question extraction (feature 04) and before assessment validation (feature 07). Teachers define or refine marking criteria, which feeds directly into AI marking pipeline.

### Dependencies

- Feature 02: Assessment Metadata (context for expectations)
- Feature 04: Question Extraction (criteria mapped per question)
- Feature 06: Question Editing (teacher may edit while editing criteria)
- Feature 07: Assessment Validation (validates criteria completeness)

### Related product areas

- AI marking pipeline (Stage 5)
- Mark review and editing (Stage 6)
- Feedback generation (Stage 7)
- Student reports (Stage 8)

## 5. Scope

### In scope

- Capturing criteria per question
- Mark allocations per criterion
- Acceptable answer patterns and keywords
- Exemplar answers or model responses
- Grade boundaries (if relevant)
- Partial credit rules
- Extraction of criteria from marking guide document
- Manual entry if not extracted
- Editing criteria after extraction
- Mapping criteria to questions
- Storing criteria in structured format
- Displaying criteria to teacher and later students (if shared)

### Out of scope

- Automatic rubric generation
- AI-powered criteria suggestions beyond extraction
- Grade descriptors or standards mapping
- Comparative rubrics or norming
- Rubric templates or pre-built guides
- Rubric analytics
- Criteria versioning or history (future)

### V1 product decisions

- Criteria entered per question (not shared)
- Text-based, not numerical weightings
- Partial credit expressed as explicit rules
- No hierarchical criteria
- No rubric templates in V1
- Grade boundaries optional
- Exemplar answers optional
- No nested or weighted criteria
- Criteria modifiable anytime (versioning added later)

## 6. User stories

- As a teacher, I can see criteria extracted from my marking guide document
- As a teacher, I can edit or refine extracted criteria
- As a teacher, I can manually enter criteria if no guide was uploaded
- As a teacher, I can define how many marks each criterion is worth
- As a teacher, I can add exemplar answers or key points
- As a teacher, I can see all criteria in one place
- As a teacher, I can map criteria to questions clearly
- As a teacher, I can save criteria and proceed with marking
- As the AI system, I have explicit criteria to apply when marking
- As a student (future), I can see what criteria were used to mark my work

## 7. Functional requirements

### Core behaviour

- **Criteria Extraction**: If marking guide uploaded in feature 03, criteria automatically extracted and displayed.
- **Criteria Entry**: Teacher can view extracted and edit, or manually enter if not extracted.
- **Per-Question Structure**: Criteria organised per question.
- **Mark Allocation**: Each criterion specifies marks awarded.
- **Partial Credit Rules**: Teacher can define how marks awarded for partial/incomplete answers.
- **Exemplar Answers**: Teacher can add model answers or key points (optional).
- **Criteria Editing**: Teacher can edit criteria anytime.
- **Completeness Check**: Feature 07 validates all questions have criteria.
- **Storage**: Criteria stored in structured format linked to each question.
- **Display**: Criteria visible in assessment detail and referenced when marking.

### Rules and constraints

- Each question must have at least one criterion
- Mark allocations per question must sum to total_marks
- Criteria must be clear and specific enough for consistent marking
- Exemplar answers should not reveal complete answer
- Grade boundaries must align with total marks
- Partial credit rules must be mathematically consistent

### Status / lifecycle behaviour

- **Extracted**: Criteria extracted from document, ready for review
- **Pending Review**: Teacher reviewing/editing
- **Defined**: Teacher confirmed criteria complete and ready
- **In Use**: Being applied to submissions
- **Locked**: Criteria locked for consistency (future, after marking starts)
- **Archived**: Assessment archived, criteria preserved

## 8. Data and system implications

### Core entities involved

- Assessment (parent)
- Assessment_questions (each question has criteria)
- Marking_criteria (criteria per question)
- Criterion_marks (mark allocations)
- Grade_boundaries (optional)
- Exemplar_answers (optional)
- Partial_credit_rules (rules for partial marks)

### Data inputs

- Extracted criteria from marking guide
- Manual entry by teacher
- Assessment metadata
- Question structure

### Data outputs

- Structured marking criteria table
- Mark allocation records
- Criteria mappings
- Grade boundaries
- Exemplar answers
- Versioned criteria history (future)

### Schema / backend implications

- Marking_criteria table with criteria per question
- Grade_boundaries table (optional)
- Criterion_marks (could be part of marking_criteria or separate)

### Permissions / access rules

- Only creator can edit criteria
- Workspace members (future) may have view/comment
- AI system accesses criteria via service account (read-only)
- Students may view if assessment shared (filtered)

### Privacy / security considerations

- Criteria may contain sensitive content
- Not shared by default, restricted to creator
- If shared with students, may be filtered or redacted

## 9. Edge cases and failure modes

- **Low-quality extraction**: Criteria extracted poorly; teacher must rewrite
- **Incomplete criteria**: Some questions have criteria, others don't; teacher must add
- **Mark mismatch**: Criteria marks don't sum to question marks; validation prevents proceeding
- **Ambiguous criteria**: Criteria text vague; teacher prompted to clarify
- **Conflicting partial credit rules**: Rules overlap; teacher must resolve
- **Missing exemplar answers**: Teacher wants to add but doesn't have ready; can leave blank
- **Grade boundaries mismatch**: Boundaries don't align with total marks; validation checks
- **Criteria edited after marking**: Teacher wants to change after submissions marked; tracked (future)
- **Very large number of criteria**: Question has 20+ criteria; UI must remain usable
- **Duplicate criteria**: Same text appears twice; teacher can remove

## 10. Screen impact

### New screens required

- Marking guide review and editing interface
- Criteria entry form
- Grade boundaries entry

### Existing screens impacted

- Assessment detail page (links to criteria editor)
- Assessment validation page (shows criteria completeness)
- Mark award page (displays criteria when marking)
- Student feedback/report (references criteria)

### New UI states introduced

- Criteria list per question
- Edit mode
- Add criterion form
- Exemplar answer view/edit
- Grade boundaries view/edit
- Mark allocation summary

### Screen briefs to create or update

- **05-assessment-screens/09-marking-guide-editor** (criteria editor)
- **05-assessment-screens/10-criteria-review** (displays criteria)

## 11. Component implementation notes

### Likely reusable patterns

- Form components with validation
- Data table for displaying criteria
- Expandable rows for exemplar answers
- Mark allocation input (number field)
- Delete/edit buttons
- Add new criterion button
- Confirmation workflow
- Validation error messages

## 12. Observability and supportability

### Logging / monitoring needs

- Log criteria creation and edits
- Track criteria completeness
- Monitor criteria quality
- Alert if incomplete before readiness

### Support / admin considerations

- Support team can view and help refine criteria
- If extraction poor, support can help rewrite
- Criteria history available for audit (future)

### Audit trail requirements

- Criteria creation and changes logged with timestamp
- Original extracted values preserved
- Teacher confirmation captured
- Post-marking edits flagged (future)

## 13. Acceptance criteria

1. If marking guide uploaded and processed, extracted criteria displayed for review and editing.

2. Teacher can manually add or edit criteria for any question.

3. Each criterion specifies question, criterion text, and marks allocated.

4. Partial credit rules can be defined (e.g., "3/5 for X, 1/5 for Y").

5. Optional exemplar answers can be added per criterion.

6. Mark allocation summary shown; criteria marks for question must equal question total_marks.

7. If marks don't sum correctly, validation prevents proceeding with clear error message.

8. Teacher can save criteria with confirmation that they're stored.

9. Criteria displayed when AI marks submissions and referenced in student feedback.

10. All criteria stored in structured, queryable format accessible to AI system.

## 14. QA scenarios

### Happy path

- Marking guide uploaded and criteria automatically extracted
- Teacher reviews extracted criteria, finds accurate
- Teacher clicks "Confirm Criteria"
- Criteria saved, ready for marking
- Assessment proceeds to validation

### Edge cases

- Extraction incomplete; teacher manually adds missing criteria
- Criteria marks don't sum to question marks
- Validation error prevents confirmation
- Teacher adds exemplar answers to criteria
- Question has partial credit rules ("3/5 for main concept, 1/5 for detail, 1/5 for explanation")
- Assessment has grade boundaries (A: 85–100%, B: 75–84%)

### Permission / security checks

- Only creator can view and edit criteria

### Failure / recovery checks

- Teacher deletes all criteria for question; validation catches this
- Criteria extraction fails; teacher prompted to manually enter
- Teacher edits criteria after marking started; change tracked (future)

## 15. Open questions

- **Rubric templates**: Should V1 include pre-built templates? Assuming no, add in future.
- **Criterion weighting**: Should criteria have weights? Assuming no, marks capture importance.
- **Comparative rubrics**: Compare to colleagues' rubrics? Assuming no for V1.
- **Criterion sharing**: Reuse criteria across questions? Assuming not in V1, add button in future.
- **Rich text**: Support formatting? Assuming plain text for V1.
- **Criterion analytics**: Which criteria most frequently awarded? Assuming no for V1.

## 16. Final implementation brief

**Objective**: Capture and structure marking criteria (rubric) that defines how AI will mark each question and explains marks to students.

**Core deliverables**:

1. Marking guide extraction and display
2. Criteria editing interface
3. Manual criteria entry
4. Exemplar answer support
5. Grade boundaries entry
6. Mark allocation validation
7. Criteria storage in structured format
8. Criteria display for AI marking and student feedback

**Success criteria**: Teachers complete criteria in <5 minutes (if extracted) or <15 minutes (if manual), all criteria clear and actionable for AI, marks explainable to students.

---

**Stage**: Assessment Creation and Setup (Stage 3)
**Timeline**: High priority
**Dependencies**: Feature 02 (metadata), Feature 04 (questions), Feature 03 (extraction)
**Owned by**: Marking.ai Product team

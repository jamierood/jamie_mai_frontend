# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Curriculum-Aware Marking Strategy Selection |
| Parent stage | Stage 11: Insights, Evaluations & Quality Systems |
| Sub-stage | 05-curriculum-aware-strategy-selection |
| Status | Draft |
| Priority | Low |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

A system that adapts marking behaviour, feedback tone, rubric interpretation, and AI prompt construction based on curriculum context and subject discipline. Different subjects and assessment types require fundamentally different marking approaches. This covers:

- **Subject-aware marking strategies**: Maths (procedural correctness, method demonstration, partial credit), English essays (argument structure, evidence use, grammar), Science practicals (methodology, results interpretation, safety), History (source analysis, historical context, chronological reasoning), Modern Languages (vocabulary accuracy, grammar, cultural awareness)
- **Year level awareness**: Different assessment rigour for primary, secondary, A-level, university; age-appropriate feedback language
- **Exam board alignment**: Subject to specific mark scheme rules (OCR, Edexcel, AQA, etc.); curriculum framework (GCSE, IB, AP)
- **Question type differentiation**: Multiple choice (1-click marking), short answer (template answers), extended writing (holistic rubrics), practical/lab (procedure-focused), problem-solving (working shown > answer)
- **Rubric and success criteria adaptation**: Subject-specific criteria loaded and weighted based on assessment type
- **Feedback tone and language**: Age-appropriate, subject-contextual feedback (encouraging for literacy, precise technical language for STEM)
- **Confidence and uncertainty signalling**: System flags when marking context is ambiguous (e.g., subjective essay marking) vs. objective (maths with right/wrong answers)

### Why are we building it?

Without curriculum awareness:

- AI marking engine treats all subjects the same (generic rubric, generic feedback)
- Maths marking does not check for "working shown"; English marking ignores structure; Science marking misses methodology
- Feedback is generic and not context-specific; students don't understand subject discipline
- Marking strategies don't align with exam boards or school curricula; marks may not transfer to external systems
- Teachers must heavily edit AI feedback to make it subject-appropriate
- Confidence scoring does not account for subjectivity of the discipline (essay marking is inherently uncertain; maths is not)
- Curriculum metadata is not captured or reused; every assessment starts fresh

Curriculum-aware marking means AI outputs are more accurate, feedback is discipline-appropriate, and the system learns what works for each subject. This increases adoption (teachers trust subject-specific marking more) and reduces editing burden.

### Primary user

Teachers (who set assessment context and receive subject-appropriate marking and feedback).

### Secondary users

Curriculum leaders (define subject strategies for their school), school administrators (manage curriculum metadata), exam board administrators (define mark scheme rules).

## 3. Problem to solve

### User problem

- Maths teacher uploads exam-style questions but AI marks only for correct answer, missing "show your working" requirement
- English teacher receives AI feedback that is generic ("good essay") instead of addressing argument structure or evidence
- Science teacher marks a practical report where methodology matters more than final answer; AI gives equal weight to both
- History teacher uses OCR-specific mark scheme but generic AI system doesn't know the criteria
- Teacher gets AI feedback in tone inappropriate for Year 5 students (too advanced language)
- Teacher wonders if a mark is reliable: essay marking is subjective, but AI suggests high confidence

### User outcome

- Teacher sets assessment context: "Year 9 GCSE Maths, foundation tier, procedural questions"
- AI knows to check for working shown, give partial credit for method, flag if answer is right but working is missing
- Teacher sets: "IGCSE English, extended writing, narrative"
- Feedback addresses structure, character development, vocabulary choices; tone is appropriate for secondary students
- Teacher sets: "A-level Biology practical"
- Marking prioritises experimental design, safety, data interpretation; downweights presentation
- Teacher uploads History GCSE paper; system loads OCR mark scheme rules automatically
- Marking and feedback align with OCR expectations
- Teachers see confidence scoring that reflects discipline (high confidence for maths, flagged "subjective domain" for essays)
- Teachers can see which assessment type their question matches (e.g., "procedural maths" vs. "extended writing") and adjust if needed

### Business / product outcome

- Marking.ai becomes subject-specific, not generic; competitive advantage over simpler tools
- Teachers trust AI output more because it understands their discipline
- Curriculum leaders can define school-level strategies, ensuring consistency
- Exam board partnerships become possible (load official mark schemes)
- Product can offer "subject-certified" marking (confidence that marks align with real exam boards)
- Faster teacher adoption because AI feedback requires less editing

## 4. Product context

### Where this sits in the workflow

Curriculum context is set early and influences the entire marking pipeline:

- **Assessment creation**: Teacher defines subject, year level, exam board, question type
- **Rubric selection**: System recommends subject-appropriate rubric; teacher can customize
- **Marking job setup**: Context is passed to AI engine; prompts are adapted before marking runs
- **AI marking execution**: Subject-aware prompts and rules applied; feedback is tailored
- **Feedback review**: Teacher sees feedback formatted and toned for the subject; confidence flags reflect discipline
- **Insights and analytics**: Marking patterns analysed within subject context (maths pass rates vs. essay pass rates are not comparable)

### Dependencies

- **Assessment creation and metadata**: Subject, year level, exam board information must be recorded
- **Rubric management**: Subject-specific rubrics must be defined and stored
- **AI marking engine**: Prompt engineering and strategy selection must be parameterised
- **Feedback generation**: Feedback templates and tone adjustments must be subject-aware
- **Confidence scoring**: Must account for subjective vs. objective marking
- **Curriculum data sources**: Mark scheme databases, subject frameworks

### Related product areas

- **Assessment creation**: Where curriculum context is initially defined
- **Rubric management and editing**: Subject-specific rubrics and success criteria
- **AI marking and prompting**: Prompt construction adapted to curriculum context
- **Feedback generation and review**: Tone and content tailored to subject
- **Confidence and uncertainty frameworks**: Subjective vs. objective assessment types
- **Teacher-facing insights**: Insights stratified by subject (not aggregating maths and essay marks)
- **Sharing and export**: Exported marks may need to align with external exam board formats

## 5. Scope

### In scope

- Subject identification (Maths, English, Science, History, Modern Languages, etc.) for an assessment
- Year level and age group (Primary, KS3, GCSE, A-level, IB, AP)
- Exam board mapping (Edexcel, OCR, AQA, WJEC, IB, AP, Baccalaureate, etc.)
- Question type classification (multiple choice, short answer, extended writing, practical, problem-solving, structured essay)
- Subject-specific rubric selection and adaptation
- Prompt engineering per subject (different system prompts for maths vs. English)
- Feedback tone adjustment (age-appropriate, discipline-specific)
- Confidence scoring calibration (subjective vs. objective assessment types)
- Partial credit rules (subject-specific marking rules e.g. "method shown = half mark in maths")
- Mark scheme rule application (exam board-specific rules loaded and applied)
- Curriculum framework metadata (e.g. "KS4 Maths procedures" vs. "A-level Proof and Logic")

### Out of scope

- Automatic curriculum mapping for student cohorts (assigns curricula to classes)
- Real-time curriculum updates from exam boards (load mark schemes live from external APIs)
- Cross-curriculum assessments (e.g. "English + History"; each subject marked separately)
- Predictive learning outcome tracking (predicting if student will pass final exams)
- Adaptive assessment generation (system generates questions based on student level)
- School-level curriculum planning (timetabling, sequencing of topics)
- Integration with SIS (Student Information Systems) to auto-populate curriculum data
- Machine learning to auto-classify question types (V1 requires manual specification)

### V1 product decisions

- Curriculum context set at assessment creation time; not editable after marking starts
- Subject drop-down: 10 major subjects initially (Maths, English, Science, History, Modern Languages, Geography, PE, Drama, Art, Business)
- Year level selector: Primary (KS1-2), Secondary (KS3, GCSE), Post-16 (A-level, IB, AP)
- Exam board: Freemium (generic rules) vs. specific board (Edexcel, OCR, AQA, WJEC, IB, AP)
- Question type selector: Multiple choice, short answer, structured answer, extended writing, practical, problem-solving
- Subject rubrics: Pre-built generic rubric for each subject + allow teacher customisation
- Prompt templates: 1-2 subject-specific system prompts per subject; more sophisticated prompting future
- Feedback tone: 3 levels (formal/objective for STEM, supportive for literacy, age-appropriate for primary)
- Confidence calibration: Subjective (essays, extended writing) vs. objective (maths, MC) flagged; scores adjusted accordingly
- Partial credit: Rule-based (if maths, allow 1/3 credit for correct method) applied at mark calculation
- Mark scheme rules: Generic rule set for each exam board; full integration with official mark schemes future

## 6. User stories

- As a teacher, I can select subject and year level when creating an assessment; system recommends subject-appropriate rubric and marking strategy
- As a Maths teacher, I can mark an exam-style question; AI checks for working shown and gives partial credit for correct method even if answer is wrong
- As an English teacher, I can mark an essay; AI focuses feedback on structure, argument, evidence, and tone appropriate for the year group
- As a Science teacher, I can mark a practical report; rubric weights methodology and results interpretation above presentation
- As a teacher with OCR GCSE, I can select "OCR" as exam board; system applies OCR-specific mark scheme rules
- As a History teacher, I can mark source analysis; AI feedback addresses source evaluation, historical context, and use of evidence
- As a primary teacher, I can mark creative writing; feedback uses encouraging, age-appropriate language (not academic jargon)
- As a teacher, I can see a confidence flag on essay marks indicating "subjective assessment; teacher review recommended" vs. "objective mark; high confidence"
- As a curriculum leader, I can define school-level marking strategy for Maths (e.g., "always require method, award partial credit for correct reasoning")
- As a teacher, I can see my maths and English insights separately (not aggregated), because they measure different constructs

## 7. Functional requirements

### Core behaviour

- **Context specification**: Teacher selects subject, year level, exam board, question type at assessment creation; saved in assessment record
- **Rubric selection**: Based on subject and question type, system recommends rubric; teacher can accept, edit, or choose alternative
- **Prompt adaptation**: Subject-specific system prompt is loaded from template library; passed to AI engine with assessment context
- **Feedback customisation**: Feedback generated in subject-appropriate tone; templates for common subject-specific comments
- **Partial credit rules**: If assessment is maths/physics and question type is "working shown", AI engine applies partial credit logic
- **Confidence adjustment**: Confidence score calibrated for subject (maths = higher confidence, essays = flagged as subjective)
- **Mark scheme rules**: If exam board is selected, exam board-specific rules are loaded; marks are adjusted to align (e.g. OCR rules applied)
- **Curriculum metadata display**: Assessment detail shows subject, year level, exam board; teachers can review context
- **Strategy explanation**: Teacher can view "why this strategy was chosen" (e.g., "Maths + partial credit: method shown is valued equally with correct answer")

### Rules and constraints

- Curriculum context is immutable after marking starts (prevents inconsistent mark application)
- Subject must be one of supported list (10 major subjects in V1)
- Year level must align with subject (e.g., can't select "A-level" for Primary)
- Exam board is optional; if not specified, generic marking rules apply
- Question type is recommended but teacher can override
- Feedback tone is applied consistently; teacher can customize individual feedback after marking
- Partial credit rules are applied automatically; teacher can override mark if needed
- Confidence scores must account for subject (no >95% confidence on essay marking)
- Mark scheme rules are applied at calculation time; if conflict, teacher is prompted to resolve

### Status / lifecycle behaviour

- **Assessment context states**:
  - CREATING: Teacher setting up assessment; subject/year/question type can be changed
  - CONTEXT_SET: Assessment ready to mark; context locked and immutable
  - MARKING_IN_PROGRESS: Context cannot be changed once first mark is submitted
  - MARKED: Context is archived with assessment; available for future reference
- **Rubric state**:
  - RECOMMENDED: System has suggested rubric based on subject and question type
  - ACCEPTED: Teacher confirms recommended rubric; used for marking
  - CUSTOMISED: Teacher has edited rubric; custom rubric used
  - REPLACED: Teacher chose different rubric; new rubric used

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `assessments` | Assessment metadata including subject, year level, exam board, question type |
| `curricula` | Curriculum metadata: subject definitions, year levels, exam boards |
| `subject_rubrics` | Pre-built rubrics for each subject and question type |
| `rubric_versions` | Versioning of rubrics (teacher customisations or updates) |
| `marking_strategies` | Mapping of curriculum context to marking strategy (prompts, rules, feedback tone) |
| `exam_board_rules` | Mark scheme rules and requirements for each exam board |
| `question_types` | Classification of question types and their properties |
| `feedback_templates` | Subject-specific feedback comment templates |
| `confidence_calibration` | Confidence score adjustments per subject and question type |
| `assessment_context_log` | Immutable record of context choices at assessment creation |

### Data inputs

- Subject (text or ID from taxonomy)
- Year level or age group (primary, secondary, post-16)
- Exam board (if applicable)
- Question type (classification)
- Custom rubric (if teacher overrides)
- Assessment name and description

### Data outputs

- Selected rubric (subject-appropriate, loaded into marking interface)
- Marking strategy (prompts, rules, feedback templates)
- Mark scheme rules (exam board-specific rules to apply)
- Feedback generated (subject-appropriate tone, language, structure)
- Confidence scores (adjusted for subject and assessment type)
- Curriculum metadata (stored with assessment for auditing and insights)

### Schema / backend implications

- `assessments` table: Add columns: subject_id, year_level, exam_board_id, question_type_id, rubric_id, marking_strategy_id, context_set_at (timestamp)
- `curricula` table: subject_id, subject_name, description, supported_year_levels (JSON), supported_exam_boards (JSON)
- `subject_rubrics` table: subject_id, question_type_id, rubric_name, rubric_data (JSON), created_at
- `marking_strategies` table: strategy_id, subject_id, question_type_id, system_prompt (text), feedback_templates (JSON), partial_credit_rules (JSON), confidence_adjustment_factor (float)
- `exam_board_rules` table: exam_board_id, subject_id, rule_name, rule_description, rule_logic (JSON), min_mark, max_mark
- `question_types` table: type_id, type_name (multiple_choice, short_answer, etc.), properties (JSON)
- Indexes: assessment_id, subject_id, exam_board_id for fast lookup
- Denormalisation: Assessment detail page includes subject_name, year_level_name, exam_board_name for readability

### Permissions / access rules

- **Teacher**: Can view and set curriculum context for own assessments
- **Curriculum leader**: Can view and modify subject rubrics for school
- **Admin**: Can view all curricula, exam board rules; manage taxonomy
- **Support**: Can view context for debugging

### Privacy / security considerations

- Exam board mark scheme data may be proprietary; ensure licensing compliance
- Curriculum data is not sensitive; can be cached and optimised for performance
- Assessment context is recorded immutably for compliance and auditing

## 9. Edge cases and failure modes

- **Unsupported subject**: Teacher selects a subject not in V1 list (e.g., "Classical Studies"); system shows "not yet supported; use generic marking"
- **Conflicting context**: Teacher selects "OCR A-level" but earlier said "Year 5"; system warns about mismatch; teacher must correct
- **No rubric for combination**: Subject + question type combination has no pre-built rubric; system suggests closest match or blank template
- **Mark scheme rule conflict**: Exam board rule conflicts with teacher's custom rubric; system flags and asks teacher to resolve
- **Feedback tone not applied**: If feedback generation fails, feedback is shown in default tone; teacher can re-generate with explicit tone
- **Partial credit misapplication**: If student answer doesn't fit expected format, partial credit logic may not apply correctly; teacher can override mark
- **Confidence too high for subjective domain**: System generates 92% confidence on essay mark; confidence is capped at 70% for subjective assessment type
- **Context changed mid-assessment**: If system error causes context to be lost, assessment uses last known context; audit log shows discrepancy
- **Year level ambiguity**: Teacher marks "GCSE" but system unclear if final year GCSE or early GCSE prep; teacher clarifies in UI
- **Exam board update**: Exam board releases new mark scheme; existing assessments use old scheme; system flags for manual review

## 10. Screen impact

### New screens required

- **Curriculum Context Selector** (part of assessment creation): Subject, year level, exam board, question type dropdowns + explanatory text
- **Rubric Selector Modal**: Shows recommended rubric + list of alternatives; preview of rubric before selection
- **Curriculum Details Panel**: Shows selected context, allows review before marking starts

### Existing screens impacted

- **Assessment Creation Form**: Add curriculum context section before marking configuration
- **Assessment Overview/Detail Page**: Display selected subject, year level, exam board, question type prominently
- **Marking Interface**: Show subject icon/label; apply subject-specific feedback templates
- **Confidence Badge**: Show confidence with subject-appropriate label (e.g., "High confidence (objective)" vs. "Subjective assessment; verify manually")
- **Insights Dashboard**: Stratify metrics by subject (separate maths and English statistics)
- **Student Feedback View**: Feedback shown in subject-appropriate tone and language

### New UI states introduced

- Curriculum context loading (fetching rubrics, strategies for selected subject)
- Rubric selection in progress
- Context locked (immutable after marking starts)
- Confidence flag for subjective assessment type
- Subject-specific colour coding in UI (e.g., Maths = blue, English = green)
- Exam board rule conflict (warning banner)

### Screen briefs to create or update

Screen briefs should define:

- Curriculum selector layout (subject dropdown, year level, exam board, question type, explanatory help text)
- Rubric preview modal (rubric name, criteria list, weightings, preview of applied rubric)
- Assessment detail panel showing curriculum context (how prominently to show, where to place in hierarchy)
- Confidence badge design for subjective vs. objective assessment
- Feedback tone options (how teacher can adjust tone if needed)
- Subject-stratified insights view (showing metrics separated by subject)

## 11. Component implementation notes

Curriculum context is threaded through multiple layers:

### Components

- `CurriculumContextSelector`: Dropdown group for subject, year level, exam board, question type
- `RubricSelector`: Modal to preview and select rubric based on curriculum context
- `CurriculumContextDisplay`: Badge/panel showing selected context (for assessment detail page)
- `SubjectIcon`: Visual indicator of subject (used throughout UI)
- `ConfidenceBadge`: Displays confidence with subject-appropriate label
- `FeedbackToneSelector`: (Optional) allows teacher to adjust feedback tone

### Utilities

- `lib/curriculum/subjects.ts`: Subject taxonomy (list of supported subjects, properties, icon mappings)
- `lib/curriculum/year-levels.ts`: Year level definitions (Primary, KS3, GCSE, A-level, IB, AP)
- `lib/curriculum/exam-boards.ts`: Exam board definitions and mark scheme rule mappings
- `lib/curriculum/question-types.ts`: Question type taxonomy and properties
- `lib/curriculum/rubric-loader.ts`: Load appropriate rubric based on subject + question type
- `lib/curriculum/marking-strategy.ts`: Select and apply marking strategy (prompts, rules, feedback templates)
- `lib/curriculum/confidence-calibration.ts`: Adjust confidence scores based on subject objectivity
- `lib/curriculum/feedback-templates.ts`: Subject-specific feedback comment templates

### Hooks

- `useCurriculumContext`: Load and manage curriculum metadata for assessment
- `useRubricSelection`: Handle rubric lookup and selection
- `useMarkingStrategy`: Load strategy based on curriculum context
- `useConfidenceAdjustment`: Calculate adjusted confidence for subject

### Likely reusable patterns

- **Taxonomy loader**: Reusable logic to load and cache curriculum metadata (subjects, year levels, exam boards)
- **Rule application**: Reusable pattern to apply exam board and subject-specific rules to marks
- **Feedback templating**: Reusable template system for subject-specific feedback comments
- **Context immutability**: Reusable pattern to lock assessment context after marking starts
- **Metadata denormalisation**: Reusable pattern to cache curriculum metadata on assessment record for fast retrieval

## 12. Observability and supportability

### Logging / monitoring needs

- Curriculum context selection patterns (which subject/exam board combinations most common)
- Rubric selection rates (which rubrics are chosen vs. recommended; indicates if recommendations are good)
- Marking strategy performance by subject (do maths marks differ when strategy is applied vs. not)
- Confidence score distributions by subject (do subjective assessments have lower confidence as expected)
- Feedback tone application success (how often feedback matches expected tone)
- Exam board rule conflict frequency (how often rules conflict with custom rubrics)

### Support / admin considerations

- Curriculum metadata admin panel (manage subjects, year levels, exam boards, rules)
- Mark scheme update interface (import new exam board rules when released)
- Rubric health dashboard (which rubrics are most used, which have high edit rates)
- Strategy tuning interface (adjust feedback templates, partial credit rules, confidence adjustments)
- Assessment context audit (view context choices for compliance review)

### Audit trail requirements

- `assessment_context_log`: assessment_id, subject_id, year_level, exam_board_id, question_type_id, set_by_user_id, set_at_timestamp
- `rubric_selection_log`: assessment_id, recommended_rubric_id, selected_rubric_id, is_customised, selected_by_user_id, timestamp
- `mark_scheme_rule_application_log`: assessment_id, rule_id, applied, conflict_detected, teacher_override, timestamp
- `curriculum_updates_log`: curriculum_id, field_changed, old_value, new_value, updated_by_user_id, timestamp

## 13. Acceptance criteria

1. Teacher can select subject, year level, exam board, and question type when creating an assessment; selections are stored immutably.

2. Based on subject and question type, system recommends a pre-built rubric; teacher can accept, edit, or replace it; selected rubric is used for marking.

3. Marking strategy (prompts, rules, feedback templates) is correctly applied based on curriculum context; generated feedback reflects subject discipline and tone.

4. For maths/physics assessments with "working shown" questions, partial credit is correctly applied: student with correct method but wrong answer receives partial marks.

5. Confidence scores are appropriately calibrated for subject: maths/MC questions show high confidence (>80%); essay/subjective assessments flagged with "subjective assessment; verify manually" and confidence capped at 70%.

6. When exam board is specified (e.g. OCR GCSE), exam board-specific mark scheme rules are loaded and applied; marks align with exam board requirements.

7. Curriculum context is immutable after marking starts; if teacher attempts to change context, system prevents change and shows warning.

8. Assessment detail page displays curriculum context prominently (subject, year level, exam board, question type); teacher can review context choices.

9. Feedback generated uses subject-appropriate tone and language; English essay feedback addresses structure and argument; Maths feedback acknowledges method vs. answer distinction.

10. Insights dashboard stratifies metrics by subject; maths and English pass rates are shown separately (not aggregated as if they measure the same thing).

## 14. QA scenarios

### Happy path

- Teacher creates GCSE Maths assessment, selects "structured questions" as question type
- System recommends "GCSE Maths procedural" rubric with weightings (method 50%, answer 50%)
- Teacher accepts rubric
- Teacher uploads 5 exam-style questions
- Teacher marks first question; AI checks for working shown, awards partial credit where method is correct but answer is wrong
- Feedback addresses both method and answer
- Confidence shown as "High confidence (objective assessment)"
- Teacher marks remaining questions with same strategy applied consistently
- Insights dashboard shows maths results separately from other subjects

### Edge cases

- Teacher creates assessment, selects subject "Classics" which is not yet supported; system shows "Subject not yet supported; use generic marking"
- Teacher selects "A-level" year level but "Primary" subject; system warns "Year level and subject don't match"
- Teacher selects "IB English Literature" exam board; system loads IB mark scheme rules; assessment context shows "IB" badge
- Question type is "extended writing" but subject is "Maths"; system warns "uncommon combination; verify question type"
- Teacher marks 3 submissions before realising subject is wrong; context is locked; teacher must create new assessment with correct subject

### Permission / security checks

- Teacher cannot view curriculum metadata for other schools (only own school's curricula)
- Curriculum leader can edit subject rubrics; changes apply to future assessments
- Admin can view and modify exam board rules
- Support can view context for debugging but cannot edit

### Failure / recovery checks

- Rubric load fails (database error); system shows generic blank rubric; teacher can proceed or retry
- Mark scheme rule application fails; system logs error; mark calculated without rule; teacher notified
- Feedback generation fails to apply subject-specific tone; feedback shown in default tone; teacher can re-generate
- Curriculum data is stale (new exam board rules released); system flags for admin review; old rules applied until updated

## 15. Open questions

- **Exam board partnerships**: Should Marking.ai partner with exam boards to load official mark schemes? Assuming no partnerships in V1; future if demand is high.
- **Question type auto-classification**: Should system auto-detect question type from question text? Assuming manual specification in V1; ML-based auto-classification future.
- **Cross-curricular assessments**: Should system support assessments that blend subjects (e.g., science + literacy)? Assuming single-subject focus in V1.
- **Regional curricula variants**: Should system support different curricula for different regions (England, Scotland, Wales, Northern Ireland, international)? Assuming broad support in V1; detailed regional rules future.
- **Curriculum updates**: How often should exam board rules be updated (termly, annually)? Assuming manual admin updates; automated updates future.
- **Subject-specific plugins**: Should schools be able to define custom subjects and strategies? Assuming no in V1; custom subject creation added if demand is high.
- **Confidence overrides**: Should teacher be able to override confidence scores? Assuming confidence is informational only; teacher can always override mark regardless.
- **Feedback tone customisation**: Can teacher fine-tune feedback tone beyond preset options? Assuming preset options in V1; advanced customisation future.

## 16. Final implementation brief

**Objective**: Adapt marking strategies, feedback, and confidence assessment based on curriculum context, ensuring that AI output respects subject discipline, exam board requirements, and pedagogical expectations.

**Core deliverables**:

1. Curriculum context specification: Subject, year level, exam board, question type selected at assessment creation
2. Subject-appropriate rubric selection: Pre-built rubrics loaded based on subject and question type; teacher can customise
3. Marking strategy adaptation: Subject-specific prompts, rules, and feedback templates applied during marking
4. Partial credit rules: Maths/physics assessments award partial credit for correct method; implemented at calculation
5. Confidence calibration: Subjective assessments (essays) flagged and capped at 70% confidence; objective (maths) scores higher confidence
6. Exam board rule application: Mark scheme rules loaded and applied; marks align with OCR, Edexcel, AQA, etc. requirements
7. Feedback customisation: Subject-appropriate tone (formal for STEM, supportive for literacy, age-appropriate for primary)
8. Context immutability: Curriculum context locked after marking starts; prevents inconsistent mark application
9. Insights stratification: Metrics separated by subject (maths and English pass rates shown independently)
10. Assessment documentation: Context recorded immutably for audit and compliance

**Success criteria**: Teachers can quickly configure assessment context; marking strategies are applied consistently and correctly per subject; feedback reflects discipline and age-group; exam board alignment is demonstrable; confidence scores appropriately reflect assessment objectivity; curriculum context is preserved for compliance.

---

**Stage**: Insights, Evaluations & Quality Systems (Stage 11)
**Timeline**: Low priority; after core marking workflows
**Dependencies**: Assessment creation workflow, Rubric management system, AI marking engine (prompt-based), Confidence framework
**Owned by**: Marking.ai Product team with curriculum and subject matter expert input

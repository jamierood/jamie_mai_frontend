# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Confidence and Uncertainty Framework |
| Parent stage | Stage 11: Insights, Evaluations & Quality Systems |
| Sub-stage | 03-confidence-and-uncertainty-framework |
| Status | Draft |
| Priority | Medium |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

A system for the marking engine to express confidence in its outputs, and for the interface to communicate uncertainty to teachers in calm, informative language. This covers:

- **Per-question confidence scores**: AI generates a confidence score (0-100%) alongside each mark, reflecting how certain it is in that specific mark
- **Uncertainty indicators**: Visual cues (colour, icons) showing teachers which marks have lower confidence and may need additional review
- **Low-confidence flags and recommendations**: Marks below a threshold (e.g., <60% confidence) are proactively flagged, with a suggestion to review
- **Confidence-based review prioritisation**: Teachers can sort by confidence to focus review effort on the most uncertain marks
- **Confidence explanations**: Where possible, show why confidence is low (e.g., "handwriting unclear", "rubric ambiguous for this response")
- **Uncertainty budgets**: Track aggregate confidence across a submission and class to help teachers gauge overall marking reliability
- **Calibration monitoring**: Verify that confidence scores match actual accuracy (high confidence = correct marks)
- **Calm, non-alarming language**: Use neutral terminology ("needs review", "double-check") rather than negative framing ("error", "failed")

### Why are we building it?

Teachers must trust marking, but AI is not perfect. Without expressing uncertainty:

- Teachers are over-confident in marks that should be questioned
- Low-confidence marks get marked as final without review
- Teachers waste time reviewing high-confidence marks that are likely correct
- Product feels opaque (why should I trust this mark?)
- Edge cases are hidden rather than surfaced
- Teachers cannot make informed decisions about which marks to prioritise for review

Expressing uncertainty helps teachers use AI marking wisely: trust high-confidence marks, scrutinise low-confidence ones, and focus review effort where it matters most.

### Primary user

Teachers (using marks and making review decisions).

### Secondary users

Support (troubleshooting confidence issues), product team (monitoring confidence calibration).

## 3. Problem to solve

### User problem

- Teacher reviews a mark marked as final; no indication whether AI was confident
- Teacher gets low-quality feedback for a submission; only after reading does she realise the AI was uncertain
- Teacher has 50 submissions to review; doesn't know where to focus (review all 50 or just the risky ones?)
- Teacher sees confidence score but doesn't understand what it means or why it's low
- Teacher marks a question as final; later discovers mark was wrong; trusts the system less

### User outcome

- Teachers see confidence indicators (colour, icons) for each mark; high confidence = green, low confidence = amber/orange
- Low-confidence marks (<50% confidence) are flagged with a gentle suggestion: "This mark may need a closer look"
- Teachers can sort submission marks by confidence (ascending) to review the most uncertain ones first
- When confidence is low, system suggests why (e.g., "handwriting is unclear", "rubric interpretation uncertain")
- Teachers feel in control of quality: they decide whether to trust or review, informed by confidence data
- High-confidence marks feel safe to mark as final without review

### Business / product outcome

- Teachers use AI marking confidently and appropriately
- Review effort is optimised (focus on risky marks, trust high-confidence ones)
- Product trust increases (confidence scores back up product integrity)
- Fewer customer complaints about mark quality (uncertain marks are caught before they get to students)
- Better outcomes for students (fewer incorrect marks reach them)

## 4. Product context

### Where this sits in the workflow

Confidence indicators appear throughout:

- **Mark generation**: AI generates mark + confidence score
- **Mark review**: Teachers see confidence colour/icon; can sort by confidence to prioritise review
- **Marking completion**: Overall confidence aggregate shown (e.g., "95% of class high-confidence"; helps teacher decide if submission batch is ready)
- **Submission summary**: Confidence indicators shown for all questions; helps teacher assess overall reliability
- **Sharing with students**: Confidence does not appear in student-facing feedback (internal only)

### Dependencies

- **Marking pipeline**: Confidence computed alongside marks
- **Rubric and prompt design**: Quality of rubric/prompt affects confidence (unclear rubric → lower confidence)
- **Extraction quality**: If text extraction is poor, confidence drops
- **Data model**: Confidence scores stored and queryable

### Related product areas

- **Marking workflows**: Confidence is central to mark review and editing
- **Feedback generation**: Confidence affects feedback clarity and tone
- **Insights and quality**: Confidence calibration is monitored to ensure scores are trustworthy
- **Submission summary**: Confidence aggregates help teachers assess overall marking reliability

## 5. Scope

### In scope

- Per-question confidence scores (0-100% scale) computed by marking engine
- Confidence colour indicators (green ≥75%, amber 50-74%, red <50%)
- Low-confidence flag and review recommendation (marks below threshold flagged)
- Confidence explanations (why is confidence low? stored as structured data)
- Confidence-based sorting (sort marks by confidence ascending to review uncertain ones first)
- Confidence aggregate (submission-level: % of marks in each confidence band)
- Confidence visualisation (colour-coded list, badge, optional mini histogram)
- Confidence in feedback (feedback quality also has confidence; low confidence → softer language)
- Confidence caveats (display phrase like "AI is uncertain here" without alarm)
- Uncertainty budget (class-level: what % of marks have low confidence? helps teacher assess class readiness)
- Calibration monitoring (internal; verify confidence matches actual accuracy)
- Confidence trends (is confidence improving over time? indicates whether marking is getting better)

### Out of scope

- Explainability of individual marks (why is this mark wrong? out of scope; separate from confidence)
- Probabilistic distributions (confidence is single 0-100% score; not Bayesian distributions)
- Student-facing confidence (students don't see confidence scores; only see marks)
- Confidence in feedback tone (using different feedback language based on confidence; handled separately in feedback generation)
- Automatic mark rejection (low confidence does not auto-reject; human review required)
- Confidence thresholds per rubric (all rubrics use same thresholds initially; can be customised later)

### V1 product decisions

- Confidence scale: 0-100%, where 100% = AI is very confident in this mark
- Colour coding: Green ≥75% (high confidence), Amber 50-74% (medium, review recommended), Red <50% (low, flag for review)
- Low-confidence threshold: Marks <60% confidence are flagged with recommendation to review
- Confidence explanations: Structured list (e.g., ["rubric_ambiguous", "low_score_variance", "unclear_handwriting"])
- Confidence aggregate: submission shows % of marks in high/medium/low confidence bands
- Confidence in feedback: Feedback also tagged with confidence (high/medium/low); low-confidence feedback uses softer language
- Language: Use calm framing ("needs review", "double-check", "AI is uncertain here") not "error" or "failed"
- Confidence trends: Track aggregate confidence week-over-week; display trend in insights dashboard
- Calibration: Monitor correlation between confidence and actual accuracy (target: >0.7 correlation)
- Thresholds editable by admin but not by individual teachers (global setting for now)

## 6. User stories

- As a teacher, I can see confidence colour (green/amber/red) for each mark, indicating how certain the AI is
- As a teacher, I can sort marks by confidence (low to high) to prioritise review of the most uncertain marks
- As a teacher, I see a low-confidence flag ("AI is uncertain here; please double-check") for marks below 60% confidence
- As a teacher, I can see why confidence is low for a mark (e.g., "rubric is ambiguous", "handwriting is unclear")
- As a teacher, I can see a submission-level confidence summary (e.g., "12/15 marks are high-confidence; 3 need review")
- As a teacher, I trust high-confidence marks (≥75%) more; I feel safe marking them as final without review
- As a teacher, I focus my review effort on amber and red marks; I skip green marks unless I spot an obvious error
- As the team, I can verify that confidence scores are well-calibrated (high confidence ↔ correct marks)
- As a teacher, I can see trends: "Confidence improving over last week" helps me assess marking quality
- As the system, I express uncertainty in feedback too: low-confidence feedback uses softer language

## 7. Functional requirements

### Core behaviour

- **Confidence generation**: Marking engine computes confidence (0-100%) for each mark; stored with mark in database
- **Colour coding**: UI displays confidence as colour: green (≥75%), amber (50-74%), red (<50%)
- **Low-confidence flag**: Marks <60% confidence show flag ("AI is uncertain here; please review")
- **Confidence explanations**: When confidence is low, UI shows structured list of reasons (e.g., "rubric ambiguous", "unclear handwriting", "low agreement between interpretations")
- **Sorting by confidence**: Mark review list can be sorted by confidence (ascending); most uncertain marks shown first
- **Submission summary**: Submission detail view shows confidence aggregate: "13/15 marks high-confidence, 2/15 medium"
- **Confidence in feedback**: Feedback text is also tagged with confidence; low-confidence feedback includes disclaimer ("AI is uncertain in this area")
- **Confidence badge**: Each mark shows confidence visually: colour dot or icon, plus optional % value
- **Confidence tooltip**: Hover shows confidence % and explanation if available
- **Confidence trends**: Dashboard shows confidence trend over last 4 weeks: is marking becoming more certain?
- **Uncertainty budget**: Class-level view shows % of marks in each confidence band; helps teacher gauge overall marking reliability
- **Alert on low aggregate**: If >50% of class has low-confidence marks, system alerts teacher ("Many marks have low confidence; recommend full review before releasing to students")

### Rules and constraints

- Confidence scores are required for all marks (no mark without confidence)
- Confidence is immutable once generated (reflects AI's original certainty, not updated after review)
- Low-confidence flags are shown to teachers but not students
- Confidence explanations are structured (predefined list; not free text)
- Confidence colour coding applies uniformly (no per-rubric or per-question variation in thresholds)
- Confidence in feedback is a derived signal (computed based on mark confidence + feedback quality)
- Sorting by confidence is optional; default sort is by question or student
- Confidence trends require ≥3 data points (avoid showing trends from single submission)
- Confidence aggregate rounded to nearest %; shown as percentages not raw counts
- Teachers can view but not edit confidence scores; only support/admin can manually adjust

### Status / lifecycle behaviour

- **Confidence states**:
  - COMPUTED: AI has generated confidence score; displayed to teacher
  - REVIEWED: Teacher has viewed mark with confidence indicator; acknowledged uncertainty
  - FINALIZED: Teacher has marked submission complete; low-confidence marks remain flagged (not hidden)
  - ADJUSTED_BY_TEACHER: Teacher has edited the mark; original confidence score retained as historical reference (shows what AI was confident in vs. what teacher decided)

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `marks` | Stores mark + confidence_score (0-100) |
| `mark_confidence_explanations` | Structured list of reasons why confidence is low (rubric_ambiguous, unclear_handwriting, etc.) |
| `feedback` | Stores feedback + confidence_score |
| `confidence_metrics` | Pre-computed aggregates (% high/medium/low confidence by question, by submission, by class) |
| `confidence_trends` | Weekly confidence aggregates for trend analysis |
| `confidence_calibration` | Correlation between confidence scores and actual mark accuracy |

### Data inputs

- Confidence score (0-100) from marking engine
- Confidence explanations (structured list) from marking engine
- Teacher mark edits (when teacher edits, original confidence retained)
- Mark accuracy data (from quality evaluation framework) used for calibration analysis

### Data outputs

- Confidence colour (green/amber/red) for UI rendering
- Low-confidence flag display in mark review
- Confidence explanations shown to teacher
- Submission-level confidence aggregate (% high/medium/low)
- Class-level confidence aggregate
- Confidence trend (week-over-week chart)
- Calibration score (correlation; used for monitoring, not displayed to teachers)
- Alert if aggregate confidence is too low

### Schema / backend implications

- `marks` table add column: confidence_score (integer, 0-100), confidence_source (marking_engine, manual_adjustment)
- `mark_confidence_explanations` table: mark_id, explanation_code (rubric_ambiguous, low_agreement, unclear_handwriting, low_score_variance, multiple_valid_interpretations), explanation_text (translated)
- `feedback` table add column: confidence_score (0-100)
- `confidence_metrics` table: computed_date, question_id (optional), submission_id (optional), class_id (optional), high_confidence_pct, medium_confidence_pct, low_confidence_pct, sample_size
- `confidence_trends` table: trend_date, class_id, high_confidence_pct, medium_confidence_pct, low_confidence_pct
- `confidence_calibration` table: calibration_date, confidence_range (e.g., "75-100"), accuracy_rate, correlation_coefficient
- Indexes: mark_id, submission_id, question_id, confidence_score for sorting and filtering
- RLS policy: teachers see confidence for own submissions; students do not see confidence

### Permissions / access rules

- **Teachers**: Can view confidence scores, colour indicators, explanations, and aggregates for own submissions
- **Students**: Cannot see confidence scores (internal signal only)
- **Support/Admin**: Can view confidence scores and calibration data; can manually adjust if needed (rare)
- **Marking.ai team**: Can view calibration metrics and trends in internal dashboards

Enforced at API level (return confidence only if user owns submission or is support/admin).

### Privacy / security considerations

- Confidence scores do not expose PII (they are numeric)
- Explanations are predefined; no free-text that could expose sensitive information
- Confidence trends are aggregated and anonymised
- Individual teacher's confidence scores are not visible to other teachers
- Calibration data is internal only (not exposed to any external user)

## 9. Edge cases and failure modes

- **Confidence not computed**: Marking engine fails to compute confidence for a question; score defaults to 50% (medium confidence); flag shown to teacher ("AI confidence unavailable; please review")
- **All marks high confidence**: Class shows 100% high-confidence marks; could indicate overconfidence or excellent marking. Team monitors calibration to verify
- **Confidence changes unexpectedly**: Confidence drops from 80% to 40% for similar question types; team investigates (rubric change? new question format?)
- **Teacher edits low-confidence mark**: Teacher changes low-confidence mark; original confidence retained for analysis; new mark (if different) has no confidence (teacher's judgment takes precedence)
- **Confidence explanation missing**: Confidence is low but explanation list is empty; UI shows "AI is uncertain here" without specific reason
- **Very small class**: Confidence aggregate for 3 students may be noisy; metrics shown but marked as "low sample size"
- **No calibration data yet**: For new question type, calibration cannot be verified; confidence scores shown with caveat ("not yet validated")
- **Confidence UI on mobile**: Confidence colour badges may be hard to see on small screens; text label added ("High confidence") alongside colour

## 10. Screen impact

### New screens required

None directly; confidence is integrated into existing mark review and summary screens.

### Existing screens impacted

- **Mark review list**: Add confidence colour dot/badge to each mark; add low-confidence flag; add sort by confidence option
- **Mark detail / edit view**: Show confidence % and explanations prominently; show original confidence if teacher edited
- **Submission summary**: Add confidence aggregate card ("13/15 high, 2/15 medium")
- **Marking complete / submission ready screen**: Add confidence alert if >50% low-confidence marks ("Review recommended before finalising")
- **Insights dashboard**: Add confidence trend chart (week-over-week aggregate)
- **Feedback display**: If feedback confidence is low, add disclaimer ("AI is uncertain in this area")

### New UI states introduced

- Confidence colour coding (green/amber/red badge)
- Low-confidence flag with icon ("AI is uncertain here")
- Confidence tooltip (% + explanations on hover)
- Confidence explanations list (structured, short phrases)
- Confidence aggregate display (% high/medium/low with optional mini-histogram)
- Confidence trend chart (line chart over time)
- No confidence available (error state; shows "Confidence unavailable")
- Confidence alert (prominent banner if aggregate is too low)

### Screen briefs to create or update

Screen briefs for:
- Mark review list with confidence sorting and flags
- Submission summary with confidence aggregate
- Confidence explanations UI (how to display structured reasons)
- Marking completion checkpoint (confidence aggregate alert if needed)
- Insights confidence trend chart

## 11. Component implementation notes

Confidence is integrated throughout the marking workflow.

### Components

- `ConfidenceBadge`: Displays confidence colour (green/amber/red) + optional % value
- `LowConfidenceFlag`: Shows flag and explanation when confidence <60%
- `ConfidenceExplanations`: Displays structured list of reasons why confidence is low (e.g., "Rubric is ambiguous", "Unclear handwriting")
- `ConfidenceAggregate`: Shows submission-level summary ("13/15 high-confidence, 2/15 medium")
- `ConfidenceTrend`: Line chart showing class-level confidence over time
- `ConfidenceSortableList`: Mark list that can be sorted by confidence (ascending to review uncertain ones first)
- `UncertaintyBudget`: Class-level view showing % of marks in each confidence band

### Utilities

- `lib/confidence/colors.ts`: Map confidence % to colour (green/amber/red)
- `lib/confidence/thresholds.ts`: Define confidence thresholds (high ≥75%, medium 50-74%, low <50%, flag <60%)
- `lib/confidence/aggregates.ts`: Compute submission and class-level confidence aggregates
- `lib/confidence/explanations.ts`: Predefined explanation codes and translations
- `lib/confidence/calibration.ts`: Compute confidence calibration (correlation with accuracy)
- `lib/confidence/trends.ts`: Compute confidence trends over time

### Hooks

- `useConfidenceBadge`: Determine colour and display value for a confidence score
- `useConfidenceExplanations`: Load and format explanation list for a mark
- `useConfidenceAggregate`: Compute submission-level confidence summary
- `useConfidenceSort`: Handle sorting marks by confidence
- `useConfidenceTrends`: Load and display confidence trend data

### Likely reusable patterns

- **Threshold-based colouring**: Reusable pattern to map numeric values to colour bands (applicable to other metrics)
- **Structured explanations**: Reusable pattern for displaying predefined explanations with translations
- **Confidence aggregation**: Reusable logic to compute percentages in confidence bands
- **Trend charting**: Reusable pattern for rendering trends over time

## 12. Observability and supportability

### Logging / monitoring needs

- Confidence score distribution (histogram): are most marks high/low/medium confidence? helps detect shifts
- Confidence trend: week-over-week aggregate confidence; alerts if confidence drops >10 percentage points
- Calibration monitoring: correlation between confidence and accuracy; alerts if <0.7 correlation
- Low-confidence flag usage: how often are low-confidence marks flagged? are teachers acknowledging them?
- Teacher edits to low-confidence marks: are teachers more likely to edit low-confidence marks? (should be yes)
- Confidence explanations: which explanations are most common? helps identify systemic issues

### Support / admin considerations

- Confidence monitoring dashboard: overall confidence trend, calibration status, alert history
- Manual confidence adjustment: if confidence score is clearly wrong, support can manually correct
- Threshold adjustment: admin can adjust high/medium/low thresholds (currently 75%/50% boundaries)
- Calibration audit: support can check if confidence is well-calibrated for specific question types
- Alert management: support can acknowledge or dismiss confidence alerts

### Audit trail requirements

- `confidence_events` log: mark_id, confidence_score, source (marking_engine or manual_adjustment), timestamp, explanations
- `confidence_views` log: user_id, submission_id, timestamp, sorted_by_confidence (yes/no), low_confidence_flags_reviewed
- `calibration_checks` log: check_date, correlation_coefficient, status (well_calibrated or needs_attention), alert_sent

## 13. Acceptance criteria

1. Marking engine computes confidence score (0-100%) for each mark; confidence score is stored with the mark and displayed to teachers.

2. Confidence is colour-coded: green (≥75%), amber (50-74%), red (<50%); colour is visible in mark review lists and submission summaries.

3. Marks with confidence <60% display a low-confidence flag ("AI is uncertain here; please review") in the mark review interface.

4. Confidence explanations (structured list: rubric_ambiguous, unclear_handwriting, low_score_variance, etc.) are shown when confidence is low; explanations are accurate and helpful.

5. Teachers can sort mark review list by confidence (ascending); most uncertain marks appear first, enabling focused review.

6. Submission summary displays confidence aggregate: "X/Y marks high-confidence, Z/Y medium-confidence"; aggregate is accurate.

7. Confidence trend is calculated and displayed (week-over-week average confidence); trend updates weekly and shows improvement or degradation over time.

8. If >50% of a class's marks have low confidence (<50%), system displays an alert to teacher ("Many marks have low confidence; recommend full review").

9. Confidence scores are well-calibrated: correlation between confidence and actual mark accuracy is ≥0.7 (verified in internal quality evaluation).

10. Teachers can view but not edit confidence scores; support/admin can manually adjust confidence if needed (rare); confidence is immutable from marking engine perspective.

## 14. QA scenarios

### Happy path

- Teacher marks 15 questions in a submission
- Marking engine generates confidence scores: Q1-Q8 (85-95%), Q9-Q12 (60-70%), Q13-Q15 (40-55%)
- Teacher reviews: submission summary shows "8/15 high-confidence, 4/15 medium, 3/15 low"
- Teacher clicks "Sort by Confidence"
- Mark list now shows Q15, Q14, Q13 first (red badges, low confidence)
- Teacher opens Q15 detail: sees "Confidence 45%, Rubric is ambiguous for this response"
- Teacher reviews Q15 carefully, agrees with the mark, approves it
- Teacher skips Q1-Q8 (green badges, high confidence) without detailed review
- Teacher marks submission complete
- Insights dashboard later shows: "Confidence improving over last week" (87% → 89%)

### Edge cases

- All marks generated with 98% confidence; submission shows "15/15 high-confidence"; team monitors calibration to ensure confidence is not overconfident
- New question type introduced; confidence explanations not available for first few submissions; UI shows "AI is uncertain here" without specific reason
- Teacher edits a low-confidence mark (changes mark value); original confidence (40%) retained for analysis; teacher's new mark has no confidence score (teacher's judgment)
- Class size is 3 students; confidence aggregate shows 100% high-confidence but sample size is too small; marked as "low sample size, not statistically meaningful"

### Permission / security checks

- Student cannot see confidence scores or flags (access denied)
- Student can view feedback but not confidence in feedback (low-confidence disclaimer might appear but not the confidence score itself)
- Teacher can see confidence for own class but not other teachers' classes
- Admin can view all confidence data and calibration metrics

### Failure / recovery checks

- Marking engine fails to compute confidence for Q5; confidence defaults to 50%; flag shown ("AI confidence unavailable; please review")
- Database query for confidence trends times out; UI shows previous week's trend with "data may be stale" indicator
- Calibration correlation drops to 0.55 (poorly calibrated); alert triggered; team investigates; possible model drift or rubric change

## 15. Open questions

- **Confidence in feedback**: Should feedback confidence be independent of mark confidence? Assuming correlated initially (mark confidence informs feedback confidence); can be decoupled if feedback has different uncertainty sources.
- **Confidence explanations**: Should explanations be editable by admins (add custom explanations)? Assuming predefined list initially; can add custom explanations per rubric if needed.
- **Confidence visualisation**: Should confidence % be displayed in mark review lists (e.g., "85%") or only colour badge? Assuming colour badge only initially; % available on hover; can adjust for clarity.
- **Confidence history**: If marking strategy changes and confidence shifts, should we show historical confidence for the same mark? Assuming confidence is immutable; retained for analysis; not shown to teacher.
- **Per-question confidence thresholds**: Can different questions have different confidence thresholds (e.g., objective questions higher, subjective lower)? Assuming global thresholds initially; can customise per question if needed.
- **Confidence in comparative rubrics**: For rubrics with multiple valid answers, can confidence reflect disagreement (low confidence if multiple valid answers)? Assuming yes; confidence reflects inherent uncertainty in rubric design.

## 16. Final implementation brief

**Objective**: Transparently communicate AI confidence in marks to teachers, enabling them to prioritise review effort on uncertain marks and make informed decisions about mark reliability.

**Core deliverables**:

1. Confidence score generation (0-100%) by marking engine; stored with each mark
2. Colour-coded confidence display (green ≥75%, amber 50-74%, red <50%) in mark review interface
3. Low-confidence flags (<60%) with calm language ("AI is uncertain here; please review")
4. Structured confidence explanations (predefined list: rubric_ambiguous, unclear_handwriting, etc.)
5. Confidence-based sorting: teachers can sort marks by confidence to review uncertain ones first
6. Submission-level confidence aggregate: % marks in each confidence band
7. Confidence trends: week-over-week tracking of class-level average confidence
8. Confidence in feedback: feedback also tagged with confidence; low-confidence feedback uses softer language
9. Uncertainty alert: alert if >50% of class has low-confidence marks
10. Calibration monitoring: internal verification that confidence scores match actual accuracy

**Success criteria**: Teachers understand confidence indicators; low-confidence marks are reviewed more carefully than high-confidence ones; confidence scores are well-calibrated (correlation with accuracy ≥0.7); teachers feel in control and trust the system.

---

**Stage**: Insights, Evaluations & Quality Systems (Stage 11)
**Timeline**: Medium priority; integrated with core marking workflows
**Dependencies**: Marking pipeline (confidence computed during marking), Feedback generation (feedback also tagged with confidence), Quality evaluation framework (calibration monitoring)
**Owned by**: Marking.ai Product team with marking engine support

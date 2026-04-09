# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Internal Quality Evaluation Framework |
| Parent stage | Stage 11: Insights, Evaluations & Quality Systems |
| Sub-stage | 02-internal-quality-evaluation-framework |
| Status | Draft |
| Priority | Medium |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

An internal system for the Marking.ai team to evaluate, measure, and improve the quality of AI-generated marks. This covers:

- **Mark accuracy measurement**: Comparing AI marks to teacher-reviewed marks; computing accuracy rates by question, topic, and assessment type
- **Error pattern analysis**: Identifying systematic errors (e.g., consistently over-marking or under-marking certain question types)
- **Drift detection**: Monitoring whether marking quality degrades over time as the model is used on new data
- **Confidence calibration**: Checking whether the system's confidence scores are accurate (high-confidence marks are actually correct)
- **Feedback quality assessment**: Evaluating whether AI-generated feedback is relevant, pedagogically sound, and helpful to students
- **Model performance tracking**: Benchmarking different marking strategies, rubric configurations, and prompt variations
- **Quality reports**: Generating internal reports on marking engine performance, used to identify improvement areas
- **A/B testing framework**: Supporting experiments to compare marking approaches

### Why are we building it?

The Marking.ai product depends on high-quality AI marking. Without internal evaluation:

- Quality issues go undetected until teachers complain
- The marking engine cannot be improved without data
- Confidence scores may be miscalibrated (high confidence in wrong marks)
- Drift over time cannot be detected (marking gets worse subtly)
- Feedback quality is unknown
- Claims about AI accuracy cannot be substantiated
- Product decisions are made without evidence

A robust quality evaluation framework ensures marking is trustworthy, improvable, and honest about its limitations.

### Primary user

Marking.ai product and engineering team (internal; not visible to teachers).

### Secondary users

Support team (troubleshooting marking issues), research team (analysing marking patterns).

## 3. Problem to solve

### User problem (internal)

- Team ships a marking feature without knowing if it's accurate
- Teacher reports a problem with mark consistency; team cannot quickly pinpoint the issue
- Model performance degrades silently over time; not caught until too late
- Confidence scores are high even for incorrect marks; teachers trust marks that shouldn't be trusted
- Team wants to improve marking but has no baseline to measure against
- Team makes feature decisions without data on impact

### User outcome (internal)

- Team can measure accuracy of marks against a gold standard (teacher-reviewed marks)
- Team can detect systematic errors (e.g., over-marking a specific question type)
- Team can detect performance drift week-over-week
- Team can verify that confidence scores are well-calibrated
- Team can measure impact of marking strategy changes
- Team can generate reports showing accuracy by assessment type, question type, topic
- Team can run A/B tests (e.g., compare rubric interpretation approach A vs. B)
- Team can identify which question types / topics need improvement

### Business / product outcome

- Product quality improves systematically over time
- Claims about AI accuracy are backed by data
- Risk of shipping low-quality marking is reduced
- Team can respond quickly to quality regressions
- Feedback to teachers is evidence-based
- Roadmap decisions are informed by quality metrics

## 4. Product context

### Where this sits in the workflow

Quality evaluation happens:

- **During development**: Engineers test new marking strategies against reference dataset
- **During marking**: AI generates marks, confidence scores computed; marks compared against teacher reviews over time
- **After significant changes**: New model version, new rubric, new prompt; quality report generated before rollout
- **Periodically**: Weekly/monthly quality reports generated to track trends

### Dependencies

- **Marking pipeline**: Marks must be generated before they can be evaluated
- **Confidence framework**: Confidence scores must be computed for calibration analysis
- **Teacher reviews**: Marks must be reviewed/edited by teachers to create ground truth
- **Data model**: Marks, answers, teacher feedback, edits queryable
- **Logging**: Mark generation decisions logged to support analysis

### Related product areas

- **Marking workflows**: Quality evaluation informs prompt engineering and rubric interpretation
- **Confidence framework**: Calibration analysis verifies confidence scores are accurate
- **Feedback loops**: Results feed back to improve marking engine and strategies
- **A/B testing**: Quality metrics are the primary success measure for experiments

## 5. Scope

### In scope

- Accuracy measurement (exact match, partial credit, tolerance-based matching for numeric answers)
- Comparison against teacher-reviewed marks (ground truth dataset)
- Error categorisation (over-mark, under-mark, wrong rubric category, arithmetic error)
- Question-level accuracy (which questions have the lowest accuracy)
- Topic-level accuracy (which topics need work)
- Assessment-type accuracy (MCQ vs. essay vs. math vs. science practical)
- Confidence calibration (are high-confidence marks more often correct?)
- Feedback quality assessment (is feedback relevant, clear, actionable?)
- Drift detection (week-over-week, month-over-month accuracy trends)
- Error pattern identification (systematic biases)
- A/B testing framework (define test, collect metrics, analyse results)
- Quality dashboards (internal, team-only access)
- Quality reports (CSV/PDF exports for review, sharing with leadership)
- Segmented analysis (by rubric, by curriculum level, by question type, by geography/school if applicable)

### Out of scope

- Real-time quality alerts in the product UI (internal dashboards only)
- Teacher-facing quality reports (separate from teacher insights)
- Student-facing quality metrics (not visible to learners)
- External benchmarking (comparing against other AI marking systems)
- Perfect accuracy (quality targets are realistic, e.g., 85-95% depending on question type)
- Automatic correction of low-quality marks (human review required)
- Root cause analysis (why a mark is wrong; limited to error categorisation)
- Fairness or bias analysis (separate concern; related but out of scope here)

### V1 product decisions

- Ground truth created manually: teachers review AI marks and edit as needed; edited marks count as gold standard
- Accuracy measured as: exact match (% marks matching ground truth exactly), within-tolerance (e.g., ±1 for math), fuzzy match for subjective questions
- Confidence calibration: correlation between confidence score and accuracy (target: high confidence = high accuracy)
- Feedback quality: spot-check by team; NLP-based analysis (relevance, clarity, length) as fallback
- Drift detection: compare accuracy this week to average over last 4 weeks
- Error categorisation: rule-based (if AI mark > teacher mark, it's over-mark; etc.)
- Reporting: weekly digest email, monthly in-depth report, on-demand query tool
- A/B testing: define test plan, collect marks from both approaches, compare accuracy + confidence
- Access: Marking.ai team only; no logging of quality metrics outside secure server
- Data retention: Ground truth marks retained indefinitely; experiment logs retained for 1 year

## 6. User stories

- As a team lead, I can view a weekly quality report showing current accuracy rate and trend (is it improving or declining?)
- As an engineer, I can compare accuracy of marking strategy A vs. B to decide which to ship
- As the team, I can identify which question types have the lowest accuracy and prioritise improvement efforts
- As the team, I can detect if marking accuracy degrades (e.g., due to model drift or new assessment type)
- As the team, I can verify that high confidence scores correspond to correct marks (confidence calibration)
- As a researcher, I can run an A/B test: test a new prompt variation, collect marks, and measure accuracy impact
- As support, I can quickly check if a reported marking issue is systemic or isolated
- As the team, I can measure the impact of a new rubric interpretation approach before rolling it out
- As a team member, I can view accuracy broken down by assessment type, topic, curriculum level
- As the team, I can identify if certain student groups (e.g., English language learners) have systematically different mark patterns

## 7. Functional requirements

### Core behaviour

- **Accuracy measurement**: System compares AI marks to teacher-reviewed marks; computes % exact match, % within-tolerance, and mean absolute error
- **Ground truth tracking**: When a teacher edits a mark, system records the edit; edited mark becomes ground truth for that submission
- **Quality dashboard**: Team-only page shows current accuracy (by question, assessment type, topic); trend chart (week-over-week); top error patterns
- **Drift detection**: System compares this week's accuracy to 4-week rolling average; flags if accuracy drops >5 percentage points
- **Confidence calibration**: System measures correlation between confidence score and correctness; displays calibration curve (confidence vs. accuracy)
- **Feedback analysis**: System extracts feedback text for subset of marks; team manually reviews sample; feedback quality score assigned (1-5)
- **Error categorisation**: System categorises errors (over-mark, under-mark, wrong category, missing feedback, etc.); aggregates by type
- **Segmented reporting**: Team can filter accuracy metrics by rubric, topic, assessment type, question type, curriculum level
- **A/B testing**: Team defines experiment (new prompt, new rubric approach); system routes subset of assessments through both approaches; compares accuracy + confidence
- **Report generation**: On-demand or scheduled (weekly/monthly) reports generated as PDF with charts, tables, and key findings
- **Alert triggering**: If accuracy drops below threshold (e.g., <80%) or confidence is poorly calibrated, alert sent to team lead

### Rules and constraints

- Accuracy is computed only for submissions where teacher has reviewed and possibly edited the mark
- Ground truth marks must be recorded within 30 days of initial AI marking (after that, sample is discarded to prevent drift in training data)
- Confidence score is considered "well-calibrated" if Spearman correlation with accuracy is >0.7
- Drift detection triggered only if ≥50 submissions marked in both current and reference periods (avoid noise)
- Error categorisation is deterministic (rule-based; no manual intervention)
- Feedback quality assessment is sampled (review 5-10 samples per question; extrapolate to population)
- A/B tests must have ≥200 submissions per variant to be significant
- Metrics are computed nightly (not real-time) to avoid query load
- Reports are generated from cached metrics (not live queries) for performance

### Status / lifecycle behaviour

- **Ground truth lifecycle**:
  - AI_GENERATED: Initial mark from marking pipeline
  - TEACHER_REVIEWED: Teacher has viewed the mark (may not have edited)
  - EDITED: Teacher has changed the mark; now counts as ground truth
  - STALE: >30 days old without teacher review; excluded from future accuracy calculations
- **A/B test lifecycle**:
  - PLANNED: Test defined; routing rules not yet active
  - RUNNING: Assessments routed to both variants; marks collected
  - PAUSED: Test paused; can be resumed
  - COMPLETE: Test reached sample size; analysis ready
  - ARCHIVED: Old test; results logged, removed from active view

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `marks` | AI-generated marks; source of evaluation |
| `mark_edits` | History of teacher edits; creates ground truth |
| `ground_truth_marks` | Teacher-reviewed marks used as gold standard |
| `confidence_scores` | Confidence score for each mark; used for calibration analysis |
| `quality_metrics` | Pre-computed accuracy, drift, calibration scores |
| `error_patterns` | Categorised errors (over-mark, under-mark, etc.) |
| `feedback_samples` | Sample of feedback text for quality review |
| `feedback_quality_scores` | Team assessment of feedback quality (1-5 scale) |
| `ab_tests` | A/B test definitions and results |
| `ab_test_assignments` | Which assessments are in which test variant |
| `quality_reports` | Generated reports (PDF/CSV) with findings |

### Data inputs

- AI marks from marking pipeline (question_id, student_id, mark_value, confidence_score, rubric_category)
- Teacher edits (user_id, mark_id, new_value, edit_timestamp, reason/notes)
- Rubric definitions (question_id, rubric_id, category definitions)
- Assessment metadata (assessment_id, type, topic, curriculum_level)
- Feedback text (feedback_id, question_id, feedback_text)
- Experiment definitions (variant_name, prompt_variation, rubric_version, etc.)

### Data outputs

- Accuracy metrics: % exact match, % within-tolerance, mean absolute error, by question/topic/type
- Calibration scores: confidence vs. accuracy correlation, calibration curve
- Drift detection: accuracy this week vs. 4-week average, variance
- Error patterns: breakdown of error types and frequencies
- Feedback quality: sample assessments, quality ratings (1-5), comments
- A/B test results: accuracy and confidence for variant A vs. B, statistical significance
- Quality dashboard JSON: metrics for display (cached, updated nightly)
- Reports: PDF with charts and tables; CSV with raw metrics

### Schema / backend implications

- `ground_truth_marks` table: mark_id, submission_id, question_id, ai_mark, teacher_mark, confidence_score, is_exact_match, within_tolerance, error_category, reviewed_at, edited_at
- `quality_metrics` table: metric_date, question_id (nullable), topic_id (nullable), assessment_type (nullable), accuracy_exact, accuracy_within_tolerance, mae, sample_size, confidence_correlation
- `ab_tests` table: test_id, test_name, variant_a_desc, variant_b_desc, status, start_date, end_date, required_sample_size, accuracy_a, accuracy_b, p_value (statistical significance)
- Indexes: mark_id, question_id, topic_id, assessment_type, reviewed_at, edited_at for fast aggregation
- Compute job (nightly): Query ground truth marks from last 7 days; recompute quality metrics; detect drift; trigger alerts if thresholds exceeded
- Access: Read-only access for Marking.ai team; restricted to internal servers (no public access)

### Permissions / access rules

- **Product/engineering team**: Can view quality dashboards, run quality queries, access A/B test results
- **Support team**: Can view quality reports (summary only); cannot access raw data
- **Admin**: Can view all quality data, modify alert thresholds, trigger manual recomputation
- **Teachers**: Cannot see internal quality data; unaware of evaluation framework

Enforced at API level (check user role before returning sensitive metrics).

### Privacy / security considerations

- Individual teacher marks and edits are not exposed in reports (only aggregate metrics)
- Student answers are not logged in quality system (comparison is at mark level only)
- Quality reports do not identify specific teachers or students
- A/B test assignments are logged securely (needed for analysis, but access restricted)
- Metrics are computed on secure internal servers; never exposed to external APIs
- Historical quality data is retained for trend analysis but cleaned up after 2 years

## 9. Edge cases and failure modes

- **Small sample size**: Accuracy reported for <50 submissions; metric marked as "provisional" and excluded from trend analysis
- **No ground truth yet**: For new assessment type, no teacher edits yet; accuracy cannot be measured; page shows "Awaiting teacher feedback"
- **Poorly calibrated confidence**: Correlation between confidence and accuracy is <0.5; alert triggered; team reviews and potentially retrains
- **Assessment type not covered**: A new assessment type is introduced without historical data; accuracy reported as "new category" with caveat
- **Corrupted feedback**: AI feedback extraction fails for a question; feedback quality sample is incomplete; manual review substituted
- **A/B test underpowered**: Test ends before reaching 200 samples per variant; results marked as "inconclusive"
- **Drift detected**: Accuracy drops 10 percentage points this week; alert triggered; team investigates (possible model drift, new question type, curriculum change)
- **Teacher edit pattern unusual**: A teacher always increases marks by 10%; marked as potential outlier; support investigates

## 10. Screen impact

### New screens required

- **Quality Dashboard**: Main team-only page showing accuracy overview, trend, alerts, top issues
- **Question-Level Analysis**: Detailed page for a specific question showing accuracy, errors, examples
- **Assessment-Type Comparison**: Page comparing accuracy across MCQ, essay, math, etc.
- **Confidence Calibration View**: Calibration curve (confidence vs. accuracy) and correlation metric
- **A/B Test Manager**: Page to define, run, and analyze A/B tests
- **Feedback Quality Review**: Page for team to sample and rate feedback quality
- **Drift Detection Dashboard**: Week-over-week accuracy trend, alerts, comparison to baseline
- **Error Patterns View**: Breakdown of error types (over-mark, under-mark, wrong category, etc.)
- **Quality Reports**: Archive of generated reports; ability to download or re-run

### Existing screens impacted

None (internal-only feature; no impact on teacher or student UI).

### New UI states introduced

- Loading metrics (spinner during nightly computation or on-demand query)
- No data available (empty state for new assessment types or questions)
- Provisional metrics (low sample size; metrics marked with caveat)
- Alert state (accuracy below threshold; drift detected; confidence poorly calibrated)
- A/B test in progress (running state; % of required sample completed)
- Report generation in progress (spinner; download available when ready)

### Screen briefs to create or update

Internal screen briefs for:
- Quality Dashboard layout (metric cards, alerts, trend chart, top issues)
- Question-Level Analysis detail view (accuracy, error types, examples, feedback samples)
- A/B Test Manager workflow (define test, monitor progress, view results)
- Feedback Quality Review interface (sample display, rating UI, comments)

## 11. Component implementation notes

Quality evaluation is internal infrastructure; most logic is backend.

### Components

- `QualityDashboard`: Orchestrator; loads metric summary, trends, alerts, top issues
- `AccuracyCard`: Displays accuracy metric with trend indicator
- `DriftAlert`: Displays alert if accuracy has dropped
- `QuestionAnalysisView`: Shows question-level accuracy, error breakdown, feedback samples
- `CalibrationChart`: Scatter plot of confidence vs. accuracy with correlation line
- `ABTestManager`: UI to define, monitor, and analyse A/B tests
- `ErrorPatternBreakdown`: Pie/bar chart of error types (over-mark, under-mark, etc.)
- `FeedbackQualityReview`: Interface to sample and rate feedback
- `TrendChart`: Line chart of accuracy over time with baseline band

### Utilities

- `lib/quality/accuracy.ts`: Compare AI marks to ground truth; compute exact match, within-tolerance, MAE
- `lib/quality/calibration.ts`: Compute confidence vs. accuracy correlation; generate calibration curve
- `lib/quality/drift.ts`: Detect drift (compare this week to rolling average)
- `lib/quality/errors.ts`: Categorise errors (over-mark, under-mark, wrong category, etc.)
- `lib/quality/feedback.ts`: Extract feedback samples; compute quality score
- `lib/quality/segmentation.ts`: Segment metrics by question, topic, assessment type, rubric
- `lib/quality/reporting.ts`: Generate quality report (PDF/CSV) with charts and tables
- `lib/quality/abtesting.ts`: Manage A/B test definitions, results, statistical significance

### Hooks

- `useQualityMetrics`: Load quality dashboard data; cache results
- `useQuestionAnalytics`: Load question-level accuracy and error patterns
- `useABTest`: Load A/B test definitions and results; manage test status

### Likely reusable patterns

- **Metric aggregation**: Reusable query pattern for computing metrics grouped by dimension (question, topic, type)
- **Drift detection**: Reusable pattern for comparing current metrics to rolling average
- **Error categorisation**: Reusable rule-based categoriser (extensible to other error types)
- **Calibration analysis**: Reusable pattern for correlation analysis (applicable to other confidence scores)
- **Report generation**: Reusable PDF/CSV generation with charts and tables

## 12. Observability and supportability

### Logging / monitoring needs

- Nightly quality computation job: start time, duration, metrics computed, errors encountered
- Quality metric queries: which metrics are queried most; helps prioritise caching
- Drift detection: when drift is detected; which assessments triggered it
- Alert notifications: when alerts are sent; to whom; acknowledgement
- A/B test progress: sample counts, completion percentage, ETA
- Feedback sampling: which questions sampled; how many rated
- Report generation: which reports generated; by whom; when

### Support / admin considerations

- Quality computation job monitoring: alerts if job fails or takes >5 minutes
- Manual trigger: team can trigger nightly recomputation on-demand
- Alert dashboard: view all active/dismissed alerts; adjust thresholds
- Ground truth data audit: view teacher edits, see if patterns are unusual (e.g., systematic bias)
- A/B test monitoring: view in-progress tests; can pause/cancel if needed
- Metric diagnostics: team can query metrics for specific questions/assessments

### Audit trail requirements

- `quality_computation_log`: job_date, metrics_computed, sample_size, duration_ms, status, errors
- `drift_detection_log`: detection_date, accuracy_current, accuracy_baseline, variance, alert_sent
- `alert_log`: alert_id, alert_type (accuracy_low, calibration_poor, drift_detected), triggered_at, acknowledged_at, dismissed_at
- `ab_test_log`: test_id, sample_counts_a, sample_counts_b, accuracy_a, accuracy_b, p_value, conclusion
- `feedback_quality_log`: sample_date, question_id, feedback_samples_count, quality_avg, team_notes

## 13. Acceptance criteria

1. System measures accuracy of AI marks against teacher-reviewed marks (ground truth); accuracy reported as % exact match and % within-tolerance; updated nightly.

2. Accuracy metrics are reported by question, topic, assessment type, and rubric; team can filter and drill down to identify weak areas.

3. Confidence scores are analysed for calibration; correlation between confidence and accuracy is calculated and displayed; target is >0.7 correlation.

4. System detects accuracy drift week-over-week; alerts team if accuracy drops >5 percentage points from 4-week rolling average.

5. Error patterns are categorised (over-mark, under-mark, wrong rubric category, missing feedback) and aggregated; top error types are displayed.

6. Feedback samples are extracted and manually rated by team on quality (1-5 scale); feedback quality score is reported alongside mark accuracy.

7. A/B testing framework allows team to route assessments to variant A or B; accuracy and confidence compared at test completion; statistical significance calculated (p-value).

8. Quality dashboard loads within 3 seconds; metrics are pre-computed nightly and cached for fast access.

9. Quality reports (PDF/CSV) are generated on-demand or scheduled (weekly/monthly) with accuracy metrics, trends, top issues, and recommendations.

10. Access is restricted to Marking.ai team; sensitive metrics (individual teacher edits, student answers) are not exposed in reports or dashboards.

## 14. QA scenarios

### Happy path

- Assessment completed; 50+ submissions marked by AI
- Teachers review and edit some marks (creating ground truth)
- Nightly job computes accuracy: 88% exact match, 94% within-tolerance
- Team views Quality Dashboard: accuracy displays, trend shows stable (88% last 4 weeks)
- Team clicks "Question 5": sees accuracy 75% (lower than average), top error "over-marking reasoning"
- Team decides to investigate; reads 3 feedback samples; finds feedback is vague
- Team updates prompt for Question 5; runs A/B test (new prompt vs. old)
- After 200 submissions, new prompt shows 85% accuracy (improvement)
- Team ships new prompt

### Edge cases

- New assessment type (e.g., short essay) introduced; no historical ground truth; accuracy shows as "Awaiting feedback" until ≥20 teachers edit marks
- Small class (8 students); accuracy computed but reported as "provisional" (low sample size)
- Confidence score correlation is 0.4 (poorly calibrated); alert triggered; team investigates
- A/B test reaches only 150 samples before assessment ends; results marked as "inconclusive"; team restarts test next cycle
- Teacher consistently over-marks by ~5 points; pattern detected; support reaches out to verify (possible rubric interpretation difference)

### Permission / security checks

- Non-team member (e.g., student) cannot access quality dashboard (redirected or 403)
- Support team can view summary quality report but cannot see raw ground truth edits
- Admin can view all quality data and modify alert thresholds
- Individual teacher names never appear in quality metrics or reports

### Failure / recovery checks

- Nightly computation job fails (database timeout); manual recomputation triggered; alert sent to ops
- Confidence calibration correlation computation fails for a question (division by zero); error logged; question skipped; job continues
- A/B test variant configuration is corrupted (missing prompt); test marked as FAILED; team notified; test can be re-run with fixed config
- Report generation times out; PDF generation cancelled; user retries with smaller date range

## 15. Open questions

- **Tolerance definition**: How should "within-tolerance" be defined for different question types (e.g., ±1 for maths, exact for spelling)? Assuming configurable per question; defaults defined per assessment type.
- **Feedback quality metrics**: How to objectively measure feedback quality? Assuming manual spot-check by team; NLP-based heuristics (length, relevance, clarity) as secondary signal.
- **Statistical significance**: Which test to use for A/B test significance (t-test, chi-square)? Assuming Welch's t-test for accuracy; adequate for sample sizes >100 per variant.
- **Bias detection**: Should quality evaluation include fairness analysis (accuracy by student demographic)? Assuming not in V1; separate concern; can add if needed.
- **Model retraining**: If quality metrics are poor, should marking model be automatically retrained? Assuming no automatic retraining; team makes conscious decision based on metrics.
- **Root cause analysis**: Should system try to identify why a specific mark is wrong (root cause)? Assuming limited; categorisation only (over/under-mark); deeper analysis manual.
- **Teacher-specific accuracy**: Should we track accuracy by teacher who reviewed the marks? Assuming no in V1; could introduce bias; focus on overall system accuracy first.
- **Rollout impact measurement**: Should we measure accuracy before and after a new model or prompt is rolled out? Assuming yes; A/B testing framework handles this.
- **Data retention**: How long should we keep ground truth marks and quality metrics? Assuming 2 years; older data archived; kept for trend analysis.

## 16. Final implementation brief

**Objective**: Provide Marking.ai team with robust, data-driven measurements of AI marking quality, enabling systematic improvements, confident shipping, and early detection of quality regressions.

**Core deliverables**:

1. Accuracy measurement system: Compares AI marks to teacher-reviewed ground truth; reports by question, topic, assessment type
2. Drift detection: Week-over-week accuracy trends; alerts team if accuracy drops significantly
3. Confidence calibration analysis: Measures correlation between confidence scores and correctness
4. Error pattern categorisation: Breaks down errors (over-mark, under-mark, wrong category) and aggregates by type
5. Feedback quality assessment: Samples feedback for manual team review; quality scores reported
6. A/B testing framework: Enables controlled experiments to measure impact of marking strategy changes
7. Quality dashboard: Team-only internal page showing metrics, trends, alerts, top issues (loads <3 seconds)
8. Quality reporting: On-demand or scheduled reports (PDF/CSV) with findings and recommendations
9. Nightly computation job: Pre-computes metrics; triggers alerts; logs results
10. Alert and monitoring system: Notifies team of drift, miscalibrated confidence, or other quality concerns

**Success criteria**: Team has clear visibility into marking quality; accuracy is measurable and traceable; quality improvements are data-driven; low-quality marking is caught before it reaches teachers; confidence scores are trustworthy.

---

**Stage**: Insights, Evaluations & Quality Systems (Stage 11)
**Timeline**: Medium priority; post-core marking workflows
**Dependencies**: Marking pipeline (marks must be generated), Teacher review workflows (ground truth must be created), Data model (marks, edits, feedback queryable)
**Owned by**: Marking.ai Product team with data/analytics support

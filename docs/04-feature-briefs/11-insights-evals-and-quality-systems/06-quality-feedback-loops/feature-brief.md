# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Quality Feedback Loops and Engine Improvement Signals |
| Parent stage | Stage 11: Insights, Evaluations & Quality Systems |
| Sub-stage | 06-quality-feedback-loops |
| Status | Draft |
| Priority | Low |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

A system for capturing teacher corrections and edits as quality signals, aggregating patterns across assessments, and feeding insights back to the Marking.ai engine and product team. This enables continuous improvement of AI-generated marks and feedback. This covers:

- **Correction tracking**: When a teacher edits an AI-generated mark or feedback, capture the delta (what changed, why)
- **Pattern aggregation**: Across all assessments, identify which assessment types, subjects, or question types have highest override rates
- **Quality metrics**: Track metrics like "override rate by subject", "types of feedback most often edited", "questions with highest dispute rate"
- **Engine improvement signals**: Feed aggregated correction patterns to the marking engine team (e.g., "Maths partial credit is wrong 15% of the time; needs retraining")
- **Privacy-preserving analysis**: Aggregate data without exposing individual teacher decisions; no surveillance or public leaderboards
- **Feedback on feedback**: Analyse what changes teachers make to feedback (content, tone, length) to improve feedback generation
- **Root cause analysis**: Identify systemic issues (e.g., "all maths practical questions are marked too harshly") vs. edge cases

### Why are we building it?

Without feedback loops:

- Marking.ai team has no signal on where the engine is failing
- Systematic issues (e.g., biased marking for certain student groups) go undetected
- The same errors are repeated across customers
- Improvements to the engine are guesswork, not data-driven
- Teachers feel their feedback is ignored; product trust erodes
- Quality metrics are not monitored; product quality degrades over time
- Product team cannot prioritise what to fix (no signal on impact)

With feedback loops:

- Product team can see "600 teachers corrected marks on procedural maths questions; 25% override rate suggests systematic issue"
- Engine improvements are data-driven and prioritised by impact
- Teachers feel heard; corrections feed back into continuous improvement
- Product quality improves measurably over time
- Schools can see "marking accuracy improving month-on-month" (builds confidence)

### Primary user

Marking.ai product and engineering team (internal; uses feedback to improve engine and marking quality).

### Secondary users

Teachers (indirectly; their corrections drive improvements), school administrators (may see aggregate quality metrics for their school), curriculum specialists (understand where subject-specific marking needs improvement).

## 3. Problem to solve

### User problem (for Marking.ai team, not teachers)

- Marking.ai has no visibility into where the marking engine is failing
- 1000 teachers use the platform but team has no aggregated signal on quality issues
- Sometimes teachers report "marks are too harsh" or "feedback is wrong" but team cannot verify or prioritise fixes
- Engine improvements are made based on assumptions, not data
- Product quality is hard to measure; no dashboards showing trend

### User outcome (for Marking.ai team)

- Every mark correction by a teacher is logged (teacher sees no change in workflow; data captured automatically)
- Dashboard shows: "override rate 8% overall; 12% for Maths practicals; 3% for multiple choice"
- Dashboard shows: "feedback most commonly edited: adding clarity (40%), changing tone (25%), adding examples (20%)"
- Dashboard shows: "top 10 questions with highest dispute rate; investigate these"
- Engine team can request: "show me all maths partial credit overrides; analyse the pattern"
- Monthly report: "quality improving: override rate down from 8.5% to 8.0%; top issue now is science practical feedback clarity"

### Business / product outcome

- Marking.ai can demonstrate continuous quality improvement (measurable signal)
- Product team can prioritise with data, not guesses (ROI on engine improvements)
- Schools see trust growing as product quality visibly improves
- Competitive advantage: data-driven product roadmap vs. competitors' feature-based
- Upsell opportunity: schools want to see "our marking is accurate because we're in the feedback loop"

## 4. Product context

### Where this sits in the workflow

Feedback loops run continuously, not as separate workflow:

- **During marking**: Teacher reviews AI mark; may edit if incorrect
- **During feedback review**: Teacher reads AI feedback; may edit if unclear, wrong tone, or factually incorrect
- **Correction capture**: System logs the correction with metadata (what changed, assessment context, question type)
- **Aggregation**: Background job periodically aggregates corrections across all assessments
- **Analysis**: Product team queries aggregated data to identify patterns and improvement opportunities
- **Action**: Engine team makes improvements based on insights (retrain models, adjust rules, fix bugs)
- **Measurement**: Quality metrics dashboard shows impact of improvements over time

### Dependencies

- **Mark/feedback edit tracking**: System must log all corrections with sufficient context (before/after, user, timestamp, assessment context)
- **Data aggregation infrastructure**: Background jobs to aggregate corrections (hourly/daily)
- **Analytics database**: Queryable schema for pattern analysis
- **Privacy infrastructure**: Data must be anonymised and aggregated; never exposed as individual teacher data
- **Engine feedback mechanism**: Engineering team must have clear interface to query correction patterns and request analysis

### Related product areas

- **Marking workflows**: Mark and feedback editing is source of quality signals
- **Teacher-facing insights**: Teachers see aggregate quality metrics for their school (optional transparency)
- **Quality evaluation framework**: Quality metrics (override rate, common errors) feed into broader quality assessment
- **Confidence and uncertainty frameworks**: Corrections on low-confidence marks may indicate need for uncertainty threshold adjustment
- **Product roadmap and prioritisation**: Data from feedback loops informs feature roadmap

## 5. Scope

### In scope

- **Mark correction tracking**: Log all changes to AI-generated marks (before/after value, teacher ID, timestamp, assessment context)
- **Feedback edit tracking**: Log all changes to AI-generated feedback (change type: reworded, tone adjusted, added example, removed, extended, shortened)
- **Correction categorisation**: Classify corrections by type (arithmetic error, partial credit wrong, wrong rubric applied, misunderstanding of question)
- **Aggregation pipelines**: Background jobs to aggregate corrections by subject, question type, assessment type, class level
- **Quality metrics dashboard**: Internal dashboard showing override rates, common correction types, trend over time
- **Export and analysis**: Data export (CSV/JSON) for detailed analysis; queries for ad-hoc investigation
- **Privacy preservation**: All corrections aggregated and anonymised; no individual teacher tracking or public leaderboards
- **Feedback to engine**: Summary reports generated automatically (monthly/quarterly) highlighting top improvement opportunities
- **School-level metrics**: Optionally expose aggregate school-level quality metrics to school admins (transparency)

### Out of scope

- **Public leaderboards or teacher rankings**: No exposure of individual teacher's correction rate (prevents surveillance)
- **Automatic engine retraining**: Feedback loops inform human decisions; retraining is not automatic
- **Student feedback**: Corrections do not feed back to students (teacher decision only)
- **Predictive quality**: Predicting which marks will be corrected before they occur
- **Individual teacher feedback**: Never surface "your override rate is high" to individual teachers
- **Exam board integration**: Comparing teacher corrections to official mark schemes (future)
- **Real-time correction nudges**: Not suggesting to teacher "are you sure about this correction" (would reduce trust)

### V1 product decisions

- All corrections logged automatically; no opt-out (privacy preserved through aggregation)
- Corrections captured at point of edit: mark value change, feedback text change, timestamp, user_id, assessment_id
- Aggregation runs daily; analytics dashboard updated nightly
- Quality metrics tracked: override rate (% of marks corrected), feedback edit rate (% of feedback changed), most common correction types
- Stratification: metrics shown by subject, question type, question difficulty, class year level
- Correction categorisation: Auto-categorise obvious types (value increase/decrease, feedback tone detected); manual categorisation for complex cases
- Privacy default: All data anonymised at aggregation layer; individual teacher not identifiable
- Teacher transparency: Optional dashboard for school admins showing "our override rate: 7.5% (improving from 8% last month)"
- Export access: Marking.ai team has query access to anonymised aggregated data; no individual-level access without privacy approval
- Feedback cadence: Monthly summary report to engine team highlighting top 10 improvement opportunities; ad-hoc analysis possible

## 6. User stories

- As a Marking.ai engineer, I can view a dashboard showing which subjects/question types have highest override rates
- As a Marking.ai engineer, I can query "all maths partial credit corrections; show me the pattern" and download detailed cases
- As a Marking.ai engineer, I can see "feedback is reworded in X% of cases; most common change is adding clarity"
- As a Marking.ai engineer, I can identify "Question 12, Exam Set A has 18% override rate; significantly higher than similar questions; investigate"
- As a product manager, I can see monthly report: "top 3 improvement opportunities this month: (1) Science practical marks too harsh, (2) Feedback lacks examples for procedural maths, (3) Confidence scoring too high for essays"
- As a school administrator, I can see my school's quality metrics: "marking accuracy 91.5% (override rate 8.5%); improving from 8.8% last month"
- As a Marking.ai team, I can feed correction patterns back to engine team with clear prioritisation (impact scoring)
- As a teacher, my corrections are never identified or ranked; my override rate is never visible to me or anyone else (privacy)

## 7. Functional requirements

### Core behaviour

- **Automatic correction logging**: When teacher edits mark or feedback, system logs: mark_before, mark_after, feedback_before, feedback_after, timestamp, user_id, assessment_id, question_id, submission_id
- **Correction categorisation**: System auto-categorises obvious types (mark increase/decrease) and feedback changes (reword, tone, add example, remove, shorten, extend)
- **Aggregation pipeline**: Daily job runs; aggregates corrections by assessment context (subject, question_type, year_level, difficulty_estimate)
- **Metrics calculation**: Override rate (corrections / total marks), feedback edit rate (feedback edits / total feedback), common correction types ranked by frequency
- **Quality dashboard**: Internal dashboard (Marking.ai team only) shows metrics by subject, question type, assessment; trend lines over time
- **Anomaly detection**: Flags questions with unusually high override rate (>15% for that question type); surfaces for investigation
- **School metrics view**: Optional dashboard for school admins showing school-level aggregate metrics (no individual teacher data)
- **Data export**: Queries allow export of anonymised aggregated data (CSV/JSON) for analysis
- **Privacy enforcement**: All individual-level data is anonymised before aggregation; joins and filters applied only on anonymised keys; no way to identify individual teacher

### Rules and constraints

- Corrections logged only for AI-generated content (not teacher-written feedback that is later edited)
- Correction logging is silent; no feedback to teacher that correction is being logged
- All logging is anonymised at source or aggregated immediately; no individual-level data stored or accessible
- Metrics are shown at aggregate level only (subject, question type, class level); never individual teacher
- Feedback to engine team is summary-based (top 10 issues, trends) not individual case data
- School admins can see only their own school's metrics
- Product team can query anonymised data; CEO cannot query to see individual teacher's override rate
- Correction categorisation must be >90% accurate; ambiguous cases logged for manual review
- Export data must be suitable for external communication (e.g., in blog post) without privacy leakage

### Status / lifecycle behaviour

- **Correction states**:
  - LOGGED: Correction captured at point of edit; raw data stored
  - ANONYMISED: Individual teacher identifier removed; aggregation key assigned
  - AGGREGATED: Correction included in daily aggregate; metrics updated
  - ARCHIVED: After 24 months, granular correction data deleted; only aggregate metrics retained
- **Metric states**:
  - COMPUTING: Daily aggregation job in progress
  - READY: Metrics updated and available in dashboard
  - STALE: If aggregation job fails, metrics remain available but flagged "last updated 2 days ago"
- **Anomaly states**:
  - DETECTED: Question flagged with high override rate
  - INVESTIGATING: Marked as under review by product team
  - RESOLVED: Improvement made (engine fix, rubric adjustment); override rate re-measured

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `mark_corrections` | Log of all mark edits; raw data before anonymisation |
| `feedback_corrections` | Log of all feedback edits; raw data before anonymisation |
| `anonymised_corrections` | Corrections after PII removal; ready for aggregation |
| `correction_aggregates` | Daily aggregated metrics by subject, question type, question_id |
| `quality_metrics` | Summary metrics (override rates, edit rates) by dimension |
| `anomalies_detected` | Questions or patterns flagged as outliers for investigation |
| `improvement_signals` | Periodically generated summary reports for product team |
| `school_metrics` | Aggregate school-level metrics for transparency (if enabled) |

### Data inputs

- Mark before/after values from marking workflow
- Feedback text before/after from feedback edit workflow
- Assessment context (subject, question_type, year_level, difficulty)
- User ID (teacher)
- Timestamp of edit
- Question ID and submission ID for traceability

### Data outputs

- Aggregated metrics: override rate by subject/question type, feedback edit rate by type
- Quality dashboard data: trend lines, comparative charts, anomaly flags
- Summary reports: top improvement opportunities, impact estimates
- School metrics: school-level accuracy, trend over time (if shared)
- Export files: anonymised correction data for analysis (CSV/JSON)

### Schema / backend implications

- `mark_corrections` table: assessment_id, question_id, submission_id, user_id (hashed), mark_before, mark_after, corrected_at, assessment_context_json (subject, year_level, question_type)
- `feedback_corrections` table: assessment_id, question_id, submission_id, user_id (hashed), feedback_before (text), feedback_after (text), change_type (reword, tone, add_example, etc.), corrected_at
- `correction_aggregates` table: aggregate_date, subject_id, question_type_id, year_level_id, question_difficulty_estimate, override_count, total_marks_count, override_rate, feedback_edit_count, change_types_json
- `quality_metrics` table: metric_date, dimension_key (subject/question_type/year_level), metric_name, metric_value, previous_month_value, trend
- `anonymised_corrections`: User_id hashed using non-reversible hash; anonymisation done at ETL stage before storage
- Indexes: assessment_id, corrected_at, anonymisation_key for fast aggregation
- RLS policy: Individual corrections not queryable by dimension; only aggregates accessible

### Permissions / access rules

- **Teacher**: No access to correction data (data is anonymised)
- **School admin**: Can view aggregated school-level metrics (own school only)
- **Marking.ai team**: Can query anonymised aggregated data via dashboard; can request analysis
- **Marking.ai exec**: Can see summary reports and trends; not detailed data
- **Privacy officer**: Can audit anonymisation process; verify no PII leakage

Database-level enforcement: Queries cannot access individual user_id; only anonymised aggregates.

### Privacy / security considerations

- **User anonymisation**: Teacher user_id hashed with one-way function before logging; cannot be reversed
- **Data retention**: Individual correction records deleted after 24 months; only aggregates retained permanently
- **No teacher ranking**: Correction rates never attributed to individuals; never used for performance evaluation
- **Aggregate only**: All reports and exports show only aggregated data (no individual cases)
- **Third-party restrictions**: Anonymised data can be shared for research; never individual-level data
- **Consent and transparency**: Teachers informed (in onboarding) that corrections are used to improve engine; data is aggregated and not used for individual evaluation
- **Audit trail**: All data access logged (who queried what, when); available for privacy audits

## 9. Edge cases and failure modes

- **Mark change but no substantial correction**: Teacher changes mark from 44/50 to 45/50 (minor adjustment); logged as correction but may be noise; categorised as "minor adjustment" to distinguish from substantive corrections
- **Feedback edit is trivial**: Teacher changes "good essay" to "Great essay"; logged but categorised as "minor wording"; low signal value
- **Aggregation job fails**: Daily aggregation doesn't run; metrics dashboard shows "metrics last updated 2 days ago"; data continues to accumulate; retry job runs next scheduled time
- **Anomaly on small sample**: Question has 18% override rate but only 11 marks; anomaly detection adjusts threshold for sample size; avoids false positives
- **Privacy violation attempt**: Someone tries to query individual corrections; system returns error; access denied; audit log flags attempt
- **Data leak concern**: Anonymised data is accidentally exposed; because it's aggregated, cannot identify individuals; but incident still logged and privacy officer notified
- **Teacher disputes correction logging**: Teacher feels their corrections are being "monitored"; product explains aggregation and privacy assurances; no individual tracking
- **Improvement doesn't match correction pattern**: Engine team makes change based on correction feedback; new marks don't improve override rate as expected; root cause analysis needed
- **Feedback change detection fails**: Some feedback edits not logged because detection logic is imperfect; manual spot-check added to quality assurance

## 10. Screen impact

### New screens required

- **Quality Metrics Dashboard** (internal, Marking.ai team only): Shows override rate by subject/question type, trends, anomalies
- **Correction Pattern Analysis**: Allows filtering and deep-dive into specific subjects/questions
- **School Metrics Dashboard** (optional, for school admins): Shows school-level aggregate metrics
- **Anomaly Investigation View**: Detailed look at questions with unusual override rates; pull-down to see common patterns in corrections

### Existing screens impacted

- **Mark/Feedback Edit Interface**: No visible change; corrections logged silently in background
- **Marking.ai Internal Analytics**: Add quality metrics section showing improvement trends

### New UI states introduced

- Quality dashboard loading (fetching aggregates)
- Anomaly flag on question (visual indicator that question has higher-than-expected override rate)
- Trend lines showing improvement over time
- School metrics card (if feature enabled)

### Screen briefs to create or update

Screen briefs should define:

- Quality metrics dashboard layout (charts for override rate trends, anomalies, comparison by subject)
- Correction pattern detail view (show common correction types for a question, with examples of corrections)
- School metrics card (what metrics to show, how to present privacy-preserving data to school admin)
- Anomaly investigation UI (filter, sort, export options)

## 11. Component implementation notes

Quality feedback loops are built on aggregation and analysis infrastructure:

### Components

- `QualityMetricsDashboard`: Orchestrator; loads metrics, displays trends and anomalies
- `OverrideRateTrend`: Line chart showing override rate over time by subject/question type
- `AnomalyList`: Shows questions with unusual override rates; links to detail view
- `CorrectionPatternDetail`: Shows common correction types for a question; examples of corrections
- `SchoolMetricsCard`: Aggregate school-level metrics for admins (if enabled)
- `TrendComparison`: Compare this month's metrics to previous months

### Utilities

- `lib/quality/correction-logger.ts`: Log mark/feedback corrections with anonymisation
- `lib/quality/categoriser.ts`: Auto-categorise correction types (obvious cases); flag ambiguous
- `lib/quality/aggregator.ts`: Daily aggregation job; compute metrics by dimension
- `lib/quality/privacy.ts`: Anonymisation functions (hash user_id, aggregate before storage)
- `lib/quality/metrics.ts`: Calculate override rate, edit rate, trend, anomaly detection
- `lib/quality/query.ts`: Query aggregated data for dashboard (no individual-level access)
- `lib/quality/reporter.ts`: Generate monthly summary reports for product team

### Hooks

- `useQualityMetrics`: Load metrics dashboard data
- `useCorrectionPatterns`: Load detailed correction patterns for a question
- `useAnomalyDetection`: Load flagged anomalies; manage investigation state
- `usePrivacyAudit`: Audit data access (for privacy officer)

### Likely reusable patterns

- **Aggregation pipeline**: Reusable logic for daily aggregation of event data with privacy preservation
- **Anonymisation at ETL**: Reusable pattern to hash/anonymise sensitive fields before storage
- **Anomaly detection**: Reusable logic to flag outliers (high override rate, unusual patterns) with statistical thresholds
- **Trend analysis**: Reusable utilities to compute trends, comparisons, YoY growth
- **Privacy-preserving queries**: Reusable pattern to enforce query-time privacy (aggregate-only results)

## 12. Observability and supportability

### Logging / monitoring needs

- Correction logging volume (corrections per day, by subject); flags if volume drops (possible data loss)
- Aggregation job success/failure rate (daily)
- Data freshness (lag between correction and aggregation; target <24 hours)
- Dashboard load time and query latency
- Anomaly detection sensitivity (how many questions are flagged; adjust threshold if too many)
- Privacy audit: access logs, query patterns, data exports

### Support / admin considerations

- Quality metrics dashboard access control (only Marking.ai team)
- Correction data audit: verify anonymisation working correctly
- Anomaly investigation workflow: triaging, root cause analysis, action tracking
- Improvement measurement: after making engine change, measure if override rate improves
- False anomalies: some high override rates are due to pedagogically-valid reasons (e.g., difficult question is marked differently); need human judgment to distinguish

### Audit trail requirements

- `correction_logs`: All mark and feedback corrections logged with anonymised user_id, timestamp, context
- `aggregation_runs`: Daily aggregation job logs (when run, what was aggregated, record counts)
- `metrics_history`: Historical record of metrics over time (for trend analysis)
- `access_logs`: All queries to correction data logged (who, what query, when); for privacy audits
- `anomaly_investigation_log`: Anomalies detected, investigated by, findings, actions taken

## 13. Acceptance criteria

1. When a teacher edits an AI-generated mark, the correction is logged automatically (before/after values, timestamp, assessment context) within the teacher's interface flow (no extra steps).

2. When a teacher edits AI-generated feedback, the edit is logged with change type categorised (reword, tone, add example, remove, extend, shorten) within 100ms.

3. Daily aggregation job runs and computes override rates (% of marks corrected) and feedback edit rates by subject, question type, and year level; aggregation completes within 2 hours of daily run window.

4. Quality metrics dashboard shows override rate trends over the last 90 days; trends are accurate and update nightly; system flags anomalies (questions with >15% override rate vs. similar questions).

5. All correction data is anonymised before aggregation; individual teacher user_id cannot be recovered from stored or queried data; privacy audit confirms no PII leakage.

6. School admins (with permission) can view their school's aggregate quality metrics (override rate, trend) without seeing individual teacher data or specific correction details.

7. Marking.ai team can query anonymised correction patterns (e.g., "show all maths partial credit corrections") and export for analysis; queries cannot access individual teacher data.

8. Monthly summary report automatically generated and provided to product team highlighting top 10 improvement opportunities (e.g., "Science practicals marked 12% too harsh; affects 300 teachers").

9. Anomalies detected and flagged in dashboard; product team can investigate by filtering corrections and identifying root causes (e.g., missing rubric criterion, misunderstanding of question).

10. Over a 6-month period, product team makes improvements (engine fixes, rubric adjustments) based on feedback loop signals; metrics dashboard shows measurable improvement (override rate declining or specific issues resolved).

## 14. QA scenarios

### Happy path

- Teacher marks 20 submissions
- AI marks 1 incorrectly; teacher corrects it
- System logs correction (mark_before: 15/20, mark_after: 18/20, categorised: "wrong rubric applied")
- Teacher revises 2 pieces of feedback (adds examples; removes generic comment)
- System logs feedback edits (categorised: "add example" x1, "remove" x1)
- Daily aggregation job runs overnight
- Quality dashboard updated: "Maths feedback: 8% edit rate; most common change: add example (35% of edits)"
- Dashboard also shows: "Maths partial credit override rate: 7.2% (was 7.8% last month); improving"
- Product team sees monthly report: "top opportunity: Science practicals feedback lacks detail (22% edit rate for examples)"

### Edge cases

- Teacher makes trivial feedback edit ("good" → "Great"); logged as correction but categorised as "minor wording"; not counted as substantive feedback edit
- Mark corrected from 44/50 to 45/50 (1 point); logged but categorised as "minor adjustment"; included in override rate but flagged as low-signal
- Question has only 8 marks submitted; override rate is 25% (2 corrections); anomaly detection adjusts threshold for small sample; not flagged as outlier
- Aggregation job fails on Tuesday; Wednesday aggregation catches up; dashboard shows "metrics last updated 2 days ago"; no data loss

### Permission / security checks

- Teacher cannot access correction data or be told their override rate
- School admin can see school's aggregate metrics but not individual teacher data
- CEO cannot query individual teacher's corrections
- Privacy officer can audit anonymisation and access logs
- Support can view correction data for debugging only under privacy approval

### Failure / recovery checks

- Correction logging fails for a mark edit (database error); teacher's mark change is still saved (logging doesn't block workflow); error logged; retry happens asynchronously
- Anonymisation function fails (hashing error); correction logged but not anonymised; privacy officer alerted; record flagged for manual review
- Anomaly detection threshold is too sensitive; too many questions flagged; threshold adjusted downward
- Product team makes improvement based on feedback loop; override rate doesn't improve; root cause analysis suggests feedback loop signal was invalid or improvement was ineffective

## 15. Open questions

- **Individual feedback to teachers**: Should individual teachers ever be told "your override rate is high compared to peers"? Assuming no in V1; creates surveillance feeling. Feedback to teachers is only positive ("marking quality improving across platform").
- **Exam board comparison**: Should override rates be compared to official exam board mark schemes? Assuming no in V1; requires partnership/data access.
- **Real-time corrections**: Should correction patterns trigger real-time engine retraining? Assuming no in V1; human review required before retraining.
- **Student-level corrections**: Should corrections on one student's mark inform marking of similar work by other students? Assuming no in V1; would require careful privacy and algorithmic fairness review.
- **Correction weighting**: Should some corrections be weighted more than others (e.g., expert teacher corrections more valuable)? Assuming no weighting in V1; all corrections treated equally.
- **Feedback sharing**: Should correction patterns be shared with schools in their contract (e.g., "your feedback edits show X pattern")? Assuming no public sharing in V1; optional transparency feature future.

## 16. Final implementation brief

**Objective**: Systematically capture and aggregate teacher corrections to AI-generated marks and feedback, enabling data-driven continuous improvement of the marking engine while preserving teacher privacy through anonymisation and aggregation.

**Core deliverables**:

1. Automatic correction logging: Mark and feedback edits logged silently in background (no workflow change for teachers)
2. Correction categorisation: Auto-categorise change types (mark increase/decrease, feedback tone, add example, etc.)
3. Privacy-preserving aggregation: Anonymise teacher identity before aggregation; store only anonymised aggregates
4. Quality metrics dashboard: Override rates, feedback edit rates, trends by subject and question type; anomaly detection
5. School-level metrics (optional): Aggregate metrics available to school admins for transparency
6. Data export for analysis: Anonymised aggregated data queryable for pattern analysis and root cause investigation
7. Monthly summary reports: Auto-generated summary of top improvement opportunities prioritised by impact
8. Anomaly investigation: Identify questions with unusual override rates; pull down to common correction patterns
9. Improvement measurement: Track quality metrics over time to measure impact of engine improvements
10. Privacy enforcement: All individual-level data anonymised; no way to identify or rank individual teachers

**Success criteria**: All corrections logged automatically without teacher awareness; aggregation completes nightly without data loss; quality metrics dashboard is accurate and updated daily; privacy is maintained (no individual teacher data queryable); product team receives actionable insights monthly (top 10 improvement opportunities); over time, quality metrics improve measurably (override rates declining as improvements are made); teachers feel their corrections drive product improvement (positive impact on trust).

---

**Stage**: Insights, Evaluations & Quality Systems (Stage 11)
**Timeline**: Low priority; can develop in parallel with core marking workflows
**Dependencies**: Mark and feedback editing workflow, Data aggregation infrastructure, Privacy and anonymisation framework, Analytics database
**Owned by**: Marking.ai Product and Engineering team (with privacy and compliance input)

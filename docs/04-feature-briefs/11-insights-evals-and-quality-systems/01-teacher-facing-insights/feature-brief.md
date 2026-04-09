# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Teacher-Facing Insights |
| Parent stage | Stage 11: Insights, Evaluations & Quality Systems |
| Sub-stage | 01-teacher-facing-insights |
| Status | Draft |
| Priority | Medium |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

A suite of analytics and insights dashboards visible to teachers, designed to surface patterns and trends in marking, student performance, and assessment effectiveness. This covers:

- **Marking trends dashboard**: Track volume, timing, and progress of marking work across assessments
- **Class performance analytics**: Aggregate marks and patterns across students, identifying high performers and areas of struggle
- **Question difficulty analysis**: Identify which questions are consistently easier or harder; track question-level performance
- **Common misconceptions reporting**: Surface frequently made mistakes or misunderstandings across student cohorts
- **Student improvement tracking**: Show progress over multiple submissions/assessments for individual students
- **Mark distribution analysis**: Visualise spread of marks (histogram, quartiles); flag unusual distributions
- **Feedback patterns**: Identify most common feedback themes across a class
- **Marking time analytics**: Show average marking time per submission, per question, per teacher
- **Data export and sharing**: Generate reports (CSV, PDF) of insights for use in planning or parent-teacher meetings

### Why are we building it?

Teachers need evidence-based insights to improve their teaching. Without actionable analytics:

- Teachers cannot easily spot which concepts students are struggling with
- Teachers cannot identify whether certain assessment questions are ineffective
- Teachers lose visibility into their own marking patterns and efficiency
- Teachers cannot quickly identify students who need intervention
- Teaching improvements are based on gut feel rather than data
- Shared parent/student reports lack depth and context

Actionable insights help teachers make better pedagogical decisions, identify students at risk, and refine assessments over time.

### Primary user

Teachers (classroom teachers, subject leads, heads of department).

### Secondary users

Students (can view personalised progress reports), parents (can receive summary reports), support (troubleshooting marking anomalies).

## 3. Problem to solve

### User problem

- Teacher marks 30 submissions but has no sense of overall class performance or common themes
- Teacher wonders if Question 3 is too hard; cannot quickly check median mark or response rate
- Teacher needs to know which students improved since the last assessment
- Teacher wants to explain marking to parents but has no evidence-based data to share
- Teacher suspects a misconception is widespread but has to manually check submissions to confirm

### User outcome

- Teachers see a dashboard showing class performance at a glance: median mark, range, distribution, progress trends
- Teachers can click a question to see: average mark, pass rate, common errors, time taken to mark
- Teachers can see individual student progress (marks across multiple assessments, trend line)
- Teachers can export a summary report for a parent meeting or school report
- Teachers can view "top misconceptions" for a topic, with examples and frequency

### Business / product outcome

- Marking.ai becomes indispensable for reflective teaching practice
- Teachers feel confident in their marking decisions (backed by data)
- Retention improves (teachers see ongoing value, not just marking time saved)
- Upsell opportunity: insights unlock deeper value of the product
- Product differentiation: competitors do not provide this teacher-centric reflection layer

## 4. Product context

### Where this sits in the workflow

Insights are generated at multiple points in the workflow:

- **After marking completes**: Dashboard updates with new marks
- **During review/edit cycle**: If teacher changes marks, insights update
- **Before next assessment**: Teacher reviews performance from previous assessment to inform design
- **Parent/student communication**: Insights are packaged into shareable reports

### Dependencies

- **Marking workflows**: Insights are only meaningful after marks are recorded
- **Data model**: Marks, questions, submissions, answers must be queryable
- **Permissions and access control**: Teachers see only their own classes' data
- **Filtering and aggregation**: Ability to filter by date, class, assessment, student, question

### Related product areas

- **Assessment creation**: Insights inform question design (identify weak questions)
- **Marking workflows**: Confidence scoring (low-confidence marks flagged in insights)
- **Sharing and reporting**: Insights are packaged for student/parent communication
- **Feedback loops**: Insights feed back to marking engine to improve future assessments

## 5. Scope

### In scope

- Insights dashboard (main entry point for teacher)
- Class-level performance metrics (median, range, distribution, pass rates)
- Question-level analytics (average mark, difficulty, discrimination, time-to-mark)
- Student progress tracking (individual student marks over time, trend)
- Common misconceptions (aggregated errors by question, category)
- Marking time analytics (time per submission, per question, trends)
- Mark distribution visualisation (histogram, box plot, quartiles)
- Feedback theme extraction and frequency (automated NLP-based tagging)
- Report generation (CSV/PDF export of key insights)
- Date range filtering (filter insights by assessment date, submission date)
- Data permissions (teachers see only own classes, students see own progress)
- Trends and comparisons (compare this class to cohort average, or to previous year)
- Alerts and anomalies (flag unusual mark distributions, suspicious patterns)

### Out of scope

- Predictive analytics or AI-driven intervention recommendations (future)
- Real-time streaming dashboards (insights are updated on-demand or nightly)
- Advanced statistical testing (correlation analysis, significance testing)
- Peer comparison across schools (privacy concern; future if enabled)
- Custom dashboard builder (fixed dashboard layout initially)
- Mobile-optimised dashboards (web-only initially)
- Cohort / curriculum-level analytics (focuses on single class initially)
- Integration with external systems (SIS, gradebook exports to third-party tools)
- Video or multimedia insights (text and numeric only)

### V1 product decisions

- Insights dashboard available after first marking completion; updates on-demand (not real-time)
- Class-level metrics show: median, mean, range, quartiles, pass rate (>50% mark), failure rate (<50%)
- Question-level metrics show: average mark, pass rate, discrimination index (Plausible Value), marked time mean/median
- Student progress tracking shows marks for current assessment + previous 2 assessments (if available)
- Common misconceptions: Top 10 by frequency, with example error and question link
- Feedback themes: Automated NLP tagging (if feasible); manual tagging fallback
- Mark distribution: Histogram (10-15 bins), box plot, summary stats
- Trends: Line chart of median mark over last 5 assessments
- Alerts: Flag if >20% of class is below pass threshold, or if distribution is bimodal
- Export: CSV with student names, marks, feedback summary; PDF with charts and key insights
- No PII in exported files unless explicitly opted in (privacy default)

## 6. User stories

- As a teacher, I can view a dashboard showing class performance (median, range, distribution) after I finish marking
- As a teacher, I can click a question to see average mark, pass rate, and common errors for that question
- As a teacher, I can see a trend line showing my class's median mark across the last 5 assessments
- As a teacher, I can view a report of the "top 10 misconceptions" in a topic, with examples and frequency
- As a teacher, I can filter insights by date range or student subgroup (e.g., "students who scored <50% last time")
- As a teacher, I can export a summary report of class performance as CSV or PDF, suitable for parent meetings
- As a student, I can view my own progress: marks for current assessment and previous assessments, with trend
- As a teacher, I can see alerts when class performance flags a concern (e.g., bimodal distribution, low median)
- As a teacher, I can see time-to-mark analytics: average time per submission, per question, and trends over time
- As a teacher, I can compare my class's median mark to the cohort average (if cohort data available)

## 7. Functional requirements

### Core behaviour

- **Dashboard load**: Teacher navigates to insights page; system loads cached or pre-computed aggregates; shows within 2 seconds
- **Class metrics display**: Dashboard shows median, mean, range, quartiles, pass/fail rates in a summary card; includes visual (box plot or spark chart)
- **Question-level drill-down**: Teacher clicks a question name; modal or dedicated page loads showing average mark, pass rate, discrimination, example errors, and time-to-mark
- **Student progress view**: Teacher clicks a student name; shows marks for current assessment and previous 2+ assessments, with optional trend line
- **Misconceptions view**: "Insights" tab shows aggregated errors: most common by question, with example snippets and frequency count
- **Filtering**: Teacher can filter insights by date range, question, assessment, student subgroup; dashboard updates instantly from cached data
- **Alert detection**: System flags anomalies (bimodal distribution, <50% pass rate, >50% of class >1 std dev below mean); alerts shown as badges in dashboard
- **Export generation**: Teacher clicks "Download Report"; system generates CSV/PDF with key metrics, charts, student list, and misconceptions; file downloads within 10 seconds
- **Student view**: Student logged in to personal dashboard sees their marks (current + previous), trend, and feedback summary; not full class data
- **Time zone handling**: All dates/times shown in teacher's local time zone
- **Sorting**: Student list can be sorted by mark (descending/ascending), improvement (from previous), or name

### Rules and constraints

- Students see only their own marks and progress; not classmates' marks
- Teachers see only classes they teach; not other teachers' data
- Insights only shown after at least 1 mark is recorded (empty state before that)
- Trends require at least 2 data points (current + 1 previous); hidden if unavailable
- Common misconceptions require at least 5 instances of a similar error to show (avoid noise)
- Alerts triggered only if class size >10 (avoid false positives for small classes)
- Export includes only students in the current filtered view
- Time-to-mark analytics only include submissions where marking job was successful
- Trends are shown as line charts if 3+ data points; otherwise shown as bar chart or summary text
- Mark distribution histogram uses consistent bin sizing (e.g., 0-10, 10-20, 20-30, etc.)

### Status / lifecycle behaviour

- **Data availability**:
  - EMPTY: No marks recorded yet; empty state shown
  - PARTIAL: Some marks recorded, but <80% of submissions marked; dashboard shows "incomplete" indicator
  - COMPLETE: >80% of submissions marked; dashboard shows final metrics
  - UPDATED: After teacher edits a mark, dashboard updates within 5 seconds (cached view refreshed)
- **Alert lifecycle**:
  - NEW: Alert first triggered; shown prominently
  - ACKNOWLEDGED: Teacher dismisses alert; still visible but de-emphasised
  - RESOLVED: Condition no longer met (e.g., pass rate improved); alert hidden
- **Export lifecycle**:
  - GENERATING: Report is being created; user sees spinner
  - READY: Report is available for download
  - EXPIRED: Report older than 7 days; can be regenerated

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `marks` | Individual student marks; source for all calculations |
| `submissions` | Student submissions; used to group marks by class |
| `students` | Student records; used for filtering and progress tracking |
| `classes` | Class/cohort metadata; defines scope of insights |
| `assessments` | Assessment metadata; used for date filtering and comparisons |
| `answers` | Student answers to questions; used for misconceptions extraction |
| `feedback` | Teacher feedback text; used for theme extraction |
| `insights_cache` | Pre-computed aggregates (median, quartiles, pass rate, etc.) for fast dashboard load |
| `misconceptions` | Extracted common errors; generated from answers and feedback |
| `alerts` | Anomaly detection results; stores flags like bimodal distribution, low pass rate |

### Data inputs

- Raw marks from marking workflow
- Student answers and extracted text from PDF/image processing
- Teacher feedback text
- Rubric/question metadata (for context)
- Teacher edits to marks (delta)
- Previous assessment marks (for trends)

### Data outputs

- Dashboard aggregates (JSON): median, quartiles, distribution, pass rates
- Question-level metrics: average, pass rate, discrimination, time-to-mark
- Common misconceptions: list of error patterns with frequency and examples
- Student progress: individual marks + trend
- Exported reports: CSV (student marks, misconceptions summary) or PDF (charts + summary)
- Alert flags: list of anomalies and their severity
- Time-to-mark analytics: average duration per submission, per question

### Schema / backend implications

- `insights_cache` table: assessment_id, class_id, metric_name (median, quartiles, pass_rate, etc.), metric_value, computed_at
- `misconceptions` table: assessment_id, question_id, error_pattern, frequency, example_answer_id, extracted_category
- `alerts` table: assessment_id, class_id, alert_type (bimodal, low_pass_rate, high_variance), severity (low, medium, high), triggered_at, dismissed_at
- Indexes: assessment_id, class_id, question_id, student_id for fast filtering
- RLS policy: teachers see only classes they own; students see only own marks
- Cache invalidation: When mark is created/updated, invalidate relevant insights cache rows; recompute on next access (lazy) or enqueue background job

### Permissions / access rules

- **Teacher**: Can view own class insights, can export reports, can filter by student/question/date
- **Student**: Can view own progress chart, cannot see classmates' marks, can export personal progress
- **Admin**: Can view all insights, can trigger cache recomputation, can debug anomalies
- **Support**: Can view insights but cannot edit marks

Enforced at database level (RLS) and API level (check teacher_id matches class_id).

### Privacy / security considerations

- Student marks are sensitive; never expose in logs or debug output
- Exported reports should have option to exclude student names (privacy by default for shared reports)
- Misconceptions examples (if they contain PII or sensitive content) should be redacted before display
- Teachers can only see own classes; cross-class comparisons are anonymised and opt-in
- Time-to-mark data could reveal teacher patterns; use it responsibly (no public leaderboards)
- Trend data is shown only if at least 3 data points exist (avoid over-interpreting small samples)

## 9. Edge cases and failure modes

- **No marks yet**: Insights page shows empty state with encouraging message ("Mark a submission to see insights")
- **Partial marking**: Dashboard shows "incomplete" indicator; metrics are provisional and may change as more submissions are marked
- **Outlier marks**: Insights include all marks; outliers are visible in distribution but don't break the interface (no cap/floor)
- **Small class (n<10)**: Alerts are suppressed; percentage metrics still shown but marked as "not statistically meaningful"
- **All students scored same mark**: Distribution histogram shows single bar; no outliers or variance to flag
- **No previous assessments**: Progress chart shows only current assessment; trend not available
- **Feedback extraction fails**: Misconceptions view shows message "Could not extract common themes; please review feedback manually"
- **Export generation fails**: User sees error message and "retry export" button; previous exports remain available
- **Mark edited after report exported**: Exported report reflects data at time of export; user can regenerate if needed
- **Permissions change mid-view**: If teacher is removed from class while viewing, insights for that class are invalidated; user redirected to dashboard
- **Very large class (n>500)**: Dashboard load may be slow; pagination or sampling used to keep query performant
- **Date filter produces zero results**: Dashboard shows "No data for selected date range; try adjusting filters"
- **Question removed from assessment**: Historical insights for that question remain archived; not deleted from cache

## 10. Screen impact

### New screens required

- **Insights Dashboard**: Main entry point showing class-level metrics, alerts, quick links to detail views
- **Question Details View**: Modal or dedicated page showing question-level analytics
- **Student Progress View**: Modal or page showing individual student marks + trend
- **Misconceptions View**: Page showing aggregated common errors with examples
- **Report Download UI**: Dialog to configure export (date range, fields, format) and initiate download
- **Alerts Centre**: Page or tab showing all active/dismissed alerts with context

### Existing screens impacted

- **Assessment Detail Page**: Add link to "View Insights" or "View Analytics"
- **Class Dashboard**: Add insights summary widget (median mark, pass rate, trend)
- **Student Detail Page**: Add progress chart showing marks across assessments

### New UI states introduced

- Insights loading (spinner while data loads or is computed)
- Empty state (no data to show yet)
- Partial data (some but not all submissions marked)
- Anomaly alerts (bimodal distribution, low pass rate, etc.)
- Export in progress (spinner during report generation)
- Date range filter active (showing filtered data, with indication that filter is active)
- Trend available vs. unavailable (hide trend if <2 data points)

### Screen briefs to create or update

Screen briefs should define:
- Dashboard layout and card hierarchy
- Question-level detail view structure and interaction
- Student progress chart design (accessibility, responsiveness)
- Misconceptions view layout (grouped by question, error type, or frequency)
- Export configuration dialog (fields, format, date range picker)
- Alert badge design and prominence

## 11. Component implementation notes

Insights surfaces are built at multiple layers:

### Components

- `InsightsDashboard`: Orchestrator component, loads aggregates, displays summary cards and alerts
- `ClassMetricsCard`: Displays median, quartiles, distribution; visual includes box plot or sparkline
- `QuestionDetailModal`: Shows question-level analytics; click from question name
- `StudentProgressChart`: Line chart of student marks across assessments; supports trend line
- `MisconceptionsView`: Lists common errors with frequency, examples, links to submissions
- `DistributionHistogram`: Bar chart showing mark distribution
- `AlertBadge`: Displays anomaly alert with severity colour
- `ExportDialog`: Configure export (date range, fields, format); initiate download
- `TrendChart`: Line chart showing median mark over time; includes confidence band if applicable

### Utilities

- `lib/insights/aggregates.ts`: Compute median, quartiles, pass rate, percentile rankings
- `lib/insights/discrimination.ts`: Compute question discrimination index (correlate question mark with total mark)
- `lib/insights/misconceptions.ts`: Extract common error patterns from answers and feedback
- `lib/insights/alerts.ts`: Detect bimodal distribution, low pass rate, high variance
- `lib/insights/export.ts`: Generate CSV/PDF report with selected fields and date range
- `lib/insights/cache.ts`: Cache management (get, set, invalidate) for insights aggregates
- `lib/insights/timezones.ts`: Convert mark dates to teacher's local time zone

### Hooks

- `useInsightsDashboard`: Load dashboard data, handle filtering, manage UI state
- `useQuestionAnalytics`: Load question-level metrics for detail view
- `useStudentProgress`: Load student marks and compute trend
- `useMisconceptions`: Load and filter common errors
- `useExportReport`: Generate and download export; manage generation status

### Likely reusable patterns

- **Aggregation wrapper**: Reusable logic to compute percentiles, quartiles, pass rates
- **Chart wrapper**: Reusable D3 or Recharts chart component (line, bar, histogram, box plot)
- **Filter component**: Reusable date range, student, question, class filters
- **Export pipeline**: Reusable CSV/PDF generation logic (used for other reports)
- **Cache invalidation**: Reusable pattern for invalidating cached aggregates when data changes

## 12. Observability and supportability

### Logging / monitoring needs

- Dashboard load time (target: <2 seconds); log slow loads (>5 seconds)
- Cache hit/miss rate for insights queries
- Export generation time and success/failure rates
- Alert detection: which alerts are triggered most frequently
- Misconceptions extraction success rate (if using NLP)
- User filtering patterns (which filters are most used; helps prioritise UI)
- Data freshness: lag between mark submission and insights update

### Support / admin considerations

- Admin dashboard showing insights system health (cache hit rate, query latency, failed exports)
- Insights audit log: which users viewed which insights, when (for privacy audits)
- Manual cache recomputation trigger (if cache is stale or corrupted)
- Misconceptions moderation tool (flag inappropriate error examples; remove if needed)
- Export file archive (for compliance; users can request their exported reports)
- Alert tuning: admin can adjust thresholds (e.g., "flag if <40% pass rate" instead of <50%)

### Audit trail requirements

- `insights_views` log: user_id, class_id, timestamp, filters applied, data freshness
- `exports` log: user_id, class_id, assessment_id, export_type (CSV/PDF), date_range, record_count, status, generated_at
- `cache_events` log: cache_key, event (compute, invalidate, refresh), computed_at, row_count, duration_ms
- `alerts_log`: assessment_id, alert_type, triggered_at, dismissed_at, severity

## 13. Acceptance criteria

1. Teachers can navigate to an Insights Dashboard after marking at least one submission; dashboard loads within 2 seconds and displays class-level metrics (median, quartiles, distribution, pass rate).

2. Class-level metrics are accurate: median mark calculated correctly, pass rate ≥50% is correct, distribution histogram matches actual marks.

3. Teachers can click a question name to view question-level analytics: average mark, pass rate, discrimination index, time-to-mark, and example errors.

4. Teachers can filter insights by date range, question, or student subgroup; filtered view updates instantly and reflects only selected data.

5. Teachers can view a student's progress (marks from current + previous 2 assessments) with an optional trend line; trend is shown only if ≥2 prior assessments exist.

6. Common misconceptions are extracted and ranked by frequency; top 10 are shown with examples; extraction succeeds for ≥80% of questions.

7. System detects and flags anomalies (bimodal distribution, <50% pass rate, >50% class >1 std dev below mean); alerts are shown prominently and can be dismissed.

8. Teachers can export a summary report as CSV or PDF; export includes student marks, pass/fail status, misconceptions summary, and metrics; export completes within 10 seconds.

9. Students can view their own progress chart (current + previous marks) and cannot see classmates' data; access is enforced via RLS.

10. Mark edits trigger cache invalidation; dashboard refreshes within 5 seconds and reflects updated metrics.

## 14. QA scenarios

### Happy path

- Teacher finishes marking 25 submissions
- Navigates to Insights
- Dashboard shows median mark (65%), quartiles, distribution (normal bell curve), pass rate (72%)
- Teacher clicks Question 3
- Modal shows: avg 4/5, pass rate 68%, discrimination index 0.4 (good), time-to-mark 1m 15s average
- Teacher clicks a student name
- Progress view shows: Mark A (65%), Mark B (58%), Mark C (62%); trend shows slight improvement
- Teacher clicks "View Misconceptions"
- Top misconception shown: "Forgot to include units" (12 instances) with example
- Teacher clicks "Download Report"
- Selects PDF, all students, current assessment
- Within 5 seconds, PDF downloads with summary charts, student list, and misconceptions

### Edge cases

- Teacher marks only 2 submissions; insights dashboard shows "Incomplete" indicator; metrics still displayed but marked as provisional
- Class has 45 students; dashboard loads within 3 seconds (uses caching)
- Teacher filters to "students who scored <50% last time"; dashboard shows 5 students; progress view shows their marks are improving
- Question 4 has 0 marks (all students scored 0); distribution histogram shows single bar at 0; no misconceptions extracted (no variance in response)
- No previous assessments exist for a class; progress chart shows "No prior data" for trend; current marks shown normally
- Export fails due to server error; user sees "Export failed; please try again"; previous exports (if any) remain available

### Permission / security checks

- Student cannot navigate to Insights page (redirected or access denied)
- Student logged in to personal dashboard can see own progress but not classmates
- Teacher A cannot see class B's insights (even if they teach other classes)
- Admin can view insights for all classes
- If teacher is removed from a class, cached insights for that class are invalidated

### Failure / recovery checks

- Database query timeout during dashboard load; fallback to stale cache or error message with retry
- Cache miss on first insight load (cache not pre-computed); system computes on-demand, takes 3-5 seconds; caches result
- Misconceptions extraction fails for a question (NLP error); page still loads; that question shows "Could not extract themes"
- Export generation fails (PDF library error); user sees "Failed to generate report; please try again later"
- Date filter produces zero results; message shown: "No data for selected dates; try adjusting range"

## 15. Open questions

- **Cohort comparisons**: Should teachers be able to compare their class to cohort average or previous year's cohort? Assuming not in V1; added if demand is high.
- **Predictive analytics**: Should insights predict which students are at risk of failing? Assuming no in V1; future ML feature.
- **Custom metrics**: Can teachers define custom calculations (e.g., "percentage improvement from pre-test")? Assuming no in V1; fixed metrics initially.
- **Feedback theme extraction**: Should this use NLP or manual tagging? Assuming NLP with fallback to manual if accuracy is poor.
- **Trends**: How far back should trends go (last 5 assessments or all-time)? Assuming last 5 for focus; user can toggle if desired.
- **Discrimination index**: Which formula (Plausible Value, item-total correlation, Ebel Index)? Assuming simple item-total correlation initially.
- **Cohort-level insights**: If user has multiple classes, should they see aggregated insights across all classes? Assuming no in V1; per-class focus initially.
- **Real-time updates**: Should dashboard auto-refresh as new marks are submitted? Assuming on-demand refresh (user clicks "refresh"); real-time added if needed.
- **Accessibility of exports**: Should exported reports include alt text for charts and accessible colour schemes? Assuming yes; PDF should follow WCAG 2.1 AA.
- **PII in exports**: Should student names be included by default? Assuming no; option to include with opt-in confirmation.

## 16. Final implementation brief

**Objective**: Provide teachers with actionable, evidence-based insights into class performance, student progress, and marking effectiveness, enabling reflective teaching practice and data-driven assessment refinement.

**Core deliverables**:

1. Insights Dashboard: Class-level metrics (median, quartiles, pass rate, distribution, alerts)
2. Question-level analytics: Average mark, pass rate, discrimination, time-to-mark, example errors
3. Student progress tracking: Individual marks + trend across current and previous assessments
4. Common misconceptions extraction: Ranked by frequency, with examples and links to answers
5. Filtering and aggregation: Date range, question, student subgroup filters; real-time dashboard updates
6. Alert detection: Bimodal distribution, low pass rate, high variance; dismissed alerts remembered
7. Report export: CSV and PDF formats with configurable fields and date ranges
8. Caching and performance: Dashboard load <2 seconds; lazy cache computation with on-demand refresh
9. Permissions and privacy: Teachers see only own classes; students see only own progress; exports optionally exclude PII
10. Accessibility and responsiveness: Charts are mobile-friendly; alt text for all visualisations

**Success criteria**: Teachers can quickly understand class performance and spot patterns; insights are accurate and updated within 5 seconds of mark edits; reports are exportable and suitable for parent/student communication; system remains performant even for large classes (n>100).

---

**Stage**: Insights, Evaluations & Quality Systems (Stage 11)
**Timeline**: Medium priority; post-core marking workflows
**Dependencies**: Marking pipeline (marks must be recorded), Core data model (submissions, marks, answers queryable), Permissions framework (RLS policies)
**Owned by**: Marking.ai Product team with backend infrastructure support

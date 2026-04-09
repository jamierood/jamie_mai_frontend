# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Product Analytics Foundation |
| Parent stage | Stage 1: Platform Foundations |
| Sub-stage | 07-product-analytics-foundation |
| Status | Draft |
| Priority | Medium |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The event tracking and analytics infrastructure for understanding how teachers use Marking.ai V3. This covers:

- **Event tracking**: Instrument key user actions (assessment created, submission uploaded, marking completed, feedback shared)
- **Analytics pipeline**: Collect events, store in warehouse, make queryable
- **User properties**: Track user metadata (email, role, cohort, signup date, subscription level)
- **Session tracking**: Group events by user session
- **Funnel analysis**: Understand user journeys (sign up → create assessment → upload submission → mark → share)
- **Retention metrics**: Measure how many users return, when churn happens
- **Feature usage**: Which features are used, by whom, how frequently
- **Dashboards**: Self-service analytics for product team (funnel charts, retention curves, feature usage)
- **Exports and reports**: Export analytics for review meetings

### Why are we building it?

Without analytics:

- Product decisions are made based on guesses, not data
- We don't know if features are being used
- We don't know where users drop off (funnel)
- We don't know which cohorts need help
- We can't measure impact of changes
- Support and marketing operate blind (no usage data)

A clear analytics foundation enables data-driven product decisions and helps us understand how teachers are using the product.

### Primary user

Product team (making feature decisions), business stakeholders (understanding growth).

### Secondary users

Support team (understanding user cohorts), marketing (understanding adoption), engineers (feature impact).

## 3. Problem to solve

### User problem

- Product manager doesn't know if marking feature is being used
- Stakeholder asks "how many teachers created an assessment this month?" and there's no answer
- Support notices many users reporting same error but doesn't know if it's affecting retention
- Marketing wants to understand which user cohorts are most engaged
- Product team ships a feature and has no way to measure if it's being used

### User outcome

- Product team has dashboard showing feature usage (assessments created, submissions marked, feedback shared per week)
- Funnel dashboard shows drop-off points (sign up → create assessment → mark)
- Retention dashboard shows cohort retention curves (weekly/monthly active users by signup cohort)
- Daily summary email shows key metrics (new users, active users, feature usage)
- Export reports for board/stakeholder meetings

### Business / product outcome

- Data-driven product decisions (measure feature impact before and after)
- Early detection of churn (retention metrics show if user engagement is declining)
- Validation of go-to-market strategy (analytics show which cohorts are most valuable)
- Prioritisation of features based on usage (what's being used, what's not)
- Faster iteration (measure feature impact, iterate based on data)

## 4. Product context

### Where this sits in the workflow

Analytics are collected as part of every user action:

- **Assessment creation**: Event tracked
- **Submission upload**: Event tracked
- **Marking**: Event tracked
- **Feedback generation**: Event tracked
- **Sharing**: Event tracked
- **Export**: Event tracked

### Dependencies

- Core data model (user, submission, assessment data)
- All features (generate events)

### Related product areas

- **Assessment creation**: Tracked in analytics
- **Submission handling**: Tracked in analytics
- **Marking workflows**: Tracked in analytics
- **Sharing**: Tracked in analytics
- **Everything**: Contributes events to analytics pipeline

## 5. Scope

### In scope

- **Event tracking**: Instrument application to fire events on key actions
- **Event schema**: Standard event structure (event_name, timestamp, user_id, properties)
- **Core events**: assessment_created, submission_uploaded, marking_started, marking_completed, feedback_generated, feedback_shared, export_triggered
- **User properties**: Track user metadata (email, role, cohort, signup_date, workspace_id)
- **Session tracking**: Group events by user session
- **Analytics warehouse**: Store events in queryable format (PostgreSQL table or external service)
- **Funnel analysis**: Tools to understand user journeys
- **Retention dashboard**: Cohort retention curves
- **Feature usage dashboard**: Usage metrics by feature
- **Custom dashboards**: Product team can create custom analytics queries
- **Email reports**: Daily/weekly summary of key metrics
- **Export functionality**: Export analytics for presentations

### Out of scope

- **Third-party analytics service**: Assumes custom warehouse (can integrate Mixpanel, Segment later)
- **Real-time dashboards**: Basic dashboards only; real-time streaming added later
- **Advanced ML**: Cohort segmentation, prediction models (future)
- **Attribution modeling**: Complex multi-touch attribution (future)
- **A/B testing framework**: Experiment tracking (separate feature)

### V1 product decisions

- Track events at application level (fire event from React components and API routes)
- Store events in PostgreSQL `events` table (integrated with existing schema)
- Event properties stored as JSON for flexibility
- User properties stored in `users` table (email, role, signup_date, etc.)
- Session tracking via UUID (session_id in every event)
- No third-party service initially (avoid extra cost, keep data internal)
- Basic dashboards built in Next.js using SQL queries
- Event batching (queue events, write in batches every 5 seconds)
- Event retention: 2 years of raw events, older events archived
- No PII in events (only user_id, not email, name, etc.)
- Sampling: 100% of events tracked (no sampling initially)

## 6. User stories

- As a product manager, I can see how many assessments were created this month and trend over time
- As a product manager, I can see funnel (sign up → create assessment → mark → share) to understand drop-off points
- As a product manager, I can see retention by cohort (which signup cohorts are most engaged)
- As a product manager, I can filter metrics by user role (teachers vs. students) or other properties
- As a marketer, I can see which acquisition cohort has highest retention and lifetime value
- As support, I can see if a particular feature is being used (to help advise customers)
- As a product team, I can measure impact of a change (compare metrics before/after a launch)
- As a stakeholder, I can see daily summary of key metrics (new users, active users, features used)
- As a product analyst, I can write custom SQL queries to answer ad-hoc questions about user behaviour

## 7. Functional requirements

### Core behaviour

- **Event firing**: When user takes action (create assessment, upload submission), event is fired with event_name, timestamp, user_id, properties
- **Event batching**: Events are queued and written to database in batches every 5 seconds (reduce database load)
- **Session tracking**: Each event includes session_id (UUID generated at login, refreshed on logout/login)
- **User properties**: When user signs up or updates profile, user properties are stored/updated in users table
- **Event warehouse**: Events stored in `events` table with columns: id, event_name, user_id, session_id, timestamp, properties (JSON)
- **Dashboard querying**: Dashboard queries `events` table using SQL to compute metrics (count, retention, funnel)
- **Funnel analysis**: Dashboard can define funnel (sequence of events) and show drop-off rates
- **Retention cohort**: Dashboard groups users by signup_date (cohort) and tracks how many return each week/month
- **Email reports**: Scheduled job daily sends email with key metrics snapshot
- **Export**: Dashboard can export metrics to CSV for presentations

### Rules and constraints

- All events include event_name, timestamp, user_id, session_id
- Event properties stored as JSON; schema flexible but documented for common events
- No PII in events (only user_id, not email, name, student names)
- Event timestamp is server-side (not client; prevents client clock drift)
- Session ID is immutable for a login session
- Events are write-once (never edited or deleted; append-only)
- Event retention: 2 years; older events archived or deleted per policy
- User properties are versioned (historical values retained for analysis)
- Dashboard queries are read-only (no modification from analytics dashboard)
- Sampling policy: track 100% of events initially; implement sampling if database strain

### Status / lifecycle behaviour

- **Event**:
  - QUEUED (waiting to be written) → STORED (written to database)
  - Events are immutable once stored
- **User cohort**:
  - Defined by signup_date (e.g., "January 2026 cohort")
  - Tracked weekly/monthly for retention

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `events` | Raw event log (event_name, user_id, timestamp, properties) |
| `users` | User properties (email, role, signup_date, cohort) |
| `event_properties` (optional) | Event schema definitions for documentation |

### Data inputs

- Events from application (action, user, timestamp, properties)
- User properties (profile updates)
- User authentication (signup date, cohort assignment)

### Data outputs

- Metrics queries (count of events, retention curves, funnel drop-offs)
- Dashboard visualizations (charts, tables, summaries)
- Email reports (key metrics snapshots)
- Export data (CSV for presentations)

### Schema / backend implications

- `events` table with columns: id, event_name, user_id, session_id, timestamp, properties (JSON), created_at
- Indexes on: event_name, user_id, timestamp (for fast filtering and aggregation)
- User properties in `users` table (email, role, signup_date, workspace_id)
- Event batching queue (could be in-memory or separate table)
- Scheduled job for daily email reports

### Permissions / access rules

- **Product team**: Can access analytics dashboard, view all metrics
- **Marketing team**: Can access analytics dashboard, export reports
- **Support team**: Can access analytics dashboard (limited view of feature usage)
- **Customers**: Cannot access analytics data (Marking.ai internal only)

### Privacy / security considerations

- No PII in events (only user_id, not names, emails, student names)
- Student names never tracked in analytics
- Event data is internal (not shared with third parties without consent)
- Email reports sent only to internal team (not to customers)
- Access to analytics dashboard logged and audited
- Data retention policy: 2 years for raw events, older data archived

## 9. Edge cases and failure modes

- **Event queue overflows**: If events queue faster than they're written, queue grows. Implement backpressure (slow down event collection) or async writer
- **Database strain**: High volume of event writes. Batching and indexing mitigate; sharding added if needed
- **User identifier changes**: If user_id changes (e.g., account migration), events are lost. Assume user_id is stable
- **Session ID collision**: UUID collision extremely unlikely; no special handling needed
- **Missing event properties**: If expected property is missing, event still stored; queries handle missing values
- **Clock skew**: Client time differs from server; use server time (not client) to prevent drift
- **Funnel definition changes**: If funnel is redefined, historical data doesn't match new definition; document funnel as of date
- **Retention cohort with few users**: Small cohorts have high noise in retention curves; aggregate cohorts if needed
- **Dashboard query timeout**: Very expensive queries time out; implement query limits or pre-compute metrics
- **Data export too large**: Exporting too much data fails; implement pagination or sampling for exports

## 10. Screen impact

### New screens required

- **Analytics dashboard**: Self-service metrics (feature usage, funnel, retention)
- **Custom query builder**: Ability to write custom SQL queries for ad-hoc analysis

### Existing screens impacted

None directly (analytics is backend; doesn't affect user-facing workflows).

### New UI states introduced

- Dashboard loading state
- Dashboard with data (charts, tables)
- Dashboard with no data (e.g., new product, no events yet)
- Query result (chart, table)

### Screen briefs to create or update

Screen brief for analytics/admin console will include dashboard and query builder.

## 11. Component implementation notes

### Event tracking

- `lib/analytics/trackEvent`: Fire event with name and properties
- `lib/analytics/eventQueue`: Queue events for batch writing
- `lib/analytics/flushEvents`: Write queued events to database
- `hooks/useAnalytics`: Hook to track events from components

### Dashboard

- `components/analytics/Dashboard`: Main analytics dashboard
- `components/analytics/FunnelChart`: Visualize funnel with drop-off rates
- `components/analytics/RetentionChart`: Cohort retention curves
- `components/analytics/MetricSummary`: Key metrics cards (new users, active users, etc.)
- `lib/analytics/queries/getFunnelData`: Query for funnel analysis
- `lib/analytics/queries/getRetentionData`: Query for retention analysis
- `lib/analytics/queries/getFeatureUsage`: Query for feature usage metrics

### Email reports

- `lib/analytics/generateDailyReport`: Generate daily metrics summary
- `lib/analytics/sendReportEmail`: Send email to team with metrics

### Hooks

- `useAnalyticsData`: Fetch analytics data for dashboard
- `useTrackEvent`: Wrapper to fire events from components

### Likely reusable patterns

- **Event tracking helper**: Consistent event firing with properties validation
- **Event batch writer**: Queue and flush events efficiently
- **Metrics query**: Reusable SQL queries for common metrics (count, retention, funnel)
- **Chart component**: Reusable component for metrics visualization

## 12. Observability and supportability

### Logging / monitoring needs

- Event queue depth (monitor for overflow)
- Event write latency (batch write performance)
- Dashboard query performance (identify slow queries)
- Event loss detection (if events fail to write, alert)
- Email report delivery status

### Support / admin considerations

- Event volume monitoring (alert if volume is abnormal)
- Query performance dashboard (see slow queries)
- Event sample viewer (inspect raw events for debugging)
- Data export tools (export events for analysis outside dashboard)

### Audit trail requirements

- Dashboard access logged (who accessed analytics, when)
- Custom queries logged (what SQL was run, by whom, when)
- Email report generation logged
- Data export requests logged

## 13. Acceptance criteria

1. When a user takes a key action (create assessment, upload submission, mark, share), an event is fired with event_name, user_id, timestamp, and relevant properties.

2. Events are queued and written to the database in batches every 5 seconds; no individual event writes.

3. Events table stores event_name, user_id, session_id, timestamp, and properties (JSON); columns are indexed for fast querying.

4. Analytics dashboard displays key metrics (new users, active users, feature usage) for the past week and month.

5. Funnel dashboard shows user journey (sign up → create assessment → mark → share) with drop-off rates at each step.

6. Retention dashboard shows cohort retention curves (% of users from each signup week/month who returned in subsequent weeks/months).

7. Product team can filter metrics by user properties (role, workspace, signup cohort) to drill down into specific user segments.

8. Custom query builder allows product team to write SQL queries and visualize results (without exposing sensitive data).

9. Daily email report is sent to team with key metrics summary (new users, active users, top features, change from previous day).

10. All analytics access is logged; export requests include timestamp, requester, and data exported.

## 14. QA scenarios

### Happy path

- User creates assessment; event is fired with event_name="assessment_created", user_id, timestamp
- Events are queued and batch-written to database
- Dashboard queries events table; shows "5 assessments created today"
- Funnel dashboard shows "100 sign-ups → 80 assessments created → 60 marked → 50 shared" with drop-off rates
- Retention dashboard shows "January cohort: 80% returned in February, 60% in March"
- Dashboard allows filtering by role; shows "Teachers: X assessments, Students: Y assessments"
- Daily email sent with metrics snapshot
- Product team exports analytics for board meeting

### Edge cases

- Event queue grows large (backlog); batch writes become slower; implement backpressure
- Dashboard query is expensive (scans all events); times out; implement query limits
- User signs up late in day; doesn't appear in daily report until next day (acceptable lag)
- Funnel step not taken by any users (e.g., no exports yet); funnel shows 0 at that step
- Retention cohort has only 1 user; retention is 0% or 100% (noisy; aggregate if needed)
- Data export is large (100GB); query times out; paginate or sample

### Permission / security checks

- Only product team can access analytics dashboard (role check)
- PII is never exported (no names, emails in events)
- Student names are never tracked
- Dashboard access is logged (audit trail)

### Failure / recovery checks

- Event write fails; event is retried; eventually written
- Email report fails to send; error is logged; retry next day
- Dashboard query timeout; user sees error message; can try again with more specific filter

## 15. Open questions

- **Third-party analytics service**: Should we integrate Mixpanel, Amplitude, or Segment instead of custom warehouse? Assuming custom warehouse for V1; third-party integration added later if needed.
- **Real-time events**: Should events be available in dashboard immediately or OK with lag? Assuming batch writing is acceptable; real-time streaming added if needed.
- **Cohort definition**: How are cohorts defined? By signup_date? By acquisition channel? Assuming signup_date for V1.
- **Retention period**: Should we keep 2 years of events or longer? Assuming 2 years; retention policy can be adjusted.
- **PII handling**: If we need to track which students were marked, how do we avoid storing student names in events? Assuming we only track student_count, not student names.
- **Custom metrics**: What custom metrics should be pre-computed (daily, weekly)? Assuming ad-hoc queries; pre-computation added if query latency becomes issue.
- **A/B testing**: Should analytics support A/B testing (variant tracking)? Out of scope for V1; separate A/B testing feature.
- **User deletion**: When user is deleted, what happens to their events? Assuming events remain (for historical analysis); GDPR deletion handled separately.
- **Sampling**: When should we implement sampling (track <100% of events)? Assuming 100% initially; sampling added if database strain becomes issue.
- **BI tool**: Should we integrate a BI tool (Tableau, Looker) instead of custom dashboard? Assuming custom dashboard for V1; BI tools added if team prefers.

## 16. Final implementation brief

**Objective**: Implement a lightweight, in-house analytics system that enables the product team to measure feature usage, understand user behaviour, and make data-driven decisions about the product roadmap.

**Core deliverables**:

1. Event tracking infrastructure (fire events on key user actions)
2. Event batching and writing to PostgreSQL
3. Events schema with standard properties
4. User properties tracking (signup date, cohort, role)
5. Session tracking (group events by user session)
6. Analytics warehouse queries (SQL queries for metrics, funnel, retention)
7. Analytics dashboard (feature usage, funnel, retention, custom queries)
8. Email reports (daily metrics snapshot)
9. Export functionality (export metrics for presentations)
10. Documentation of event schema, dashboard usage, and analytics interpretation

**Success criteria**: Product team has reliable, self-service analytics to understand how teachers use Marking.ai; funnel and retention metrics show where users drop off; data-driven decisions replace guesses.

---

**Stage**: Platform Foundations (Stage 1)
**Timeline**: Baseline for all V3 work
**Dependencies**: Core data model (users, events tables), Environment architecture
**Owned by**: Marking.ai Product team with data analyst

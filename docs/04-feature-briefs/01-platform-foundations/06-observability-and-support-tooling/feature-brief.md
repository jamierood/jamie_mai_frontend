# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Observability and Support Tooling |
| Parent stage | Stage 1: Platform Foundations |
| Sub-stage | 06-observability-and-support-tooling |
| Status | Draft |
| Priority | Medium |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

Infrastructure for observing system health, debugging issues, and supporting customers. This covers:

- **Structured logging**: Consistent log format (JSON), contextual information (user, request, job)
- **Error tracking**: Sentry integration to capture errors with stack traces, reproduction steps
- **Performance monitoring**: Request latency, database query duration, job processing time
- **Job monitoring dashboard**: View queue depth, job status distribution, processing times
- **Access logs**: Who accessed what data, when, success/failure (for audit and security)
- **Support tools**: Customer lookup, data inspection, job queue viewer, error history
- **Alerting**: Alert when error rate spikes, queue grows, processing slows
- **Health checks**: Periodic checks that services (database, storage, job worker) are healthy

### Why are we building it?

Without observability:

- Support cannot diagnose customer issues (blind)
- Errors are discovered late (in production, from user reports)
- Performance problems are unknown (until customers complain)
- Data corruption or privacy breaches go undetected
- Debugging is slow (no logs to trace what happened)
- Alerts must be manual (someone monitoring dashboards)

A strong observability system is essential for reliability, support quality, and security.

### Primary user

Marking.ai support and ops team.

### Secondary users

Product team (understanding user behaviour), developers (debugging), compliance (audit).

## 3. Problem to solve

### User problem

- Support receives report of "marks are missing"; cannot see what happened
- Error in production; no stack trace or context to understand cause
- Job processing is slow; team doesn't know why (extraction? marking? feedback?)
- Potential data breach; no audit trail to determine what was accessed
- New error appears suddenly; no way to know how widespread it is
- Developer makes change that breaks something subtly; no alerting until customer reports

### User outcome

- Support can search by customer/submission and see full request logs and audit trail
- Error in production is automatically reported to Sentry with context; developer can reproduce and fix
- Job queue dashboard shows real-time status and alerts if queue is backing up
- Audit logs provide full compliance trail (who accessed what, when)
- New error rate spike triggers alert within 5 minutes
- Performance degradation is detected (alerts if query duration increases)

### Business / product outcome

- Support effectiveness improves (can diagnose issues quickly)
- Production incidents are resolved faster (error context available immediately)
- Compliance requirements met (audit trail comprehensive and retention clear)
- System reliability improves (issues detected before widespread impact)
- Developer productivity improves (debugging is easier with good logs)
- Cost optimisation (see where computation is spent, slow queries, etc.)

## 4. Product context

### Where this sits in the workflow

Observability is woven through all workflows:

- **Every request**: Logged with user, endpoint, duration, status
- **Every error**: Captured to Sentry with context
- **Every job**: Status, progress, errors logged
- **Every data access**: Audit logged for compliance
- **Health checks**: Periodic verification that system is working

### Dependencies

- Core data model (audit_logs table for access trails)
- Job orchestration (job logs, job queue dashboard)
- All other features (everything generates logs/metrics)

### Related product areas

- **All features**: Generate logs and metrics
- **Support tools**: Use logs to diagnose issues
- **Admin console**: Display health and monitoring information

## 5. Scope

### In scope

- **Structured logging**: JSON logs with consistent schema (timestamp, level, service, request_id, user_id, message, context)
- **Request logging**: Every HTTP request logged with method, path, duration, status, user
- **Error capture**: Errors sent to Sentry with stack trace, user context, request URL
- **Job logging**: Job creation, status transitions, completion logged
- **Database query logging**: Slow queries logged (> 1 second)
- **Access logging**: All data access attempts logged (success and denial)
- **Job monitoring dashboard**: Real-time view of queue, job status distribution, processing times
- **Customer support lookup**: Search customer, view submissions, view error history
- **Data inspection tools**: Support can view submission data, marks, feedback (with audit)
- **Error trend dashboard**: Error rate, error types, frequency over time
- **Alerting**: Configure alerts for error rate spike, queue depth, slow queries
- **Health checks**: Periodic checks that database, storage, job worker are responsive
- **Log retention**: Logs retained for 30 days (structured); audit logs retained per policy

### Out of scope

- **Real-time dashboards**: Basic dashboards only; advanced analytics (Grafana, Tableau) future
- **Custom metrics**: Start with key metrics; custom metrics added later
- **Distributed tracing**: Trace requests across services (future when architecture is more complex)
- **Advanced anomaly detection**: ML-based detection (future)
- **User behaviour analytics**: Product analytics (separate feature)

### V1 product decisions

- Use Sentry for error tracking (managed service, easy setup)
- Use Vercel logs for request/application logs (built-in, no additional service)
- Use PostgreSQL audit_logs table for access trails (already in schema)
- Use custom dashboard (Next.js page) for support tools (simple, integrated)
- Structured logging via Winston or Pino (JSON output, consistent format)
- Request ID for tracing (UUID generated per request, included in logs)
- Log retention: 30 days for application logs, audit logs per compliance policy (7+ years)
- Alerts via email/Slack for critical issues (spike in error rate, queue backing up, health check failure)
- No sampling initially (all errors captured); sampling added if volume is too high
- Support tools in admin console (limited to Marking.ai employees with audit)

## 6. User stories

- As support, I can search for a customer and see their recent submissions, marks, feedback
- As support, I can view request logs for a specific submission (creation, marking, sharing)
- As support, I can see error history for a customer (if any errors occurred)
- As a developer, when a bug is reported, I can click error link from Sentry and see stack trace and reproduction context
- As ops, I can view job queue depth in real-time and see alerts if queue is backing up
- As ops, I can view error rate dashboard and see if error rate is spiking
- As compliance, I can generate audit report showing all data access in a date range
- As the system, slow database queries (>1s) are logged so we can identify performance issues
- As support, I can manually retry a failed job or cancel a stuck job from a dashboard

## 7. Functional requirements

### Core behaviour

- **Request logging**: Every HTTP request is logged with method, path, query params, response status, duration, user_id, IP
- **Error capture**: Uncaught errors are sent to Sentry with stack trace, request context, user email
- **Structured logging**: All logs use JSON format with timestamp, level (debug, info, warn, error), service, request_id, message, context
- **Request tracing**: Each request gets a unique request_id; request_id is included in all related logs
- **Job logging**: Job creation, status transitions, completion are logged with job_id, submission_id, status, duration
- **Access logging**: All data access (query success and RLS denial) is logged with user_id, table, record_id, action
- **Slow query logging**: Database queries exceeding 1 second are logged with query, duration, plan
- **Error alerts**: When error rate spikes (> 1% of requests) or error count jumps suddenly, alert is sent to team
- **Health checks**: Periodic (every 60 seconds) checks that database, storage, job worker are responsive; failures trigger alert
- **Dashboard data**: Support dashboard queries audit_logs and error logs to display customer-specific information

### Rules and constraints

- All logs include timestamp in ISO 8601 format
- Request ID is immutable once generated; same ID used for entire request lifecycle
- Error stack traces are captured but do not expose sensitive information (passwords, API keys)
- Audit logs are immutable (append-only, no deletes or edits)
- Support tool access is logged (who accessed what customer data, when, from what IP)
- Alerts include enough context to understand issue (error message, error rate, affected users)
- Health checks are low-impact (no side effects, just read existing data)
- Log retention policy is enforced (logs older than 30 days auto-deleted, except audit logs)

### Status / lifecycle behaviour

- **Error**:
  - REPORTED (received by Sentry) → REVIEWED (developer looked at it) → RESOLVED (fix deployed) or IGNORED
- **Alert**:
  - FIRED (condition met) → ACKNOWLEDGED (team noted) → RESOLVED (condition cleared)
- **Health check**:
  - OK (all services responsive) or DEGRADED (at least one service slow) or DOWN (service unreachable)

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `audit_logs` | Access audit trail (already in data model) |
| `error_logs` | Captured errors (sent to Sentry; stored locally for dashboard) |
| `request_logs` | HTTP requests (sent to Vercel; queried for debugging) |
| `job_logs` | Job status transitions and events (stored in application logs) |
| Sentry project | External error tracking service |
| Support dashboard | Next.js page displaying support tools and information |

### Data inputs

- Errors from application (thrown exceptions)
- HTTP requests (method, path, status, duration)
- Job status updates (creation, transitions, completion)
- Data access attempts (queries, RLS policy evaluations)
- Health checks (periodic pings to services)

### Data outputs

- Error reports sent to Sentry
- Structured logs written to stdout (captured by Vercel)
- Audit log entries inserted (part of data model)
- Dashboard displays (queries logs and audit trail)
- Alerts sent to team (email/Slack)

### Schema / backend implications

- No new database tables (uses existing audit_logs table)
- Application logs written to stdout (picked up by Vercel/Sentry)
- Error tracking via Sentry API
- Support dashboard queries PostgreSQL (audit_logs, users, submissions, marks)
- Health check endpoint that returns service status (database connection OK, storage accessible, job worker alive)

### Permissions / access rules

- **Support/ops team**: Can access support dashboard, view customer data, see audit logs
- **Developers**: Can access Sentry, view error stack traces
- **All team**: Can view alerts
- **Customers**: Cannot access logs or audit trail (Marking.ai internal only)

Access to support tools logged (who accessed what, when).

### Privacy / security considerations

- Errors do not expose passwords or API keys (redact before sending to Sentry)
- Support access logged (audit trail of who viewed what customer data)
- Audit logs retained per compliance policy (immutable, append-only)
- Request logs include user_id (customer can be identified in case of breach)
- Health checks use read-only queries (no modification of data)
- Logs rotated and deleted per retention policy (don't accumulate indefinitely)

## 9. Edge cases and failure modes

- **Sentry service down**: Errors queue locally, retry sending when Sentry recovers
- **Error contains sensitive information**: Redact before logging/sending to Sentry
- **Log volume spike**: Implement sampling or truncation if too much data (handled by Vercel)
- **Health check fails**: Service is marked DEGRADED or DOWN; alert is triggered; team investigates
- **Job worker crashes**: Health check detects; alert is triggered; job queue stalls
- **Request logging overhead**: Minimal impact; done asynchronously to not block request
- **Audit log grows too large**: Queries become slow; archiving/partitioning added if needed
- **Dashboard query is slow**: Support waits for results; optimize queries if needed
- **Time sync issues**: Logs may have wrong timestamps if server time is off; NTP is configured

## 10. Screen impact

### New screens required

- **Support dashboard**: Customer lookup, submission viewer, error history, job queue status
- **Health dashboard**: Service status, error rate, alerts
- **Admin console**: Extended with observability and support tools

### Existing screens impacted

None directly (observability is backend; affects debugging, not user workflows).

### New UI states introduced

- Support dashboard states: loading, customer found, no results, error
- Health status: OK (green), DEGRADED (yellow), DOWN (red)

### Screen briefs to create or update

Screen brief for admin/support console will include support dashboard and health monitoring.

## 11. Component implementation notes

### Logging utilities

- `lib/logging/logger`: Winston/Pino logger with JSON output, request context
- `lib/logging/withRequestId`: Middleware to attach request ID to all logs
- `lib/logging/captureError`: Send error to Sentry with context
- `lib/logging/logJobStatus`: Log job status transitions

### Monitoring utilities

- `lib/monitoring/healthCheck`: Function to check database, storage, job worker health
- `lib/monitoring/getQueueStats`: Query job queue for depth, status distribution
- `lib/monitoring/getErrorStats`: Query error logs for rate, types, frequency
- `lib/monitoring/sendAlert`: Send alert to team (email/Slack)

### Support tools

- `components/admin/SupportDashboard`: Customer lookup, submission viewer
- `components/admin/JobQueueMonitor`: Real-time job queue status
- `components/admin/ErrorDashboard`: Error rate, error types
- `lib/support/getCustomerData`: Query all data for a customer
- `lib/support/getSubmissionLogs`: Get request logs for a submission

### Hooks

- `useHealthStatus`: Poll health check endpoint
- `useErrorRate`: Poll error rate
- `useQueueStats`: Poll job queue statistics

### Likely reusable patterns

- **Request logging middleware**: Wrap request handler to log request and response
- **Error capture wrapper**: Catch errors, send to Sentry with context
- **Metric collection**: Reusable pattern for collecting and reporting metrics
- **Alert dispatch**: Reusable function to send alerts via email/Slack

## 12. Observability and supportability

### Logging / monitoring needs

- Application logs: all requests, errors, job events
- Performance logs: slow queries, slow API calls, slow jobs
- Access logs: data access attempts (success and denial)
- Error logs: captured errors with stack trace and context
- Health logs: service health checks and results
- Alert logs: alerts fired and resolved

### Support / admin considerations

- Support dashboard to search customers and view their data
- Error history viewer (see if customer has experienced this error before)
- Job queue monitor (see what's being processed, stuck jobs)
- Audit log viewer (see data access history for a customer)
- Health dashboard (see if system is healthy)
- Alert management (acknowledge alerts, configure alert rules)

### Audit trail requirements

- All data access (audit_logs table)
- All support access (who used support tools, viewed what customer, when)
- All errors and stack traces (Sentry + local logs)
- All alerts (when fired, who acknowledged, when resolved)
- Log retention: 30 days for application logs, 7+ years for audit logs

## 13. Acceptance criteria

1. Every HTTP request is logged with method, path, response status, duration, user_id; logs are in JSON format with timestamp and request_id.

2. Uncaught errors are automatically captured and sent to Sentry with stack trace, request context (URL, user), and severity.

3. Database queries exceeding 1 second are logged with query, duration, execution plan; support can identify slow queries.

4. Job status transitions (creation, processing, completion, failure) are logged with job_id, submission_id, status, timestamp.

5. All data access (queries, RLS policy denials) is logged to audit_logs table with user_id, table, record_id, action, timestamp.

6. Support dashboard allows searching by customer email/name and displays recent submissions, marks, feedback, errors for that customer.

7. Job queue monitor displays real-time queue depth, job status distribution (QUEUED, PROCESSING, COMPLETED, FAILED), processing times.

8. Error rate dashboard shows errors per minute, top error types, trending; alert fires when error rate spikes.

9. Health check endpoint verifies database, storage, and job worker are responsive every 60 seconds; failures trigger alerts.

10. All support tool access is logged (who accessed what customer data, when, from where); audit trail is complete and immutable.

## 14. QA scenarios

### Happy path

- Request is made; logging middleware captures method, path, status, duration, user
- Logs are written to stdout in JSON format
- Vercel captures logs, makes available for querying
- No errors occur; normal logs show successful completion
- Every 60 seconds, health check verifies services are healthy; all checks pass
- Job queue is empty; no alerts

### Edge cases

- Unhandled error occurs; captured by error handler, sent to Sentry with stack trace
- Database query takes 1.5 seconds; query and duration logged; support can identify
- Support searches for customer; dashboard queries audit_logs and returns customer's data
- Error rate spikes to 5%; alert fires within 5 minutes; team is notified
- Health check detects job worker is slow; DEGRADED alert is triggered
- Sentry is unreachable; errors queue locally, retry when Sentry recovers
- Log volume is high; Vercel handles log rotation and retention

### Permission / security checks

- Only support team can access support dashboard (permission check on route)
- Support access to customer data logged (audit trail)
- Error details don't expose passwords or API keys (redacted)
- Audit logs are append-only (cannot be modified by mistake)

### Failure / recovery checks

- Sentry down: errors still logged locally, dashboard shows errors
- Health check fails: alert is triggered, team investigates
- Job worker crashes: health check detects, alert fires
- Log storage full: old logs are rotated and deleted per retention policy

## 15. Open questions

- **Log sampling**: Should we sample logs if volume is too high? Assuming all logs captured; sampling added if Vercel log limits exceeded.
- **Real-time dashboards**: Should we use a real-time visualization tool (Grafana)? Assuming simple Next.js dashboards for V1; advanced tooling added later.
- **Distributed tracing**: Should we trace requests across services? Assuming single-region, low complexity; distributed tracing added when needed.
- **Cost tracking**: Should we track compute costs per customer/feature? Out of scope for V1; cost tracking added later.
- **PII in logs**: How do we handle personally identifiable information in logs? Assuming we don't log PII; if needed, PII is redacted.
- **Alert channels**: Should alerts go to email, Slack, or both? Assuming email initially; Slack added later.
- **Custom metrics**: What custom metrics beyond error rate and queue depth? Assuming standard metrics; custom metrics added as needed.
- **Mobile apps**: Does observability cover mobile apps if they exist? Assuming web-only for V1.
- **Third-party integration monitoring**: Should we monitor API calls to external services (Claude API, etc.)? Assuming yes; integrated into job logs.

## 16. Final implementation brief

**Objective**: Implement comprehensive observability and support tools that enable rapid issue diagnosis, proactive alerting, audit compliance, and effective customer support in Marking.ai V3.

**Core deliverables**:

1. Structured logging infrastructure (JSON logs, request IDs, contextual information)
2. Error tracking via Sentry (errors captured with stack traces and context)
3. Request logging (every HTTP request logged with duration and status)
4. Job and access logging (job events and data access attempts tracked)
5. Support dashboard (customer lookup, submission viewer, error history)
6. Monitoring dashboards (error rate, job queue, health status)
7. Health checks (periodic verification that services are healthy)
8. Alerting system (email alerts for critical issues)
9. Audit logging infrastructure (access trails for compliance)
10. Documentation of logging standards, monitoring, and support tools

**Success criteria**: Support can diagnose issues quickly, errors are detected proactively, performance problems are visible, compliance audit trail is complete, and system health is continuously monitored.

---

**Stage**: Platform Foundations (Stage 1)
**Timeline**: Baseline for all V3 work
**Dependencies**: Core data model (audit_logs table), all features (generate logs)
**Owned by**: Marking.ai Product team with ops/infrastructure support

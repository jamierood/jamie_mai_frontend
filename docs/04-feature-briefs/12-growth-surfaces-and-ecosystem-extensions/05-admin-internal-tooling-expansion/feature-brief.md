# Admin Internal Tooling Expansion

## 1\. Feature metadata

| Item | Value |
| :---- | :---- |
| Feature name | Admin Internal Tooling Expansion |
| Parent stage | Stage 12: Growth Surfaces and Ecosystem Extensions |
| Sub-stage | Extended operations and quality management tools |
| Status | Draft |
| Priority | Low |
| Owner | Marking.ai Operations |

---

## 2\. Overview

### What is this feature?

Extended internal tooling for Marking.ai operations team to manage users, subscriptions, content, quality, and features safely and efficiently.

Beyond basic observability (Stage 1), this covers:

- **User management dashboard** — View users, search, impersonate, reset passwords, disable accounts, view user history  
- **Subscription and billing dashboard** — View subscriptions, issue credits, apply discounts, handle refunds, upgrade/downgrade users  
- **Content moderation review queue** — Review flagged assessments, submissions, feedback for harmful or inappropriate content  
- **Quality audit tools** — Audit logs of high-stakes operations (deletions, exports, credential access), data integrity checks  
- **Feature flag management** — Enable/disable features per user, cohort, or globally; adjust feature parameters  
- **A/B test configuration** — Define cohorts, track variants, analyze results, roll out winners  
- **Support ticket context panel** — Pull user context (recent activity, errors, subscription status, support history) for support team

All internal tools are **admin-only and not teacher-facing**. Access is restricted by role.

### Why are we building it?

As Marking.ai grows:

- Support team needs context to help teachers quickly  
- Operations team needs to manage users, subscriptions, and disputes  
- Product team needs to test features safely with feature flags  
- Quality team needs to detect and handle harmful content or edge cases  
- Leadership needs audit trails for compliance and security

Internal tooling is not glamorous, but it becomes critical as scale increases.

### Primary user

Marking.ai operations, support, and product teams.

### Secondary users

- Finance (for subscription and refund decisions)  
- Compliance/legal (for audit trails and data requests)  
- Executives (for dashboards and metrics)

---

## 3\. Problem to solve

### User problem (for operations team)

- Support team has to manually log in as users or dig through logs to help customers  
- No central place to manage subscriptions, credits, or refunds  
- Flagged content (harmful feedback, inappropriate submissions) has no review process  
- Feature testing requires code changes and deployments  
- No audit trail for sensitive operations  
- A/B tests are manual and hard to analyze  
- Support context (why is this user having trouble?) is scattered

### User outcome (for operations team)

Operations team can quickly find user context, issue credits, manage flags, test features, and audit operations without developer intervention.

### Business / product outcome

- Reduced time-to-resolution for support issues  
- Safer testing and rollout of new features  
- Ability to detect and respond to harmful content  
- Compliance and audit trail for regulatory requirements  
- Better decision-making via A/B test data

---

## 4\. Product context

### Where this sits in the workflow

Internal tools are **not** in the teacher-facing product. They are separate admin dashboards, accessed via a separate login or role-based access.

- **Support team** — Uses user lookup, impersonation, credit issuing  
- **Product team** — Uses feature flags, A/B test config  
- **Compliance/operations** — Uses audit logs and content moderation queue  
- **Finance** — Uses subscription and refund tools

### Dependencies

- Admin authentication and role-based access control (RBAC) must be mature  
- Logging and audit trail infrastructure (from Stage 1\)  
- User and subscription data models (from core product)  
- Feature flag library (if not already present)

### Related product areas

- **Observability** (Stage 1\) — Audit logs and monitoring  
- **Subscription management** (Stage 11\) — Billing, refunds, credits  
- **Content moderation** (if applicable) — Flagging and review processes  
- **Analytics** (Stage 11\) — A/B testing infrastructure

---

## 5\. Scope

### In scope

- **User management dashboard:**  
    
  - Search users by email, name, or ID  
  - View user profile (signup date, plan, activity, subscriptions)  
  - Reset password (send reset email)  
  - Temporarily disable/enable account  
  - View user's recent activity (logins, assessments created, exports, errors)  
  - Impersonate user (log in as user to reproduce issues, reset in-app settings)  
  - View support ticket history for user  
  - Bulk operations (disable multiple accounts, send mass email)


- **Subscription and billing dashboard:**  
    
  - View all subscriptions (user, plan, start date, renewal date, status)  
  - Issue account credit (e.g. £10 credit for a refund or compensation)  
  - Apply discount code (manually apply discount to a user's account)  
  - Upgrade/downgrade user (change plan, adjust billing date)  
  - View payment history and disputes  
  - Mark invoice as paid/unpaid (for manual payment tracking)  
  - Generate reports (MRR, churn, refund rate)


- **Content moderation review queue:**  
    
  - Dashboard of flagged items (assessments, submissions, feedback)  
  - Reason for flag (e.g. "inappropriate language", "suspected plagiarism")  
  - Moderation actions: approve, remove, or flag for review  
  - Moderation history and audit trail  
  - Bulk moderation (approve multiple items at once)


- **Quality audit tools:**  
    
  - Audit log viewer (search by user, operation, date, resource)  
  - Data integrity checker (find orphaned records, inconsistencies)  
  - Backup/restore interface (for disaster recovery, if applicable)  
  - Error rate and exception log dashboard


- **Feature flag management:**  
    
  - List of all features and current flag state  
  - Enable/disable flags globally  
  - Enable/disable flags for specific users or cohorts  
  - Adjust flag parameters (e.g. "enable for 10% of users")  
  - Flag rollout scheduler (gradual rollout: 10% → 25% → 50% → 100%)  
  - Flag impact analysis (show metrics for flagged vs non-flagged users)


- **A/B test configuration:**  
    
  - Define new A/B tests (control vs variant, hypothesis, success metric)  
  - Create cohorts (randomized, percentage-based)  
  - View test results (conversion rates, statistical significance)  
  - Declare winner and rollout  
  - Archive completed tests


- **Support ticket context panel:**  
    
  - When support team opens a user's ticket, pull in:  
    - User profile (name, email, plan, signup date)  
    - Recent activity (last login, recent actions, errors)  
    - Current issues (any flagged errors, pending support tickets)  
    - Subscription status (active, past due, etc.)  
    - Support ticket history (previous tickets, resolutions)

### Out of scope

- Custom reporting tool (beyond basic dashboards)  
- Analytics ETL or data warehouse (beyond simple SQL queries)  
- Notification system for admins (e.g. "user churned", "high error rate")  
- Advanced user segmentation or cohort builder  
- Integration with external systems (Zendesk, Intercom, etc.) in V1

### V1 product decisions

- **Simple, pragmatic tooling** — No over-engineered UIs; functional and fast is better than beautiful  
- **Restricted access** — Admin panel is only accessible to Marking.ai team via secure authentication (IP whitelisting, SSO, or separate admin password)  
- **Audit-first** — All admin actions are logged with timestamp, admin name, and change details  
- **No impersonation in V1** (optional) — Can be deferred; alternative is robust error logs and user-reported context  
- **Feature flags only for critical tests** — No flag bloat; only major features or high-risk changes get flags  
- **A/B tests are optional in V1** — Can be managed manually (in feature flags) until scale requires formal testing infrastructure

---

## 6\. User stories

1. As a support engineer, I want to search for a user and see their recent activity and errors so I can understand why they're having an issue without logging in as them.  
     
2. As an operations manager, I want to issue a £10 credit to a user who had a billing error so they feel compensated and remain a customer.  
     
3. As a content moderator, I want to review flagged feedback or submissions and decide whether to approve or remove them so we prevent harmful content.  
     
4. As a product manager, I want to roll out a new marking feature to 10% of users first, monitor its impact, and then expand to 100% if it's working well.  
     
5. As a compliance officer, I want to view an audit trail of who accessed what data and when so I can respond to data requests and ensure security.

---

## 7\. Functional requirements

### Core behaviour

**User management dashboard:**

- Admin can search for users by email, name, or customer ID  
- Search results show user name, email, signup date, current plan, status (active/disabled)  
- Clicking on a user shows full profile:  
  - Contact info, signup date, plan details, next billing date  
  - Recent activity: last login, assessments created, marks submitted, exports, errors  
  - Support tickets (open, closed, dates, resolutions)  
  - Account actions: reset password, disable/enable, impersonate, issue credit  
- "Reset password" sends password reset email to user  
- "Disable account" locks user out; can be re-enabled  
- "Impersonate" logs admin in as user; actions are logged as "performed by admin \[name\] impersonating \[user\]"  
- Bulk operations: select multiple users, apply action to all (e.g. disable 10 test accounts at once)

**Subscription and billing dashboard:**

- Dashboard shows:  
  - Total active subscriptions, MRR, churn rate  
  - List of all subscriptions (user, plan, renewal date, status)  
  - Overdue payments, refunds pending  
- Clicking on subscription shows:  
  - Payment history (invoices, dates, amounts)  
  - Discount codes applied  
  - Option to issue credit (amount, reason, applied at next billing)  
  - Option to manually upgrade/downgrade  
  - Option to extend trial or adjust renewal date  
- Admin can generate reports (MRR trend, churn by plan, refund reasons)

**Content moderation dashboard:**

- Queue of flagged items (assessments, submissions, feedback)  
- Each item shows:  
  - What was flagged (preview of content)  
  - Reason (category: inappropriate language, plagiarism, spam, etc.)  
  - Who flagged it (user, date)  
  - Flags can be system-generated (automated detection) or user-reported  
- Moderator actions:  
  - "Approve" — flag is cleared, content remains visible  
  - "Remove" — content is deleted; user is notified (optional)  
  - "More info" — show full context (full submission, feedback history, etc.)  
  - "Dismiss" — flag is dismissed but content is not deleted (for false positives)  
- Moderation history is logged (who moderated, when, decision, reason)

**Quality audit tools:**

- Audit log viewer:  
  - Search by user, operation (create, delete, update), resource (assessment, submission, mark), date range  
  - Results show timestamp, admin/user name, operation, resource ID, change details  
  - Exportable as CSV  
- Data integrity checker:  
  - Run queries to find orphaned records (e.g. marks with no submission)  
  - Flag inconsistencies (e.g. submission created after assessment was deleted)  
  - Automated daily check; results emailed to ops team if issues found  
- Backup status:  
  - Show last backup timestamp, size, status  
  - Ability to initiate manual backup (if applicable)

**Feature flag management:**

- List of all features with flag state  
- For each flag:  
  - Current state: enabled globally, disabled globally, or partial (X% of users)  
  - Deployment status: staged, live, rolled back  
  - Who created it, when, last modified  
- Admin can:  
  - Toggle flag globally on/off  
  - Set flag to gradual rollout: 10% → 25% → 50% → 100% (with date-based or manual schedule)  
  - Set flag to specific users or cohorts  
  - Adjust flag parameters (e.g. "enable for users with \>10 assessments")  
  - View impact: show metrics for flagged vs non-flagged cohorts (adoption, error rate, churn)  
  - Revert flag to previous state

**A/B test configuration:**

- Admin creates test:  
  - Test name, hypothesis, control group, variant group  
  - Success metric (signup completion, time to marking, grade export)  
  - Sample size calculator (show "test will take 30 days with X users to reach statistical significance")  
- Test runs:  
  - Cohorts are randomized (50% control, 50% variant)  
  - System tracks metric for both groups  
- Results dashboard:  
  - Control metric: e.g. "20% of control group completed export"  
  - Variant metric: e.g. "25% of variant group completed export"  
  - Statistical significance (is the difference real or due to chance?)  
  - Admin can declare variant as winner and rollout globally

**Support ticket context panel:**

- Integrated into support tool (Zendesk, Intercom, or internal system)  
- When viewing a support ticket, side panel shows:  
  - User profile snapshot (name, email, plan, signup date)  
  - Last login, recent activity (actions in past 7 days)  
  - Current subscription status  
  - Previous support tickets (subject, resolution, date)  
  - Any account flags (disabled, payment issue, etc.)  
- One-click actions: issue credit, reset password, view full audit log

### Rules and constraints

- All admin actions are logged with timestamp and admin identity  
- Impersonation is logged and limited by role (only senior admins can impersonate)  
- Sensitive data (passwords, payment details) is never displayed; only masked values are shown  
- Bulk operations require confirmation (prevent accidental mass changes)  
- Audit logs are immutable (cannot be deleted or modified; only new entries can be added)  
- Feature flags cannot be applied to more than 100% of users; system prevents invalid configurations

### Status / lifecycle behaviour

- **User status:** Active, disabled, deleted (soft delete; data retained for audit)  
- **Subscription status:** Active, cancelled, past due, refunded  
- **Moderation status:** Flagged, approved, removed, dismissed  
- **Feature flag status:** Development, staged, live, rolled back, archived  
- **A/B test status:** Planning, running, completed, archived

---

## 8\. Data and system implications

### Core entities involved

- **Admin audit log** — id, timestamp, admin\_id, action (create, update, delete, export, impersonate), resource\_type, resource\_id, changes (JSON), ip\_address  
- **Feature flag** — name, description, state (enabled, disabled, partial), rollout\_percentage, created\_by, created\_at, updated\_at, parameters (JSON)  
- **A/B test** — name, hypothesis, control\_variant, success\_metric, created\_by, created\_at, status, results (JSON)  
- **Moderation flag** — id, resource\_type, resource\_id, reason, flagged\_by (system or user), flagged\_at, status (pending, approved, removed), moderator\_id, moderated\_at, moderation\_reason  
- **Support context cache** — user\_id, last\_updated, cached\_data (JSON with profile, recent activity, tickets)

### Data inputs

- Admin actions (user search, flag toggle, credit issuance)  
- Moderation decisions (approve, remove, dismiss)  
- A/B test results (metric values, cohort assignments)  
- Audit log (all system actions)

### Data outputs

- User context (for support)  
- Audit logs (exportable)  
- Feature flag configuration (to application)  
- A/B test results and statistical analysis  
- Reports (MRR, churn, refund rate)

### Schema / backend implications

- New tables: `admin_audit_logs`, `feature_flags`, `ab_tests`, `moderation_flags`, `support_context_cache`  
- Admin API endpoints (protected by role-based access control)  
- Audit log archival (old logs moved to cold storage after X days)  
- Feature flag evaluation library (in app, checks if feature is enabled for current user)  
- A/B test cohort assignment (randomized per user, stored in user session or database)

### Permissions / access rules

- Admin panel requires special authentication (IP whitelist, SSO, or separate admin password)  
- Role-based access (support can view users, but only ops can issue credits)  
- Impersonation is audit-logged and restricted to senior admins  
- Moderation is restricted to moderation team  
- Feature flags are managed by product team

### Privacy / security considerations

- Admin audit logs are encrypted at rest  
- Sensitive data (passwords, payment details) is never logged in full  
- Impersonation is flagged in logs and has session limits (e.g. 1 hour max)  
- Admin access is multi-factor authenticated (if possible)  
- Audit logs are retained for X years for compliance  
- User data accessed by admins is logged (for GDPR data requests)

---

## 9\. Edge cases and failure modes

**User management edge cases:**

- Admin tries to impersonate a disabled user → Allowed; admin can see why user is disabled  
- Admin resets password but email delivery fails → Show error; suggest alternative (direct link, manual reset)  
- User has multiple accounts (accidental duplication) → Merge option (move data to primary account, disable duplicate)

**Subscription edge cases:**

- User paid via direct bank transfer; payment not yet recorded → Ops can manually mark invoice as paid  
- User claims they paid but we have no record → Check payment gateway logs; issue credit if error is ours  
- Chargeback or failed payment → Mark subscription as past due; set a renewal reminder

**Moderation edge cases:**

- Content is flagged multiple times → Consolidate flags; show count  
- Moderator removes content but user disputes it → Content remains soft-deleted (can be restored); show audit trail  
- Fake accounts posting spam → Can bulk-disable accounts after moderation

**Feature flag edge cases:**

- Flag is rolled back but some users already saw the feature → That's acceptable; rollback prevents further rollout  
- Flag is toggled while test is running → Log the change; may invalidate test (system warns)  
- Flag parameter is invalid (e.g. \>100%) → Validation prevents invalid config; show error

---

## 10\. Screen impact

### New screens required

- **Admin dashboard** — Overview of key metrics (MRR, active users, support queue)  
- **User management** — Search, list, profile view, actions  
- **Subscription management** — List, detail, credit issuance, reporting  
- **Moderation queue** — List of flagged items, actions, history  
- **Audit log viewer** — Search, export, details  
- **Feature flag dashboard** — List, toggle, rollout config  
- **A/B test dashboard** — Create test, view results, declare winner  
- **Support context panel** — Sidebar in support tool (not a standalone screen)

### Existing screens impacted

- None (internal tool; separate from teacher-facing app)

### New UI states introduced

- Loading states during searches and operations  
- Confirmation modals for destructive actions (disable user, remove content, etc.)  
- Success/error notifications for operations  
- Data export spinner (for audit logs, reports)  
- Statistical significance indicator (for A/B test results)

### Screen briefs to create or update

- `19-admin-internal-tooling-expansion/admin-dashboard.md`  
- `19-admin-internal-tooling-expansion/user-management.md`  
- `19-admin-internal-tooling-expansion/subscription-management.md`  
- `19-admin-internal-tooling-expansion/moderation-queue.md`  
- `19-admin-internal-tooling-expansion/feature-flag-dashboard.md`  
- `19-admin-internal-tooling-expansion/ab-test-dashboard.md`

---

## 11\. Component implementation notes

### Reuse guidance

- Use existing `Table` component for lists (users, subscriptions, flags, moderation queue)  
- Reuse `Modal` or `Dialog` for confirmation and detail views  
- Reuse `Button`, `Input`, `Select` components for forms  
- Reuse `Alert` component for error/success messages  
- Reuse `Badge` for status indicators  
- Reuse `Card` for dashboard widgets

### Likely reusable patterns

- **Data table with search and filtering** — Used for users, subscriptions, flags, audit logs  
- **Detail panel or modal** — Shows full context for an item  
- **Confirmation dialog** — "Are you sure?" for destructive actions  
- **Success/error toast** — Notifications after operations  
- **Status badge** — Enabled/disabled, active/inactive, etc.  
- **Metrics card** — Shows key number (MRR, active users, etc.)

### New components to create

- `UserSearchForm` — Search by email, name, or ID  
- `UserProfile` — Full user details and action buttons  
- `SubscriptionList` — Table of subscriptions with filters  
- `CreditIssuanceForm` — Form to issue account credit  
- `ModerationQueue` — List of flagged items with actions  
- `FeatureFlagToggle` — Toggle flag on/off, set rollout percentage  
- `ABTestForm` — Create new A/B test  
- `ABTestResults` — Show test results and statistical significance  
- `AuditLogViewer` — Search and display audit logs

---

## 12\. Observability and supportability

### Logging / monitoring needs

- **Admin actions:**  
    
  - All admin operations are logged (user: "admin email", action, resource, timestamp)  
  - Alert if unusual activity (e.g. mass user disabling, unusual credit issuance)


- **System health:**  
    
  - Data integrity checks run daily; alert if issues found  
  - Backup status monitored; alert if backup fails  
  - Audit log size monitored; alert if approaching storage limits


- **Feature flags:**  
    
  - Flag rollout progress (e.g. "50% of users have flag, metric is X")  
  - Alert if flag causes increased error rate


- **A/B tests:**  
    
  - Test progress (how many users in each cohort, metric values so far)  
  - Statistical power (will test reach significance in X days?)

### Support / admin considerations

- Admin audit logs are the source of truth for compliance and disputes  
- Moderation queue should have SLA (all flagged items reviewed within 24h)  
- Feature flag decisions should be documented (why was this flag rolled back?)  
- A/B test results should be shared with team before rollout decision

### Audit trail requirements

- All admin actions are immutable and logged  
- Moderation decisions are logged with reasoning  
- Feature flag changes are logged (who changed it, when, from what to what)  
- Subscription changes (credits, upgrades) are logged

---

## 13\. Acceptance criteria

1. **User management** — Admins can search users, view profiles, reset passwords, disable accounts, and view recent activity without contacting developers.  
     
2. **Subscription management** — Ops team can issue credits, adjust subscriptions, and generate reports without manual database queries.  
     
3. **Content moderation** — Flagged content appears in a review queue; moderators can approve or remove with logged decisions.  
     
4. **Audit logs** — All admin actions are logged with timestamp and details; logs are searchable and exportable.  
     
5. **Feature flags** — Product team can enable/disable features globally or for specific cohorts without code changes or deployments.  
     
6. **A/B tests** — Team can define tests, run them safely with isolated cohorts, and view statistical results.  
     
7. **Security and access control** — Admin panel is protected by strong authentication; all actions are logged; sensitive data is masked.

---

## 14\. QA scenarios

### Happy path

1. Support agent receives ticket about "marks not saving"  
2. Agent searches user by email in support context panel  
3. Panel shows: last login 2h ago, recent activity (created assessment, marked 5 submissions, got error on mark 6\)  
4. Agent reproduces error, finds bug in error handling  
5. Agent issues £5 credit to user as apology  
6. User's account is credited at next billing

### Edge cases

1. Admin disables a user; user tries to log in → Clear error message "Your account has been disabled. Contact support."  
2. Bulk operation to upgrade 100 users fails halfway → Show which users succeeded, which failed; offer retry  
3. Feature flag is toggled while A/B test is running → Log warns operator; operator can decide to end test early  
4. Moderator removes content; user requests it back → Show audit trail; ops can evaluate if removal was justified

### Permission / security checks

1. Support agent tries to issue credit without permission → Denied; only ops can issue credit  
2. Junior admin tries to impersonate a user → Denied; only senior admins  
3. Admin logs in from unusual location → Require MFA; log the login attempt  
4. Old audit logs are requested → Returned (no deletion); shown they're from X years ago

### Failure / recovery checks

1. Database query for user list fails → Show error "Unable to load users. Try again."; offer refresh  
2. Backup fails → Alert sent to ops; can retry manually  
3. Feature flag toggle fails (service down) → Clear error; flag remains in previous state; ops can retry  
4. Audit log is corrupted → Alert; restore from backup; no user-facing impact

---

## 15\. Open questions

1. **Admin authentication** — Should admins use SSO (Okta, Google), IP whitelist, or separate admin password? SSO is more secure.  
     
2. **Impersonation scope** — Should impersonation be limited to viewing only, or can admin also make changes on user's behalf? Viewing-only is safer.  
     
3. **Moderation SLA** — What's the target time to review flagged content? 24h, 4h, immediate?  
     
4. **Feature flag governance** — Should flag rollout decisions require approval? May be overkill for V1.  
     
5. **Audit log retention** — How long should audit logs be kept? 1 year, 7 years (legal requirement)?  
     
6. **A/B test toolkit** — Should we build custom A/B testing or use a third-party service (LaunchDarkly, Optimizely)? Custom is cheaper; third-party is more robust.  
     
7. **Support context panel integration** — Should we build custom or integrate with Zendesk/Intercom? Zendesk integration is standard; custom is faster for V1.

---

## 16\. Final implementation brief

**Objective:** Provide Marking.ai operations, support, and product teams with tools to manage users, subscriptions, content, and features without developer intervention.

**V1 scope:**

- User management (search, profile, reset password, disable, view activity)  
- Subscription management (issue credit, adjust plan, view payment history)  
- Content moderation queue (flag review, approval/removal, history)  
- Audit log viewer (search, export)  
- Feature flags (toggle globally, gradual rollout, cohort assignment)  
- A/B test configuration (define test, view results, declare winner)

**Technical approach:**

- Admin panel is separate from main app (different URL, authentication)  
- Role-based access control (RBAC) for different team functions  
- All actions logged in immutable audit trail  
- Feature flag evaluation in application code  
- Simple statistical analysis for A/B tests

**Launch criteria:**

- User management fully functional  
- Subscription management working  
- Moderation queue live with logging  
- Audit logs searchable and exportable  
- Feature flag library integrated  
- Admin access is secured and authenticated

**Success metrics:**

- Time to resolve support tickets: should decrease by 20%  
- Feature rollout speed: should be able to roll out features without code deployment  
- Audit compliance: 100% of high-stakes actions logged and auditable

**Future iterations:**

- Advanced user segmentation and cohort builder  
- Custom reporting and dashboards  
- Integration with external support tools (Zendesk, Intercom)  
- Third-party A/B testing service (LaunchDarkly)  
- Automated playbooks for common support issues  
- Admin notifications and alerts (user churned, error spike, etc.)


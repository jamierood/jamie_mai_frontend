# Feature Brief: Event-Triggered CRM Sync

| Metadata | Details |
|----------|---------|
| Feature | Event-Triggered CRM Sync |
| Scope | Real-time syncing of product events to CRM platforms |
| Priority | Medium |
| Status | Baseline V3 |
| Owned by | Product / Integration |
| Related docs | Lifecycle stage framework, transactional notifications |

---

## 1. Purpose and motivation

Marking.ai must sync key product events to the CRM (e.g., HubSpot, Customer.io) to enable:

- **Marketing automation:** Triggered campaigns based on user actions (welcome series, onboarding nudges, win-back)
- **Sales insights:** Understanding customer journey, identifying high-intent users, tracking conversion
- **Support and success:** Flagging at-risk users, tracking feature adoption, informing account management
- **Analytics and attribution:** Understanding which touchpoints drive engagement and retention

Events should be synced reliably and near-real-time without blocking product operations.

---

## 2. In scope

- Definition of core events to sync to CRM
- Webhook or event-driven architecture to trigger syncs
- Retry logic and failure handling to ensure reliability
- Event payload structure and field mapping
- Integration with major CRM platforms (HubSpot, Customer.io; extensible to others)
- Deduplication and idempotency checks
- Audit trail of synced events
- Admin tooling to monitor and resync events

---

## 3. Out of scope

- CRM platform-specific feature configuration (e.g., creating HubSpot workflows)
- Email template design or campaign logic (covered in transactional notifications)
- Detailed CRM API authentication and credential management
- Syncing of every product metric or granular event (focus on key events only)
- Bi-directional sync from CRM back to product (one-way for V3)

---

## 4. Core events to sync

### Event: User signup
**Trigger:** User creates account and verifies email

**CRM action:** Create or update contact record

**Payload:**
```json
{
  "event_id": "uuid",
  "event_type": "user.signed_up",
  "timestamp": "2026-03-31T12:00:00Z",
  "user_id": "uuid",
  "email": "teacher@school.edu",
  "lifecycle_stage": "signed_up",
  "source": "web | mobile | api",
  "utm_campaign": "optional",
  "utm_source": "optional",
  "utm_medium": "optional"
}
```

**CRM mapping:**
- Create contact if not exists
- Set first touch attribution data
- Enrol in "Welcome" email sequence


### Event: Profile created
**Trigger:** User completes initial profile setup

**CRM action:** Update contact with profile data

**Payload:**
```json
{
  "event_id": "uuid",
  "event_type": "user.profile_created",
  "timestamp": "2026-03-31T12:30:00Z",
  "user_id": "uuid",
  "email": "teacher@school.edu",
  "first_name": "Jane",
  "last_name": "Smith",
  "school_name": "Riverside Primary",
  "school_country": "UK",
  "subject_area": "Mathematics",
  "class_count": 3,
  "student_count_approx": 75
}
```

**CRM mapping:**
- Update contact fields (name, organisation, subject)
- Move to "Profile Created" stage
- Trigger onboarding email series


### Event: First assessment created
**Trigger:** User creates their first assessment in the system

**CRM action:** Update contact and mark milestone

**Payload:**
```json
{
  "event_id": "uuid",
  "event_type": "assessment.first_created",
  "timestamp": "2026-03-31T13:00:00Z",
  "user_id": "uuid",
  "email": "teacher@school.edu",
  "assessment_id": "uuid",
  "assessment_title": "Y7 Algebra Diagnostic",
  "question_count": 5
}
```

**CRM mapping:**
- Log milestone on contact
- Trigger "Onboarded" email if not already sent


### Event: First submission uploaded
**Trigger:** User uploads first student submission (PDF, image, or document)

**CRM action:** Update contact milestone

**Payload:**
```json
{
  "event_id": "uuid",
  "event_type": "submission.first_uploaded",
  "timestamp": "2026-03-31T13:30:00Z",
  "user_id": "uuid",
  "email": "teacher@school.edu",
  "submission_id": "uuid",
  "submission_type": "pdf | image | document",
  "assessment_id": "uuid"
}
```

**CRM mapping:**
- Log milestone
- Update "Last submission date" field


### Event: First mark completed
**Trigger:** User completes marking of their first submission (AI-generated or manual)

**CRM action:** Update contact to "Onboarded" stage and trigger conversion sequence

**Payload:**
```json
{
  "event_id": "uuid",
  "event_type": "mark.first_completed",
  "timestamp": "2026-03-31T14:00:00Z",
  "user_id": "uuid",
  "email": "teacher@school.edu",
  "submission_id": "uuid",
  "mark_method": "ai_assisted | manual",
  "assessment_id": "uuid",
  "days_to_first_mark": 2
}
```

**CRM mapping:**
- Move contact to "Onboarded" or "First Mark Complete" stage
- Log conversion event
- Trigger "Power User" email series
- Use "days_to_first_mark" for engagement analysis


### Event: Plan upgrade
**Trigger:** User subscribes to paid plan

**CRM action:** Update contact with subscription data

**Payload:**
```json
{
  "event_id": "uuid",
  "event_type": "subscription.plan_upgraded",
  "timestamp": "2026-03-31T14:30:00Z",
  "user_id": "uuid",
  "email": "teacher@school.edu",
  "plan_id": "pro_monthly",
  "plan_name": "Pro",
  "billing_cycle": "monthly | annual",
  "plan_price": 29.99,
  "plan_currency": "GBP",
  "subscription_id": "sub_12345",
  "lifetime_value_usd": 150.00
}
```

**CRM mapping:**
- Move contact to "Paying Customer" segment
- Log subscription event with value
- Update contact lifetime value (LTV)
- Trigger onboarding check-in email


### Event: Lifecycle stage changed
**Trigger:** User transitions to new lifecycle stage (see Lifecycle Stage Framework)

**CRM action:** Update contact stage and trigger stage-specific campaigns

**Payload:**
```json
{
  "event_id": "uuid",
  "event_type": "user.lifecycle_stage_changed",
  "timestamp": "2026-03-31T15:00:00Z",
  "user_id": "uuid",
  "email": "teacher@school.edu",
  "previous_stage": "onboarded",
  "new_stage": "first_mark_complete",
  "stage_entered_at": "2026-03-31T15:00:00Z",
  "days_in_previous_stage": 3
}
```

**CRM mapping:**
- Update contact's lifecycle stage
- Trigger stage-specific automation


### Event: Churn risk signal
**Trigger:** User moves to "at_risk" lifecycle stage (see Lifecycle Stage Framework)

**CRM action:** Flag contact and trigger retention campaign

**Payload:**
```json
{
  "event_id": "uuid",
  "event_type": "user.churn_risk_detected",
  "timestamp": "2026-03-31T15:30:00Z",
  "user_id": "uuid",
  "email": "teacher@school.edu",
  "days_since_activity": 45,
  "churn_risk_reason": "inactivity | subscription_expired | feature_issue",
  "last_activity_date": "2026-02-14",
  "previous_activity_level": "high | medium | low"
}
```

**CRM mapping:**
- Tag contact as "At Risk"
- Move to "Win-back" campaign
- Trigger support outreach


### Event: Churn confirmed
**Trigger:** User moves to "churned" lifecycle stage

**CRM action:** Archive contact with final data

**Payload:**
```json
{
  "event_id": "uuid",
  "event_type": "user.churned",
  "timestamp": "2026-03-31T16:00:00Z",
  "user_id": "uuid",
  "email": "teacher@school.edu",
  "total_lifetime_days": 180,
  "total_marks_completed": 156,
  "final_lifecycle_stage": "churned",
  "churn_reason": "inactivity | subscription_cancelled | user_deleted"
}
```

**CRM mapping:**
- Move contact to "Churned" or archive segment
- Log final metrics
- Stop automated campaigns


### Event: Reactivation
**Trigger:** Churned user returns and logs in or renews subscription

**CRM action:** Reactivate contact and trigger win-back confirmation

**Payload:**
```json
{
  "event_id": "uuid",
  "event_type": "user.reactivated",
  "timestamp": "2026-03-31T16:30:00Z",
  "user_id": "uuid",
  "email": "teacher@school.edu",
  "days_since_churn": 60,
  "reactivation_trigger": "login | subscription_renewal",
  "previous_churn_reason": "inactivity | subscription_cancelled"
}
```

**CRM mapping:**
- Move contact back to active segment
- Tag as "Reactivated"
- Trigger "Welcome Back" campaign
- Resume feature email series


---

## 5. Event payload structure

### Standard fields (all events)

```json
{
  "event_id": "uuid (unique per event)",
  "event_type": "string (namespace.action)",
  "timestamp": "ISO 8601 UTC timestamp",
  "user_id": "uuid",
  "email": "string (primary identifier)",
  "idempotency_key": "string (same event_id for retries)",
  "version": "integer (schema version, default: 1)"
}
```

### Payload size and complexity

- Keep payloads under 10KB
- Include only fields relevant to CRM action
- Avoid nested objects where flat structure is sufficient
- No personally identifiable data beyond what CRM already has (school name is OK; address is not without consent)

---

## 6. Technical architecture

### Event production

Events are triggered by product logic at key points:

- User signup handler triggers `user.signed_up`
- Profile creation handler triggers `user.profile_created`
- Mark completion handler triggers `mark.first_completed` (if first)
- Lifecycle stage transition triggers `user.lifecycle_stage_changed`

Events are placed on a durable queue (e.g., Redis, RabbitMQ, or Supabase queue) immediately.

### Event consumption and delivery

A dedicated service (worker/job) consumes events from the queue:

1. Deduplication: Check if event_id has already been processed (idempotency)
2. Validation: Verify payload schema and required fields
3. CRM delivery: Send to CRM platform via webhook or API
4. Retry logic:
   - Exponential backoff (1s, 10s, 100s, 1000s)
   - Max 5 retries over 24 hours
   - Log all failures for manual review
5. Audit logging: Record event_id, timestamp, CRM response, success/failure

### Reliability

- Events should not block product operations (async delivery)
- Failed events should not prevent the user from using the product
- All events should be logged to a database table for audit and manual resync
- CRM delivery should have SLA of 99% within 1 hour

### CRM platform abstraction

Support pluggable CRM backends:

```
CRMProvider interface:
  - send_event(event: Event) -> success/failure
  - get_contact(email: string) -> Contact or null
  - update_contact(email: string, fields: dict) -> success/failure
```

Implementations:
- HubSpot (HTTP API)
- Customer.io (HTTP API)
- Generic webhook (configurable via admin panel)

---

## 7. Data mapping and field alignment

### Email as primary identifier

- Email is the unique identifier for CRM contacts
- If a user changes email, this counts as a separate contact (no email merge)

### Lifecycle stage mapping

| Product stage | CRM field mapping |
|---------------|-------------------|
| signed_up | Stage: "Lead" |
| profile_created | Stage: "MQL" (Marketing Qualified Lead) |
| onboarded | Stage: "SQL" (Sales Qualified Lead) |
| first_mark_complete | Stage: "Customer" |
| active | Segment: "Active Customer" |
| at_risk | Segment: "At Risk" |
| churned | Segment: "Churned" |
| reactivated | Segment: "Reactivated" |

### Custom fields (if supported by CRM)

- `first_mark_date` (timestamp)
- `last_mark_date` (timestamp)
- `total_marks` (integer)
- `school_name` (string)
- `school_country` (string)
- `subject_area` (string)
- `class_count` (integer)
- `student_count` (integer)
- `subscription_plan` (string)
- `subscription_status` (enum)
- `days_in_current_stage` (integer, calculated on sync)

---

## 8. Admin tooling and manual intervention

### Event monitor dashboard

Internal admin page showing:
- Total events processed (last 24h, 7d, 30d)
- Events per type (breakdown)
- Failed events (with error reason and retry status)
- Failed event retry button (manual trigger)
- Last sync timestamp and status

### Resync tooling

Ability to resync historical events:

```
resync_events(
  user_id: optional uuid,
  event_type: optional string,
  date_range: optional (start, end),
  dry_run: boolean = true
)
```

- Dry run should show what would be sent without sending
- Must prevent duplicate sends (check deduplication table)
- Useful for reconciliation and fixing missed syncs

### CRM health check

Periodic validation:
- Count of contacts in CRM vs. users in product
- Sample random users and verify their CRM record matches product state
- Alert if discrepancy exceeds threshold (e.g., 5%)

---

## 9. User experience and product implications

### No product-facing changes required

This feature is entirely backend-driven. Teachers should not see CRM language or concepts in the UI.

### Privacy and consent

- CRM sync respects user communication preferences (see transactional notifications)
- Users can opt out of marketing emails without affecting transactional comms
- Privacy policy should disclose CRM vendor and data handling

---

## 10. Technical considerations

### Latency and throughput

- Event production: < 100ms added to user action
- Event delivery: Target 95% within 5 minutes, 99% within 1 hour
- Expected throughput at scale: 100-1000 events/min

### Storage and retention

- Event audit log retained for 12 months (for compliance and troubleshooting)
- Deduplication table kept for 30 days after event success
- Failed event log retained for 90 days (for manual review)

### Monitoring and alerting

Alert on:
- Delivery failure rate > 1% over 1 hour
- Latency > 5 minutes for 5% of events
- CRM API rate limit or auth failures
- Queue backlog > 10,000 events

---

## 11. Content and comms

CRM-triggered email campaigns are defined in transactional notifications brief.

---

## 12. Edge cases and error handling

### User signs up but does not verify email

- `user.signed_up` event should not fire until email is verified
- If signup is abandoned, no CRM action needed

### Duplicate email accounts

- If a user signs up with same email twice, treat as single CRM contact
- Second signup should not create duplicate event or contact

### CRM API failures

- Transient failures (network, timeout): Retry with exponential backoff
- Permanent failures (auth, bad payload): Log and alert; do not retry indefinitely
- Rate limiting: Implement backoff and queue management

### User deletes account

- Should delete their data from product (GDPR, privacy)
- Should also trigger CRM delete request or archival (depends on CRM policy)

### Subscription lifecycle

- Plan upgrade triggers `subscription.plan_upgraded`
- Plan downgrade triggers `subscription.plan_downgraded` (new event; not defined here but anticipated)
- Subscription renewal should update `subscription_expires_at` without firing event

---

## 13. Testing and validation

### Unit tests

- Event payload validation
- Deduplication logic
- CRM field mapping
- Retry logic and backoff calculation

### Integration tests

- End-to-end event production and delivery
- CRM API mocking and response handling
- Failure scenarios (API down, malformed response)
- Idempotency (sending same event twice produces single CRM update)

### Staging environment testing

- Full CRM integration testing with sandbox/staging CRM account
- Load testing (1000+ events/min throughput)
- Failure recovery testing (CRM down for 1 hour, then recovery)

---

## 14. Performance and scalability

- Event queue should support at least 10,000 events/day per user base size
- CRM delivery worker should be horizontally scalable (multiple workers consuming same queue)
- Database queries for deduplication and audit should use indexed lookups
- CRM API calls should respect rate limits (batch where possible)

---

## 15. Accessibility and inclusivity

No accessibility concerns for this backend feature.

---

## 16. Success metrics

- **Delivery reliability:** 99% of events delivered to CRM within 1 hour
- **Deduplication accuracy:** 100% (no duplicate events in CRM)
- **CRM data quality:** Manual audit shows 95%+ alignment with product state
- **Marketing impact:** Segmentation enables 2x+ increase in email engagement (baseline TBD)
- **Adoption:** CRM campaigns triggered by product events convert 10%+ of at-risk users (win-back success)

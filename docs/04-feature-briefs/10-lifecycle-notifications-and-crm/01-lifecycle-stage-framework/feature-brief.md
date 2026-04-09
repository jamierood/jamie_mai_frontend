# Feature Brief: Lifecycle Stage Framework

| Metadata | Details |
|----------|---------|
| Feature | Lifecycle Stage Framework |
| Scope | User progression tracking, CRM segmentation, analytics |
| Priority | Medium |
| Status | Baseline V3 |
| Owned by | Product / Analytics |
| Related docs | CRM sync, transactional notifications, internal notifications |

---

## 1. Purpose and motivation

Marking.ai needs to understand and track the journey of each teacher through the product. A robust lifecycle stage framework enables:

- **CRM segmentation** for targeted communications and outreach
- **Product analytics** to measure conversion, retention, and churn
- **Triggered workflows** that respond to key product milestones (e.g., onboarding prompts, win-back campaigns)
- **Resource prioritisation** by identifying at-risk users and power users

This framework should be a single source of truth for user progression, stored persistently and updated by product events.

---

## 2. In scope

- Definition and rules for each lifecycle stage
- Automatic stage transition logic based on product events and time-based criteria
- Storage of current stage and stage history on the user record
- Integration points with CRM sync, notifications, and analytics
- Clear entry and exit criteria for each stage
- Logic to prevent backward transitions where inappropriate

---

## 3. Out of scope

- Specific CRM platform implementation details (covered in event-triggered CRM sync)
- Email or notification content (covered in transactional and internal notifications)
- Attribution tracking beyond stage assignment (covered in attribution and source tracking)
- Workspace or multi-user role-based stage logic (single-user focus for V3)

---

## 4. Lifecycle stages

### Signed up
**Entry criteria:**
- User completes email sign-up and confirms email address

**Exit criteria:**
- User creates their profile (name, school details, preferences)

**Key attributes:**
- Email verified
- No profile created yet
- No assessments or submissions uploaded

**CRM context:** Early-stage user, not yet committed to trying the product


### Profile created
**Entry criteria:**
- User completes initial profile setup after sign-up

**Exit criteria:**
- User completes onboarding flow (views key features, creates first assessment, or uploads first submission)

**Key attributes:**
- Profile information complete
- No assessments created yet, or only exploration-level activity

**CRM context:** User is exploring; ready for onboarding comms


### Onboarded
**Entry criteria:**
- User completes onboarding flow (views core feature set, creates first assessment, or uploads first submission)

**Exit criteria:**
- User completes first mark (any submission marked with AI or manually)

**Key attributes:**
- Has seen core product features
- May have created assessments or uploaded submissions
- Not yet completed a marking action

**CRM context:** User understands the product; conversion moment is approaching


### First mark complete
**Entry criteria:**
- User successfully completes first mark on a submission (AI-generated or manual)

**Exit criteria:**
- User reaches "active" stage (defined below)

**Key attributes:**
- Proof of core workflow completion
- Likely to understand value proposition
- Transition phase to sustained usage

**CRM context:** Critical conversion point; user has validated the product


### Active
**Entry criteria:**
- User has completed first mark AND meets sustained activity criteria:
  - 2+ assessments created, OR
  - 5+ submissions marked in the last 30 days, OR
  - 3+ weeks since first mark with continued activity

**Exit criteria:**
- No activity for 60+ days (moves to "at_risk")

**Key attributes:**
- Regular, meaningful product usage
- Likely a paying or trial-active user
- Core product loop is working

**CRM context:** Healthy user; focus on retention and upsell


### At risk
**Entry criteria:**
- User is currently "active" or "first_mark_complete" AND:
  - No marking activity for 30-60 days, OR
  - No login for 45+ days, OR
  - Subscription expires and is not renewed

**Exit criteria:**
- User returns to active usage (marks a submission or logs in after 60+ day gap)

**Key attributes:**
- Previously engaged but disengaged
- May have payment or feature issues
- Win-back opportunity

**CRM context:** Retention focus; targeted outreach and re-engagement campaigns


### Churned
**Entry criteria:**
- User is "at_risk" AND:
  - No activity for 120+ days, OR
  - Subscription cancelled and not renewed for 30+ days

**Exit criteria:**
- User reactivates (logs in, marks submission, renews subscription)

**Key attributes:**
- No current usage or intent
- May unsubscribe from emails
- Win-back costs higher; focus on learning

**CRM context:** Analytics and learning; low-touch or automated re-engagement only


### Reactivated
**Entry criteria:**
- User was "churned" and returns:
  - New login after 120+ day gap, OR
  - Subscription renewed

**Exit criteria:**
- User returns to "active" stage (meets activity criteria), or returns to "at_risk" (if activity stops again)

**Key attributes:**
- Former user returning
- Proof of renewed intent
- May need onboarding refresh

**CRM context:** Opportunity for high-touch outreach and win-back success stories


---

## 5. Data model

### User record fields

```
user_id (PK)
email
current_lifecycle_stage: enum(signed_up, profile_created, onboarded, first_mark_complete, active, at_risk, churned, reactivated)
stage_entered_at: timestamp
first_mark_completed_at: nullable timestamp
last_activity_at: nullable timestamp (last login, mark, or submission)
last_mark_at: nullable timestamp
assessment_count: integer
submission_count: integer
marked_submission_count: integer
subscription_status: enum(free_trial, active, expired, cancelled)
subscription_expires_at: nullable timestamp
```

### Lifecycle history table

Optional but recommended for audit and analytics:

```
lifecycle_history_id (PK)
user_id (FK)
from_stage: enum
to_stage: enum
transition_timestamp: timestamp
trigger_event: string (e.g., 'first_mark_completed', 'inactivity_60_days')
```

---

## 6. Stage transition logic

### Automatic transitions

Transitions should be evaluated:
- On product events (creation of assessment, mark, submission)
- On daily cron job (for time-based transitions like inactivity)
- On user login (refresh last_activity_at)

### Transition rules

| From | To | Trigger | Time window |
|------|----|---------| ------------|
| signed_up | profile_created | Profile creation event | Immediate |
| profile_created | onboarded | First submission upload or assessment creation | Immediate |
| onboarded | first_mark_complete | First mark completed | Immediate |
| first_mark_complete | active | 2+ assessments OR 5+ submissions marked in 30 days | Evaluated daily |
| active | at_risk | No activity for 30-60 days | Daily cron |
| at_risk | churned | No activity for 120+ days | Daily cron |
| churned | reactivated | New login or subscription renewal | Immediate |
| reactivated | active | Meets active criteria again | Daily cron |
| at_risk | active | Returns to active usage | Immediate |
| reactivated | at_risk | Returns to inactivity | Daily cron |

### Backward transitions

- No backward transitions (e.g., active → onboarded) should occur
- Exception: reactivated can move to at_risk if inactivity resumes
- History should preserve the sequence of stages regardless

---

## 7. CRM and analytics integration

### Events that trigger sync

When a user transitions to a new stage, the event-triggered CRM sync should:
- Send the lifecycle stage change to the CRM platform
- Include timestamp and previous stage for context
- Tag the user for stage-specific campaigns

### Segments and campaigns

| Stage | Campaign intent | CRM action |
|-------|-----------------|-----------|
| signed_up | Encourage profile completion | Send onboarding series |
| profile_created | Drive trial usage | Send feature walkthrough |
| onboarded | Drive first mark | Send getting-started guide |
| first_mark_complete | Drive sustained usage | Send tips and best practices |
| active | Retain and upsell | Monitor for churn signals; send feature updates |
| at_risk | Re-engage | Send win-back campaign; offer support |
| churned | Learn and win back | Send low-touch survey; hold for 6 months |
| reactivated | Celebrate and solidify | Send welcome-back message; offer incentive |

---

## 8. User experience and product implications

### Onboarding flow
- Users exiting "signed_up" should not be forced through profile creation; it should be clear why profile info helps
- Transition to "onboarded" should feel natural and not require manual promotion

### Messaging
- Teachers should not see CRM-facing stage language in the product UI
- Stage transitions should feel organic and not create friction

### Loading and defaults
- If a user's stage is unclear on first login, default to "signed_up" and evaluate transitions on first action

### Privacy and consent
- Lifecycle tracking should respect privacy; users can opt out of marketing comms via preference centre
- Transactional comms (password reset, marking complete) are exempt from opt-out

---

## 9. Technical considerations

### Storage strategy

- Stage and timestamps stored on `users` table for real-time access
- Optional: `lifecycle_history` table for audit trail and analytics
- Last_activity_at updated on every user action (login, mark, submission)

### Computation efficiency

- Daily transition job should batch-evaluate all users against time-based criteria
- No need for real-time stage evaluation on every request
- Cache stage in session to avoid database hits per request

### Idempotency

- Transitions should be idempotent (running twice does not create duplicates)
- Use upsert logic for history records

---

## 10. Content and comms

No stage-specific content defined here; see transactional and internal notifications briefs for details.

---

## 11. Edge cases and error handling

### User with no activity

- If a user signs up but never creates a profile, they remain in "signed_up" indefinitely until profile creation or expiry rules are set
- Consider: should "signed_up" users be archived after 12 months without activity?

### Multiple marks on first day

- First mark complete transitions user to "first_mark_complete" immediately
- Active status evaluation may happen same day if other criteria met, but this is rare

### Subscription and billing edge cases

- Subscription expiry should not automatically move user to "at_risk"; activity is the key metric
- A user with expired subscription who marks submissions is still "active"
- A user with active subscription but no activity for 60 days moves to "at_risk"

### Timezone awareness

- Last_activity_at and inactivity windows should be timezone-aware or use UTC consistently
- Cron jobs should run once per day in a stable timezone (recommend UTC)

---

## 12. Testing and validation

### Unit tests
- Transition logic for each stage boundary
- Idempotency of transitions
- Handling of missing or null values (e.g., first_mark_at)

### Integration tests
- User creation and initial stage assignment
- Event triggers (mark created, submission uploaded) and resulting transitions
- Daily cron job lifecycle evaluation

### Analytics validation
- Count of users in each stage (sanity check: should see expected distribution)
- Transition funnel (% of signed_up that reach onboarded, active, etc.)
- Average time in each stage

---

## 13. Performance and scalability

- Lifecycle stage evaluation should not require full scan of users table on every cron run
- Use indexed queries on `last_activity_at` and `subscription_expires_at`
- Cache stage value in session to avoid database calls for every request
- Monitor cron job runtime as user base grows; may need sharding

---

## 14. Accessibility and inclusivity

- No specific accessibility concerns for this feature (backend-focused)
- CRM and campaign content should follow accessibility guidelines (see transactional notifications)

---

## 15. Success metrics

- **Adoption:** % of active users correctly segmented
- **Accuracy:** % of stage assignments that match manual review (audit sample)
- **Engagement:** Conversion rate from signed_up → active (target: 15-25% within 30 days)
- **Retention:** % of active users retained month-over-month (target: 85%+)
- **Churn signal detection:** % of churned users previously flagged as at_risk (target: 70%+)

---

## 16. Glossary and definitions

- **Activity:** Any user action including login, creating assessment, uploading submission, or marking submission
- **Mark:** An assessment response marked either by AI or manually by the teacher
- **Inactivity window:** Continuous period with no logged activity
- **Sustained usage:** Recurring engagement over multiple sessions, not one-off usage
- **At-risk user:** Engaged user showing disengagement signals; addressable with outreach
- **Churned user:** User with no addressable engagement and high re-acquisition cost

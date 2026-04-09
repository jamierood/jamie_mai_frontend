# Experimental Surfaces

## 1\. Feature metadata

| Item | Value |
| :---- | :---- |
| Feature name | Experimental Surfaces |
| Parent stage | Stage 12: Growth Surfaces and Ecosystem Extensions |
| Sub-stage | Safe, structured framework for testing new product ideas |
| Status | Draft |
| Priority | Low |
| Owner | Marking.ai Product |

---

## 2\. Overview

### What is this feature?

Experimental surfaces are a framework and infrastructure for safely testing new product ideas with willing teachers before rolling out widely.

Framework includes:

- **Feature flags** — Enable/disable new features gradually (0% → 10% → 50% → 100%)  
- **A/B testing infrastructure** — Randomly assign teachers to control vs variant; measure success metrics; determine statistical significance  
- **Beta feature opt-in** — Willing teachers can enable experimental features in settings; they get early access and provide feedback  
- **Experimental UI surfaces** — New features are visually marked as "beta" or "experimental"; can be enabled/disabled; feedback is easy to provide  
- **Safe rollback** — If a feature causes issues, it can be disabled instantly; users revert to previous UI/behavior  
- **Feedback collection** — In-app feedback forms, surveys, and user research tools to understand impact

The philosophy: **Test in the open, rollback fast, measure always.**

### Why are we building it?

Product development benefits from real user feedback before wide rollout. Teachers are willing to try new features if they can easily disable them. Experimental surfaces let Marking.ai:

- Test ideas with real users and real data  
- Measure impact (time saved, engagement, churn) with statistical rigor  
- Rollback instantly if something breaks or doesn't work  
- Collect qualitative feedback alongside quantitative metrics  
- Reduce risk of bad features breaking the product for everyone

### Primary user

Beta-friendly teachers who want early access to new features and are willing to give feedback.

### Secondary users

- Product team (data to make decisions)  
- Support team (context when beta users report issues)  
- Executives (early signals on feature impact)

---

## 3\. Problem to solve

### User problem

- Teachers don't know there are new features coming  
- No way for teachers to volunteer as beta testers  
- Features sometimes roll out and cause issues that aren't caught until wide deployment  
- Product team has to rely on guesses about whether features work; no real data

### User outcome

Teachers who want to try new things can opt into beta features. They feel valued (early access, their feedback matters) and have an easy escape hatch if the feature doesn't work for them.

### Business / product outcome

- Better feature quality (tested before wide rollout)  
- Faster feedback cycles (real users, real data, not guesses)  
- Reduced risk (rollback is instant, not a painful revert)  
- Happier power users (who love trying new things)  
- Data-driven product decisions (A/B tests with statistical rigor)

---

## 4\. Product context

### Where this sits in the workflow

Experimental surfaces run parallel to the core product. Teachers opt into experiments. Control flow looks the same as before; variant flow shows new UI/behavior.

Infrastructure is **not visible to teachers** unless they opt in. Experimental features are:

- Controlled via feature flags (admin can toggle)  
- Assigned via A/B tests (random cohort assignment)  
- Marked with "Beta" or "Experimental" badge in UI  
- Accompanied by feedback forms  
- Easily dismissed or toggled off by teachers

### Dependencies

- Feature flag library (from admin tooling, Stage 12\)  
- A/B testing infrastructure (from admin tooling, Stage 12\)  
- In-app feedback form / survey capability  
- Analytics to track feature adoption and impact

### Related product areas

- **Admin tooling** (Stage 12\) — Feature flag management and A/B test configuration  
- **Analytics** (Stage 11\) — Tracking feature usage and impact  
- **Support** — Context when beta users report issues  
- **Onboarding** — New users can be invited to beta features

---

## 5\. Scope

### In scope

- **Feature flags for new features** — Critical or high-risk features are behind flags; can be toggled on/off without code changes  
- **A/B testing framework** — Product team can define a test, assign random cohorts, and measure success metrics  
- **Beta opt-in** — Teachers can see upcoming beta features and enable them in settings  
- **Beta feature labelling** — New features are marked "Beta" or "Experimental" so teachers know they're not stable  
- **Feedback collection** — In-app forms asking "Is this feature helpful?" with optional text feedback  
- **Rapid rollback** — Any feature can be disabled in seconds if issues arise  
- **Experiment dashboard** — Product team can see real-time results of A/B tests and rollout progress  
- **Feature lifecycle tracking** — Mark features as stable, beta, or deprecated; sunset old features

### Out of scope

- Custom user research tools (surveys, interviews)  
- Video/audio feedback capture  
- Feature request voting or community consensus  
- Open-source feature roadmap or public commitments  
- Auto-rollback based on error rates (manual rollback only for V1)  
- Genetic algorithms or multi-armed bandit testing

### V1 product decisions

- **Feature flags for major features only** — Not every change gets a flag; only risky, new, or high-impact features  
- **A/B tests for key features** — Run tests for new marking algorithms, UI layouts, onboarding flows; not for every button change  
- **Beta features are optional** — No mandatory experiments; teachers opt in  
- **Feedback is simple** — "Is this helpful?" \+ optional text, not complex surveys  
- **Rollback is manual** — Product team decides when to rollback based on metrics; not automated  
- **Experiments have a defined end date** — Tests run for 2–4 weeks, then results are analyzed and decision is made (rollout or rollback)

---

## 6\. User stories

1. As a beta-friendly teacher, I want to see upcoming experimental features and opt in so I can try new things and help Marking.ai improve.  
     
2. As a product manager, I want to roll out a new marking algorithm to 10% of teachers, measure its impact on accuracy and time saved, and then expand to all teachers if successful.  
     
3. As a teacher using a beta feature, I want to easily provide feedback or disable the feature if it's not working for me.  
     
4. As a support engineer, I want to know if a user is in a beta test so I can understand context when they report an issue.  
     
5. As an executive, I want to see early signals on whether new features are resonating with users before we commit to them widely.

---

## 7\. Functional requirements

### Core behaviour

**Feature flags:**

- Each new feature has a flag (enabled globally, disabled globally, or rollout percentage)  
- Product team can toggle flag on/off from admin panel  
- Flag can be set to gradual rollout: 10% → 25% → 50% → 100% (with schedule)  
- Flag can be reverted instantly if issues arise  
- Teachers on flagged features see UI marked as "Beta"  
- If flag is disabled, teacher is reverted to previous UI; state is preserved if possible

**Beta opt-in:**

- Teachers can go to settings and see "Available Beta Features"  
- List shows: feature name, description, current status (rolling out to X% of users, or opt-in available)  
- Teacher can click "Try it" to enable a beta feature (if it's opt-in)  
- Teacher can click "Disable" to turn off a beta feature  
- Teachers are notified of new beta features (in-app notification, optional email)

**A/B testing:**

- Product team defines a test:  
  - Test name: e.g. "Marking Assistant v2 vs v1"  
  - Control: current marking assistant  
  - Variant: new marking assistant  
  - Success metric: e.g. "% of teachers who mark \>5 submissions"  
  - Duration: e.g. "2 weeks"  
- System randomly assigns teachers to control or variant (50/50)  
- System tracks success metric for both groups  
- After test period, product team sees results:  
  - Control metric: 60% of control group marked \>5 submissions  
  - Variant metric: 65% of variant group marked \>5 submissions  
  - Statistical significance: p-value 0.03 (variant is winner, p \< 0.05)  
- Product team declares variant as winner  
- Variant is rolled out to all users; control is retired

**Feedback collection:**

- Beta features have a "Feedback" button or in-line form  
- Form asks: "Is this feature helpful?" (Yes/No/Not sure)  
- If No, show: "What could we improve?" (optional text)  
- Feedback is logged and surfaced to product team  
- Teachers can provide feedback without disrupting their workflow (non-blocking)

**Beta feature labelling:**

- All beta features are marked with "Beta" or "Experimental" badge  
- Badge includes brief tooltip: "This is a new feature. We'd love your feedback."  
- Beta features are clearly separated from stable features in the UI

**Rapid rollback:**

- Feature is toggled off from admin panel instantly  
- Teachers on that feature are reverted to previous UI  
- Rollback is logged with reason  
- If data (marks, feedback) was created with beta feature, it's preserved

**Feature lifecycle:**

- Features have a status: development, beta, stable, deprecated  
- Deprecated features are hidden from new users but remain for existing users  
- Sunset date is displayed for deprecated features (e.g. "This feature will be removed on 2026-09-01")

### Rules and constraints

- Feature flags cannot cause data loss (if flag is disabled, previous state is accessible)  
- A/B test assignments are random and consistent per user (user always sees same variant)  
- Feedback is collected opt-in (not mandatory)  
- Beta features are clearly marked; teachers are never surprised by experimental UI  
- Rollback is instant; no gradual phase-out  
- Experiments have a fixed timeline; results are analyzed on schedule (not left running indefinitely)

### Status / lifecycle behaviour

- **Feature creation:** Feature is created in development, behind a flag (disabled by default)  
- **Beta launch:** Flag is enabled for 10% of users; A/B test (if applicable) begins  
- **Rollout:** If results are positive, flag is enabled for more users (25% → 50% → 100%)  
- **Stable:** Feature is enabled for all users; flag is removed (or flag remains for emergency rollback)  
- **Deprecation:** Feature is marked deprecated; hidden from new users; sunset date is set  
- **Rollback:** Feature is disabled; flag is toggled off; users revert to previous UI

---

## 8\. Data and system implications

### Core entities involved

- **Feature** — name, description, status (dev, beta, stable, deprecated), flag\_name, created\_at, deployed\_at, sunset\_at  
- **Feature flag** — name, enabled (global), rollout\_percentage, updated\_at, updated\_by, parameters (JSON)  
- **AB test** — id, feature\_id, control\_variant, variant\_variant, success\_metric, status (running, completed, rolled\_back), created\_at, ended\_at, results (JSON)  
- **AB test cohort** — user\_id, test\_id, variant (control or variant), created\_at  
- **Feedback** — id, user\_id, feature\_id, question (is helpful?), answer (yes/no/unsure), text\_feedback (optional), created\_at  
- **Feature beta opt-in** — user\_id, feature\_id, opted\_in\_at, disabled\_at

### Data inputs

- Feature flag configuration (from admin panel)  
- A/B test definition (from product team)  
- User feedback (from in-app forms)  
- A/B test results (computed metrics)

### Data outputs

- Feature flag state (to application)  
- User's assigned variant (to application)  
- Experiment results (dashboard for product team)  
- Feedback log (for product team review)

### Schema / backend implications

- New tables: `features`, `feature_flags`, `ab_tests`, `ab_test_cohorts`, `feedback`, `feature_beta_optins`  
- Updated `users` table: add fields to track feature preferences  
- API endpoints for:  
  - Fetching feature flag state  
  - Recording feedback  
  - Retrieving experiment results  
  - Opting in/out of beta features  
- Feature flag evaluation in application code (check if feature is enabled for current user)

### Permissions / access rules

- Teachers can view and enable beta features in their settings  
- Product team can view experiment results (aggregate, not per-user)  
- Admin can toggle feature flags  
- Feedback is visible to product team (not public)

### Privacy / security considerations

- Feature flag state is not PII; can be logged  
- A/B test cohort assignment is logged for reproducibility  
- Feedback is collected with consent (user can opt out)  
- Feedback text may contain PII; handled carefully (not logged in full)  
- Rollback must preserve data (marks, feedback) created with previous feature

---

## 9\. Edge cases and failure modes

**Feature flag edge cases:**

- Feature flag is changed while user is actively using the feature → User sees old UI until page refresh; new UI on next session  
- Teacher enables a beta feature, then flag is disabled globally → Teacher reverts to stable UI; state is preserved  
- Feature flag parameter is invalid (e.g. \>100% rollout) → Validation prevents invalid config; shows error

**A/B test edge cases:**

- User is assigned to control, but variant is rolled out globally → User is still on control until they opt out of test (or test ends)  
- Test is running but is manually ended early → Results are analyzed with current sample size (may be underpowered)  
- Both control and variant fail (metrics are terrible) → Product team can choose neither (rollback); restart development

**Feedback edge cases:**

- Teacher provides negative feedback on beta feature but doesn't disable it → Acceptable; feedback is recorded regardless of usage  
- Feedback text contains profanity or personal data → Flag for review; handle per privacy policy  
- Teacher tries to submit feedback twice → Dedup by user\_id, feature\_id, date (only one feedback per user per day per feature)

**Rollback edge cases:**

- Feature is rolled back but data created with feature remains → Data is preserved; feature that created it is unavailable  
- User has enabled a beta feature, then it's rolled back → User reverts to stable UI; state is preserved  
- Rollback is triggered but some users haven't synced yet → Eventual consistency; UI will revert on next refresh

---

## 10\. Screen impact

### New screens required

- **Beta features list** (in settings)  
    
  - Available beta features with descriptions  
  - "Try it" button to enable  
  - Current rollout status (X% of users, or opt-in available)  
  - Disable button if already enabled


- **Feature feedback modal/form**  
    
  - "Is this feature helpful?" question  
  - Yes/No/Not sure buttons  
  - Optional text field for improvement suggestions  
  - "Thanks for your feedback" confirmation


- **Experiment results dashboard** (admin only)  
    
  - List of running experiments  
  - Control vs variant metrics  
  - Statistical significance indicator  
  - Declare winner button


- **Feature lifecycle page** (admin only)  
    
  - List of all features with status  
  - Feature flags, dates, deprecation info  
  - Rollout progress

### Existing screens impacted

- **Settings screen** — Add "Beta features" section with list and toggle  
- **All new feature screens** — Add "Beta" badge or indicator  
- **Feature screens** — Add "Feedback" button or form  
- **Support/admin screens** — Show if user is in A/B test (for context)

### New UI states introduced

- "Beta" badge on experimental features  
- "Feedback" button (clickable, opens form)  
- Loading state during feedback submission  
- Confirmation message after feedback submitted  
- A/B test assignment info (admin/support only)  
- Rollback confirmation dialog

### Screen briefs to create or update

- `20-experimental-surfaces/beta-features-settings.md`  
- `20-experimental-surfaces/feedback-form-modal.md`  
- `20-experimental-surfaces/experiment-results-dashboard.md`  
- `20-experimental-surfaces/feature-lifecycle-admin.md`

---

## 11\. Component implementation notes

### Reuse guidance

- Use existing `Badge` component for "Beta" label  
- Reuse `Button` and `Modal` for feedback form  
- Reuse `Table` for experiment results and feature list  
- Reuse `Toggle` component for enabling/disabling beta features  
- Reuse `Alert` for deprecation warnings  
- Reuse `Metric` card for experiment metrics

### Likely reusable patterns

- **Beta badge** — Visual indicator on beta features  
- **Feature toggle** — Enable/disable button for beta features  
- **Feedback form** — Simple form with question and optional text  
- **Metric card** — Shows one metric (e.g. control vs variant conversion rate)  
- **Status badge** — Shows feature status (beta, stable, deprecated)  
- **Rollback confirmation** — Modal to confirm rollback action

### New components to create

- `BetaFeaturesSettings` — List of available beta features with toggles  
- `FeedbackForm` — Modal/form for collecting feature feedback  
- `ExperimentResultsTable` — Display A/B test results with metrics  
- `FeatureLifecycleList` — Admin view of features and statuses  
- `BetaBadge` — Visual indicator "Beta" or "Experimental"  
- `DeprecationWarning` — Alert that feature is being sunset  
- `RolloutProgressBar` — Shows rollout status (10% → 50% → 100%)

---

## 12\. Observability and supportability

### Logging / monitoring needs

- **Feature flag metrics:**  
    
  - How many users are on each feature flag  
  - Flag toggle history (who changed it, when, to what state)  
  - Flag revert/rollback history  
  - Flag errors (invalid config, evaluation errors)


- **A/B test metrics:**  
    
  - Test progress (running, completed, rolled back)  
  - Cohort sizes (control vs variant)  
  - Success metric values for both cohorts  
  - Statistical power (will test reach significance?)  
  - Time to decision (how long until results are clear?)


- **Feedback metrics:**  
    
  - Feedback volume per feature  
  - Feedback sentiment (% helpful, % not helpful)  
  - Common improvement suggestions  
  - Feedback submission errors


- **User engagement:**  
    
  - % of teachers on beta features  
  - Beta feature retention (do teachers keep it enabled?)  
  - Rollback rate (how often do teachers disable beta features?)

### Support / admin considerations

- Support team should know if a user is in a beta test (context for issues)  
- Feedback should be routed to product team (not support team)  
- Common feedback patterns should be surfaced (e.g. "multiple teachers said feature X was confusing")  
- A/B tests should have clear acceptance criteria before launch (what counts as success?)

### Audit trail requirements

- Feature flag changes are logged (who, when, to what state)  
- A/B test results are logged (final metrics, decision made)  
- Rollback events are logged (which feature, why, who approved)  
- Feedback is logged (timestamped, per user, per feature)

---

## 13\. Acceptance criteria

1. **Feature flags** — New features can be toggled on/off globally and per-cohort without code changes; rollout can be gradual (0% → 10% → 50% → 100%); rollback is instant.  
     
2. **A/B testing** — Product team can define a test, randomly assign cohorts, measure success metrics, and determine statistical significance; results are clear and actionable.  
     
3. **Beta opt-in** — Teachers can see available beta features and enable them in settings; enabled features are marked "Beta"; teachers can disable at any time.  
     
4. **Feedback collection** — Beta features have a "Feedback" form; teachers can rate helpfulness and provide text feedback; feedback is logged and visible to product team.  
     
5. **Safe rollback** — Features can be disabled instantly; users revert to previous UI; data created with feature is preserved; rollback is logged.  
     
6. **Feature lifecycle** — Features are tracked through development, beta, stable, and deprecated states; deprecated features have sunset dates.  
     
7. **Performance** — Feature flag evaluation is fast (\<10ms); experiment dashboard loads within 2s; no user-facing performance impact from experimental infrastructure.

---

## 14\. QA scenarios

### Happy path

1. Product team develops new marking assistant (v2)  
2. Feature is hidden behind a flag (disabled by default)  
3. A/B test is created: control (v1 assistant) vs variant (v2 assistant)  
4. Flag is enabled for 10% of users; test runs  
5. After 2 weeks, results show: v2 improved time-saved metric by 15% (p \< 0.05, significant)  
6. Product team declares v2 as winner  
7. Flag is enabled for all users (gradual: 10% → 25% → 50% → 100%)  
8. All teachers now use v2; test is archived  
9. Old v1 code is eventually removed (after v2 is stable)

### Edge cases

1. Teacher enables a beta feature, then feature flag is disabled globally → Teacher reverts to stable UI; feedback from that session is preserved  
2. A/B test shows both variants are terrible → Product team can choose neither; feature is rolled back; development continues  
3. Teacher provides negative feedback on beta feature but keeps it enabled → Feedback is logged; teacher choice is respected  
4. Feature is rolled back but marks were created with that feature → Marks remain; feature that created them is unavailable

### Permission / security checks

1. Teachers can only enable/disable beta features for themselves (not others)  
2. Feature flag changes are restricted to product/admin team  
3. A/B test results are visible to product team (not individual-level data)  
4. Feedback is logged with user\_id (privacy: not exposed in public logs)

### Failure / recovery checks

1. Feedback submission fails (network error) → Show error; offer retry  
2. Feature flag toggle fails (API down) → Show error; flag remains in previous state; can retry  
3. A/B test query fails to compute metrics → Extend test deadline, try again; don't force a decision with bad data  
4. Rollback fails (data inconsistency) → Manual intervention; support team involved

---

## 15\. Open questions

1. **Feedback depth** — Should we collect only yes/no responses, or also ask for detailed feedback? Simple (yes/no \+ optional text) is less intrusive.  
     
2. **Experiment sample size** — How many users should be in a test before results are considered valid? 100–500 per cohort is typical.  
     
3. **Test duration** — Should tests run for a fixed time (2 weeks) or until statistical significance? Fixed time is simpler; statistical power is more rigorous.  
     
4. **Feature deprecation** — How long should we keep deprecated features before removing them? 3–6 months is typical.  
     
5. **Feedback analysis** — Who reviews feedback (product manager, support team, AI)? Manual review of all feedback is best; AI summary for high volume.  
     
6. **A/B test variants** — Should we support 3+ variants (not just control vs 1 variant)? Complexity increases; 2-arm tests are simpler for V1.  
     
7. **Mandatory experiments** — Should some features be mandatory A/B tests (no opt-out)? Teachers should be able to opt out of experiments.

---

## 16\. Final implementation brief

**Objective:** Create a safe, structured framework for testing new product ideas with real users before wide rollout, with fast rollback and feedback loops.

**V1 scope:**

- Feature flags (global on/off, gradual rollout, per-cohort control)  
- A/B testing framework (random cohort assignment, metric tracking, statistical significance)  
- Beta feature opt-in (teachers see beta features in settings, can enable/disable)  
- Beta feature labelling ("Beta" badge on experimental UI)  
- In-app feedback collection ("Is this helpful?" \+ optional text)  
- Safe rollback (instant disable, data preserved)  
- Feature lifecycle tracking (dev, beta, stable, deprecated)

**Technical approach:**

- Feature flags evaluated in application code (check if feature is enabled)  
- A/B test cohort assignment (random per user, stored in database)  
- Feedback collected via simple in-app form  
- Experiment results computed from logged metrics  
- Rapid rollback via flag toggle

**Launch criteria:**

- Feature flag library functional  
- A/B test framework set up  
- Beta opt-in UI working  
- Feedback collection working  
- Rollback tested and documented  
- Admin dashboard for managing flags/tests

**Success metrics:**

- Rollout time (new feature → wide rollout in \<2 weeks if successful)  
- Rollback time (issue detected → feature disabled in \<1 hour)  
- Beta participation rate (% of teachers opting into beta features)  
- Feedback quality (actionable feedback collected per feature)  
- A/B test statistical power (tests reach significance in planned timeframe)

**Future iterations:**

- Multi-arm tests (control vs variant A vs variant B)  
- Automated rollback (if error rate spikes, auto-disable feature)  
- Cohort targeting (run feature for specific user segments: by school, by plan level, etc.)  
- Integration with user research tools (surveys, interviews, session replay)  
- Feature dependency management (feature X depends on feature Y, can't rollback Y if X is active)


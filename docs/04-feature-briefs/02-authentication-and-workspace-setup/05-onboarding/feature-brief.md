# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Onboarding |
| Parent stage | Stage 2: Authentication and Workspace Setup |
| Sub-stage | 05-onboarding |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The guided first-run experience for new teachers. This covers:

- **Onboarding flow** (optional interactive walkthrough, product education)
- **First success path** (quick-start to first assessment creation)
- **Value demonstration** (show what marking is, why Marking.ai helps)
- **Feature tour** (highlight key UI, explain navigation)
- **Free allowance introduction** (explain how many assessments/submissions allowed)
- **Option to skip** (user can dismiss and jump to dashboard)
- **Progress tracking** (user knows they're making progress)

### Why are we building it?

New users don't know how to use Marking.ai. Without onboarding:

- Users are confused about what to do next (high abandonment)
- Users don't understand value proposition (don't appreciate AI features)
- Users miss key workflows (e.g., don't know they can upload bulk submissions)
- Users don't understand limits or free tier (unclear expectations)
- Product feels empty or unclear (overwhelming options, no guidance)

Onboarding should feel encouraging, not bureaucratic. Goal: get user to first successful marking experience as fast as possible.

### Primary user

New teachers (just created account and profile, now activated for first time).

### Secondary users

- Returning users with major feature updates (can re-run onboarding)
- Support (can share onboarding link for confused users)

## 3. Problem to solve

### User problem

- New teacher doesn't know where to start
- New teacher doesn't understand what Marking.ai does or why it helps
- New teacher is overwhelmed by interface (too many options, unclear navigation)
- New teacher doesn't understand limitations (free tier limits)
- New teacher wants to jump in immediately (doesn't want lengthy walkthrough)

### User outcome

- Teacher understands Marking.ai's core value (saves time marking)
- Teacher can create first assessment in < 5 minutes (even without explicit guidance)
- Teacher knows where to find help and what to do next
- Teacher understands free tier limits and what upgrade unlocks
- Teacher feels confident and ready to use product
- Teacher can skip onboarding if they prefer (low friction)

### Business / product outcome

- New user activation rate increases (users understand value quickly)
- Time to first marking decreases (user reaches value fast)
- User confidence increases (clear guidance reduces support burden)
- Upsell opportunity (free tier limits mentioned, upgrade path clear)
- Product walkthrough is analytics-trackable (can measure engagement)

## 4. Product context

### Where this sits in the workflow

Onboarding is the bridge between account setup and independent use:

```
Profile setup → Onboarding → Dashboard (with guided first action)
```

Onboarding feeds into:

- **Assessment creation** (user creates first assessment, either self-guided or via onboarding prompt)
- **Dashboard** (user enters workspace, sees quick-start or default view)
- **Documentation / help** (user can access support, tutorials, FAQ)

### Dependencies

- **Profile setup**: Onboarding happens after profile is complete; may reference teaching context (subject, year level)
- **Dashboard**: Onboarding may overlay or integrate with dashboard
- **Assessment creation**: First action after onboarding is typically creating assessment
- **Help system**: Onboarding may link to full documentation

### Related product areas

- **Assessment creation**: May be triggered from onboarding
- **Dashboard**: Home after onboarding
- **Settings**: User can access settings from onboarding
- **Help / support**: Links to documentation, email support

## 5. Scope

### In scope

- Onboarding flow (sequence of steps or modals, interactive walkthrough)
- Product value proposition (brief explanation of what Marking.ai does)
- Key UI tour (highlight important buttons, navigation, features)
- First action prompt (encourage user to create assessment or upload submission)
- Free tier explanation (limits on assessments, submissions, tokens)
- Dismissal / skip option (user can close onboarding and explore independently)
- Completion state (mark onboarding as complete, don't show again)
- Personalisation (if profile has teaching context, reference it in onboarding)
- Help links (direct to documentation, email support, FAQ)
- Progress indicator (user sees progress through onboarding steps)

### Out of scope

- Interactive tutorial with dummy data (too complex for V1)
- Video tutorials (defer to Phase 2 if needed)
- Multi-language onboarding (English-only in V1)
- A/B testing of onboarding flows (can add if data shows value)
- Customised onboarding per role (single role in V1; add in workspace phase)
- Interactive tour of every single feature (keep focused on core value)
- Animated onboarding (static UI sufficient for V1)

### V1 product decisions

- Onboarding is a sequence of 3-5 steps (not overwhelming)
- Step 1: Welcome message, brief value prop, profile acknowledgement
- Step 2: Tour of dashboard (key buttons, navigation)
- Step 3: Create first assessment or upload submission (call-to-action)
- Step 4: Explain free tier (limits, upgrade path)
- Step 5: Done, user is ready (option to re-visit help later)
- User can skip any step (not forced to complete)
- User can dismiss onboarding entirely (shows message "You can always access onboarding from help menu")
- Onboarding is not re-shown after first completion (unless user explicitly requests)
- Onboarding may reference user's teaching context (e.g., "As a Year 10 Maths teacher, you can...")

## 6. User stories

- As a new teacher, I see an onboarding flow when I first log in after profile setup
- As a new teacher, I can see a brief explanation of what Marking.ai does and why it helps
- As a new teacher, I can dismiss onboarding if I want to explore independently
- As a new teacher, I understand where to find key features (create assessment, upload submissions, view marks)
- As a new teacher, I am prompted to create my first assessment; I can do so directly from onboarding
- As a new teacher, I understand my free tier limits (e.g., "You can create 3 assessments for free")
- As a new teacher, I know how to access help (documentation, email support, FAQ) from onboarding
- As a returning user, I do not see onboarding (unless I request it from help menu)
- As a teacher, if I have teaching context in my profile, onboarding references it (e.g., "As an English teacher")

## 7. Functional requirements

### Core behaviour

- **Onboarding entry**: After profile setup, user is redirected to `/onboarding`; onboarding modal or flow is shown immediately
- **Welcome step**: Display welcome message with teacher's name (e.g., "Welcome Sarah, let's get you marking!"); brief value prop (e.g., "Marking.ai saves teachers time marking student work with AI assistance")
- **Tour step**: Highlight key dashboard areas:
  - Create Assessment button (large, highlighted)
  - Upload Submissions link
  - View Assessments / Marks area
  - Settings and Help links
- **First action prompt**: Offer two choices:
  - "Create your first assessment" (button takes user to assessment creation flow)
  - "Skip for now" (button dismisses onboarding, goes to dashboard)
- **Free tier info step**: Display limits (e.g., "Free tier: 3 assessments, 30 submissions per assessment, unlimited feedback marks")
- **Help & support step**: Show links to:
  - Documentation / getting started guide
  - Email support
  - FAQ
- **Onboarding complete**: Message "You're ready to go!" with button "Go to dashboard"
- **Personalisation**: If user profile has teaching context (subject, year level), reference it (e.g., "As a Maths teacher, you can...")
- **Dismiss option**: Every step has option to skip rest of onboarding ("Skip onboarding" link or X button)
- **Progress indicator**: Show progress (Step 1 of 5, or visual indicator like dots)
- **No re-display**: After completion, onboarding is not shown again (unless user accesses Help > Onboarding or similar)

### Rules and constraints

- Onboarding is shown only on first login after profile setup (first_time_user = true, onboarding_state = ONBOARDING_IN_PROGRESS)
- User can skip at any point (no forced completion)
- Onboarding state updated to ONBOARDING_COMPLETE when user finishes or skips
- If user creates assessment from onboarding prompt, flow is seamless (no page reload, remains in onboarding context)
- User name and teaching context (if provided) are used to personalise messaging
- Help links are correct (point to real documentation, email address, FAQ URL)
- Onboarding is responsive on mobile and desktop
- Onboarding does not block user from accessing other features (user can navigate away)

### Status / lifecycle behaviour

- **Onboarding flow**:
  - ONBOARDING_IN_PROGRESS (user in onboarding) → STEP_1 (welcome shown) → STEP_2 (tour shown) → STEP_3 (first action) → STEP_4 (free tier info) → STEP_5 (done) → ONBOARDING_COMPLETE (marked complete, onboarding_state updated)
- **Dismissal**:
  - Any step → SKIP (user dismissed) → ONBOARDING_COMPLETE (marked complete, do not re-show)
- **First action**:
  - STEP_3 → CREATE_ASSESSMENT (user clicks create assessment) → Returns to onboarding after creation → STEP_4 (continue onboarding) or ONBOARDING_COMPLETE (user has taken action, dismiss onboarding, go to dashboard)

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `users.onboarding_state` | ONBOARDING_IN_PROGRESS, ONBOARDING_COMPLETE, ONBOARDING_SKIPPED |
| `users.first_time_user` | Boolean, set to false after onboarding completion |
| `onboarding_events` (optional) | Track which steps user completed, which they skipped, time spent |

### Data inputs

- User profile (name, subject, year level for personalisation)
- Free tier limits (from configuration)
- Help documentation URLs
- Support email

### Data outputs

- Onboarding state updated to ONBOARDING_COMPLETE
- First-time user flag set to false
- Onboarding events logged (steps completed, skipped, duration)
- Possible: Assessment created (if user takes first action during onboarding)

### Schema / backend implications

- `users.onboarding_state` column (enum: ONBOARDING_IN_PROGRESS, ONBOARDING_COMPLETE, ONBOARDING_SKIPPED)
- Optional: `onboarding_events` table (user_id, event_type: STEP_VIEWED, STEP_SKIPPED, ONBOARDING_COMPLETED, timestamp, step_number)
- No new tables required; mostly UI state management

### Permissions / access rules

- **New user (first_time_user = true)**: Can see onboarding
- **Returning user (first_time_user = false)**: Cannot see onboarding (unless explicitly requested)
- User can access settings and other features while in onboarding (not blocked)

### Privacy / security considerations

- Onboarding references user's name and teaching context (personalisation)
- No sensitive data exposed in onboarding
- Help links are secure (HTTPS, no email/password in URLs)

## 9. Edge cases and failure modes

- **User navigates away during onboarding** (to dashboard or settings): Allow it; onboarding state is preserved; next login shows option to resume or skip
- **User creates assessment during onboarding**: After creation, return to onboarding step 4; offer option to continue or skip
- **User's profile is incomplete** (no name, subject, year level): Onboarding still shows, but personalisation is generic (no "As a Maths teacher" message)
- **Free tier limits are 0** (no free assessments): Onboarding still shows value prop; upgrade prompt included
- **Help documentation link is broken**: Show error message; offer email support link instead
- **User is on mobile**: Onboarding is responsive; buttons are touch-friendly; flow is the same
- **User skips onboarding immediately**: Onboarding marked complete; user sees dashboard; can access onboarding from Help menu later

## 10. Screen impact

### New screens required

- **Onboarding flow** (`/onboarding`): Series of modal screens or pages (5 steps):
  1. Welcome + value prop
  2. Dashboard tour
  3. First action (create assessment or skip)
  4. Free tier explanation
  5. Completion message
- **Onboarding accessible from help menu** (Help → Restart Onboarding)

### Existing screens impacted

- **Dashboard**: May show onboarding as modal overlay or within dashboard layout
- **Help / documentation page**: Link to restart onboarding
- **Settings**: User can skip onboarding preference (optional)

### New UI states introduced

- Onboarding modal/step states
- Progress indicator (step counter or visual progress)
- Skip/dismiss button states
- Welcome message with user name

### Screen briefs to create or update

- Screen brief: `03-onboarding-and-workspace-setup-screens/02-onboarding-flow.md`
- Screen brief: `03-onboarding-and-workspace-setup-screens/03-onboarding-step-1-welcome.md`
- Screen brief: `03-onboarding-and-workspace-setup-screens/04-onboarding-step-2-tour.md`
- Screen brief: `03-onboarding-and-workspace-setup-screens/05-onboarding-step-3-first-action.md`
- Screen brief: `03-onboarding-and-workspace-setup-screens/06-onboarding-step-4-free-tier.md`

## 11. Component implementation notes

Onboarding is primarily UI and state management. Integrates with profile data and configuration.

### Components

- `OnboardingFlow`: Container managing onboarding steps, state, transitions
- `OnboardingStep`: Wrapper for individual step (welcome, tour, etc.)
- `WelcomeStep`: Display welcome message, user name, value prop
- `TourStep`: Highlight dashboard areas, explain key buttons
- `FirstActionStep`: Prompt to create assessment, option to skip
- `FreeTierStep`: Display limits, upgrade information
- `CompletionStep`: Success message, go to dashboard
- `ProgressIndicator`: Show step counter or progress dots

### Utilities

- `lib/onboarding/get-onboarding-state.ts`: Determine if user should see onboarding
- `lib/onboarding/complete-onboarding.ts`: Update user state, mark first_time_user false
- `lib/onboarding/personalise-onboarding.ts`: Inject user's name, teaching context into messages
- `config/free-tier.ts`: Define free tier limits (assessments, submissions, etc.)

### Hooks

- `useOnboarding`: Manage onboarding flow state (current step, dismiss, skip, complete)
- `useOnboardingPersonalisation`: Get user data for personalisation (name, subject, year level)
- `useFreeTierLimits`: Get current free tier limits
- `useOnboardingAnalytics`: Track onboarding events (optional)

### Likely reusable patterns

- **Step-based flow**: Used for multi-step flows (assessment creation, etc.)
- **Modal overlay**: Used for notifications, confirmations
- **Progress indicator**: Used for multi-step workflows
- **Dismissal / skip pattern**: Used for other optional flows

## 12. Observability and supportability

### Logging / monitoring needs

- Onboarding started (user reached onboarding page)
- Each step viewed (step 1, step 2, etc., with timestamp)
- Step skipped (which step was skipped)
- Onboarding completed (all steps finished)
- Onboarding dismissed (at which step)
- Time spent in onboarding (total, per step)
- First action taken during onboarding (assessment created, submission uploaded, etc.)
- Onboarding re-accessed (user requested onboarding from help menu)

### Support / admin considerations

- Admin dashboard shows onboarding completion rate (% of new users who complete onboarding)
- Admin dashboard shows average time in onboarding
- Admin can see which steps users skip most often (UX improvement indicator)
- Support can share onboarding link with confused users
- Support can manually restart onboarding for user if needed

### Audit trail requirements

- Onboarding events logged (user_id, event_type, step_number, timestamp)
- Time spent per step tracked (optional)
- Completion state logged

## 13. Acceptance criteria

1. New user after profile setup is directed to onboarding; onboarding displays welcome message with user's name and brief value proposition.

2. Onboarding flow has 4-5 clear steps; user can see progress (step counter or visual indicator) and can skip at any point.

3. Dashboard tour step highlights key buttons and features (Create Assessment, Upload Submissions, View Marks); explanations are clear and brief.

4. User can create first assessment directly from onboarding prompt; flow is seamless (no page reload, returns to onboarding after creation).

5. Free tier limits are clearly explained (number of assessments, submissions, or other limit); upgrade path is mentioned.

6. Onboarding is responsive on mobile and desktop; buttons are touch-friendly; text is readable.

7. User who dismisses or completes onboarding is not shown it again (unless explicitly requested from Help menu).

8. Onboarding references user's teaching context if available (e.g., "As a Maths teacher, you can...").

9. All help links in onboarding are correct and functional (point to real documentation, email address, etc.).

10. Onboarding events are tracked and visible in analytics (completion rate, skipped steps, time spent).

## 14. QA scenarios

### Happy path

- New teacher completes profile setup
- Redirected to `/onboarding`
- Sees welcome step: "Welcome Sarah, let's get you marking!"
- Clicks next button to tour step
- Sees dashboard highlights (Create Assessment button, etc.)
- Clicks next button to first action step
- Clicks "Create your first assessment"
- Redirected to assessment creation flow
- Creates assessment successfully
- Returned to onboarding (optional: skip to dashboard or continue with remaining steps)
- Views free tier info step
- Completes onboarding
- Redirected to dashboard

### Edge cases

- User skips onboarding on welcome step: onboarding marked complete, redirected to dashboard
- User creates assessment during first action step: assessment is created, onboarding continues or ends
- User navigates to dashboard during onboarding: onboarding state is preserved, can resume on next visit
- User is on mobile: onboarding is responsive, touch-friendly, readable
- User's name is very long: text is truncated or wrapped appropriately
- User has no teaching context: onboarding is still personalised generically (no "As a Maths teacher" message)

### Permission / security checks

- Only new users (first_time_user = true) see onboarding on first login
- Returning users do not see onboarding
- User can access other features (settings, help) during onboarding

### Failure / recovery checks

- If assessment creation fails during onboarding: error message shown, user can retry or skip onboarding
- If help documentation link is broken: fallback to email support link
- If free tier limits configuration is missing: generic message shown (do not crash)

## 15. Open questions

- **Onboarding length**: Should onboarding be 3 steps (quick) or 5 steps (detailed)? Assuming 4-5 steps; keep focus on core value and first action.
- **Assessment template**: Should onboarding offer assessment template or example? Assuming no; user creates from scratch to build familiarity.
- **Video tutorials**: Should onboarding include video tutorials? Assuming no in V1; add if data shows users want video.
- **Restarting onboarding**: Should returning users be able to restart onboarding? Assuming yes, from Help menu.
- **Onboarding for different roles**: Should workspace members (teachers collaborating) see different onboarding? Assuming not in V1; add in workspace phase.
- **Skipping sections**: Should user be able to skip individual steps or only the whole onboarding? Assuming can skip entire onboarding, not individual steps (simpler UX).

## 16. Final implementation brief

**Objective**: Guide new teachers through a brief, encouraging onboarding experience that demonstrates value, explains core features, and prompts first successful marking action.

**Core deliverables**:

1. Onboarding flow (4-5 steps: welcome, tour, first action, free tier, completion)
2. Welcome step (personalised greeting, value proposition)
3. Dashboard tour step (highlights key buttons and features)
4. First action prompt (create assessment or skip)
5. Free tier explanation (limits, upgrade path)
6. Completion step (success message, dismiss to dashboard)
7. Dismissal / skip option (user can exit at any point)
8. Personalisation (reference teaching context if available)
9. Help links (documentation, email support, FAQ)
10. Analytics tracking (completion rate, skipped steps, time spent)
11. Onboarding state management (mark complete, do not re-show)
12. Responsive design (mobile and desktop)

**Success criteria**: New users understand value quickly, reach first successful marking action within minutes, feel confident to explore independently, and onboarding completion rate is high (>70%).

---

**Stage**: Authentication and Workspace Setup (Stage 2)
**Timeline**: Priority for V3 launch readiness
**Dependencies**: Profile setup completion, user data (name, teaching context), dashboard layout, assessment creation flow
**Owned by**: Marking.ai Product team with design and analytics support

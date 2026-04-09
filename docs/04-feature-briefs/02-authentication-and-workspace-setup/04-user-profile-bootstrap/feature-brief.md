# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | User Profile Bootstrap |
| Parent stage | Stage 2: Authentication and Workspace Setup |
| Sub-stage | 04-user-profile-bootstrap |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

Capturing essential teacher information after account creation and email verification. This covers:

- **Profile setup screen** (collect name, school/organisation, teaching context)
- **Lightweight form** (not overwhelming, 3-5 fields maximum)
- **Auto-creation of user record** (beyond Supabase Auth, creates app database profile)
- **Workspace assignment** (user automatically enters personal workspace)
- **Next-step detection** (onboarding if new user, dashboard if returning)
- **Error handling and recovery** (incomplete profile, network errors)

### Why are we building it?

Sign-up creates an authentication account (Supabase Auth), but Marking.ai needs app-specific information:

- **Teacher name** (for greeting, feedback authorship, sharing)
- **School / organisation** (optional, for future workspace grouping, regional insights)
- **Teaching context** (subject, year level, class size) (optional, for UX personalisation)

Without profile setup, new users have anonymous accounts and UX cannot be personalised. Profile setup is the bridge between authentication and product activation.

### Primary user

New teachers (immediately after email verification, before first marking experience).

### Secondary users

- Support (viewing user profiles for debugging)
- Product analytics (understanding teacher cohort, subjects, contexts)

## 3. Problem to solve

### User problem

- New teacher authenticated but needs to set up profile before using product
- Teacher expects to customise greeting, profile picture (future), teaching context
- Teacher is unclear what information is required vs. optional
- Teacher may hesitate if form is too long or asks for unnecessary data
- Teacher wants to skip profile setup and jump into product immediately (minimal friction)

### User outcome

- Teacher can complete profile setup in under 2 minutes
- Profile form is simple, clear about required vs. optional fields
- Teacher name is captured (used for personalization and feedback)
- School/organisation (optional) is captured (used for workspace grouping in Phase 2)
- Teaching context (subject, year level) (optional) is captured (can personalise onboarding)
- Teacher is directed to onboarding after profile setup (not dashboard)
- Teacher can skip optional fields and jump to product immediately if preferred

### Business / product outcome

- User profile is complete enough for personalization and support
- School/organisation data enables future workspace/school features
- Teaching context enables better onboarding and feature recommendations
- User account is now linked to app-specific record (not just auth)
- First-time user journey is smooth and conversion is high

## 4. Product context

### Where this sits in the workflow

Profile setup is the bridge between authentication and onboarding:

```
Sign-up → Email verification → Profile setup → Onboarding → Dashboard
```

After profile setup:

- **Personal workspace is created** (auto-created, user is owner)
- **Onboarding is triggered** (first-time user flag and profile setup determine flow)
- **User is fully activated** (can create assessments, upload submissions)

### Dependencies

- **Email verification**: Profile setup happens after email is verified
- **Workspace creation**: Personal workspace is created during profile setup
- **Onboarding**: Triggered after profile setup completion
- **Database**: User profile stored in app database (beyond Supabase Auth)

### Related product areas

- **Sign-up**: New user creation (authentication only)
- **Sign-in**: Returning users (may have incomplete profile, skip setup)
- **Onboarding**: Guided first experience after profile setup
- **Workspace model**: Personal workspace auto-created here
- **Settings**: User can edit profile later (name, school, etc.)

## 5. Scope

### In scope

- Profile setup form (name, school/organisation, teaching context)
- Form validation (name required; school, subject, year level optional)
- Workspace auto-creation (personal workspace linked to user)
- Database profile record creation (user record in app database)
- Progress indication (step 2 of 3, or "Getting your profile ready")
- Error handling (validation, network errors, database errors)
- Completion confirmation (profile created, ready to onboard)
- Skip option (optional fields can be left blank; skip to onboarding)
- Profile completeness check (on future sign-ins, prompt to complete if missing required fields)
- Update path (user can update profile from settings later)

### Out of scope

- Profile picture upload (can be added later; not in V1 scope)
- Profile picture from social auth (defer to Google OAuth phase)
- Detailed teaching context (defer to Phase 2; too granular for V1)
- Bio or personal statement (out of scope; not necessary for product)
- Teacher certifications or credentials (out of scope; not collected in V1)
- Multiple teaching positions (defer to workspace/school phase)
- Teaching hours or availability (out of scope; not needed for marking product)
- Notification preferences (defer to Phase 2)

### V1 product decisions

- Name is required (minimum 2 characters, maximum 100)
- School/organisation is optional (free text, maximum 100 characters)
- Teaching context is optional (subject dropdown, year level dropdown) (optional even in V1)
- Form has 2-3 visible fields (name required; school optional; subject/year optional)
- Personal workspace is created and user automatically becomes owner
- After profile setup, user is redirected to onboarding (not dashboard)
- Profile is editable from settings (user can change later)
- Profile can be incomplete (required fields only, optional fields can be blank)
- Skip button not visible (discourage skipping, but form is quick enough)

## 6. User stories

- As a new teacher with verified email, I see a profile setup form with name as required field
- As a new teacher, I can enter my name and optional school/organisation in under 1 minute
- As a new teacher, I can select my teaching subject and year level (optional) if I want to personalise experience
- As a new teacher, after completing profile setup, I am redirected to onboarding
- As a new teacher, a personal workspace is created for me and I automatically become the owner
- As a teacher in settings, I can edit my profile (name, school, subject, year level)
- As a returning teacher with incomplete profile, I may be prompted to complete optional fields
- As support, I can view user profile (name, school, teaching context) for debugging
- As product analytics, I can see cohort of teachers by school, subject, year level

## 7. Functional requirements

### Core behaviour

- **Profile setup page display**: After email verification, user is redirected to `/profile-setup`; page shows form with progress indicator ("Step 2 of 3" or similar)
- **Form fields**:
  - Name (required, text input, 2-100 chars, placeholder "e.g., Sarah Johnson")
  - School/Organisation (optional, text input, 0-100 chars, placeholder "e.g., St. Mary's Academy")
  - Subject (optional, dropdown, options: "English", "Mathematics", "Science", "History", "Languages", "Art", "Music", "PE", "Other")
  - Year Level (optional, dropdown, options: "Primary", "Secondary 7-9", "Secondary 10-11", "Post-16", "Other")
- **Form validation**: Name must be 2+ characters; on blur, show error if too short; on submit, block if invalid
- **Form submission**: User clicks "Continue to onboarding" button; form is disabled during submission; loading state shown
- **Success state**: Form submission succeeds; user profile record created in database; personal workspace created; user is redirected to onboarding page
- **Error state**: Network error or database error; show error message with retry button; form data is preserved
- **Workspace creation**: During profile setup submission, a personal workspace is auto-created with:
  - workspace_name = "{user_name}'s Workspace" (e.g., "Sarah Johnson's Workspace")
  - workspace_type = "PERSONAL"
  - owner_id = current user
  - created_at = now
- **Profile record creation**: User record in app database is created with:
  - user_id (from Supabase Auth)
  - full_name (required)
  - school_organisation (optional)
  - subject (optional)
  - year_level (optional)
  - created_at = now
  - onboarding_state = "PROFILE_SETUP_COMPLETE" (next step: onboarding)
- **Redirect after success**: User is redirected to `/onboarding` with first_time_user flag set

### Rules and constraints

- Name is required (minimum 2 characters)
- Name validated for reasonable characters (no URLs, phone numbers, excessive special chars)
- School/organisation is optional but if provided must be 2+ characters
- Subject and year level are optional (both can be left blank)
- If subject or year level is provided, other user context can be inferred (used in onboarding)
- Personal workspace is created even if optional fields are blank
- User can only have one personal workspace (enforced at database level)
- Profile setup can be skipped if user was already partially set up (returning user without complete profile)
- Form is responsive on mobile and desktop

### Status / lifecycle behaviour

- **Profile setup form**:
  - FORM_ENTRY (user entering data) → SUBMITTING (form disabled, data being sent) → SUCCESS (profile created, redirected to onboarding) or ERROR (validation or network error, form re-enabled for retry)
- **User profile state**:
  - PROFILE_SETUP_PENDING (authenticated, not yet set up) → PROFILE_SETUP_COMPLETE (profile and workspace created, ready for onboarding) → ONBOARDING_IN_PROGRESS (user in onboarding) → ONBOARDING_COMPLETE (activated)

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `users` (app database) | user_id, full_name, school_organisation, subject, year_level, profile_completed_at |
| `workspaces` | workspace_id, workspace_name, workspace_type (PERSONAL), owner_id, created_at |
| `workspace_members` | user_id, workspace_id, role (OWNER), joined_at |
| `users_auth` (Supabase Auth) | Email, auth tokens, email_verified (must be true before profile setup) |

### Data inputs

- Full name (user-provided, required)
- School/organisation (user-provided, optional)
- Subject (user-selected from dropdown, optional)
- Year level (user-selected from dropdown, optional)

### Data outputs

- User profile record created in app database
- Personal workspace created
- Workspace membership record created (user as OWNER)
- Updated user state (onboarding_state = PROFILE_SETUP_COMPLETE)
- Redirect to onboarding page

### Schema / backend implications

- `users` table: user_id (UUID, matches Supabase Auth uid), full_name (varchar 100, not null), school_organisation (varchar 100, nullable), subject (enum, nullable), year_level (enum, nullable), profile_completed_at (timestamp), updated_at
- `workspaces` table: workspace_id (UUID, primary key), workspace_name (varchar 200, not null), workspace_type (enum: PERSONAL, SHARED), owner_id (UUID, foreign key to users), created_at, updated_at
- `workspace_members` table: user_id (UUID, foreign key), workspace_id (UUID, foreign key), role (enum: OWNER, MEMBER, VIEWER), joined_at
- Indexes on: user_id (unique in users), workspace_type + owner_id (find personal workspace quickly)
- RLS: Users can only see own profile and workspace

### Permissions / access rules

- **New user (verified email)**: Can access profile setup and submit form
- **Authenticated user (profile incomplete)**: Can update profile from settings
- **Authenticated user**: Can see own profile
- **Admin**: Can view all user profiles (for support)

### Privacy / security considerations

- Name and school are visible to support (for debugging)
- Subject/year level are visible to product analytics (for cohort analysis)
- Profile data is not shared with students (only name appears in feedback)
- Personal workspace is private by default (user controls sharing later)
- School/organisation name is collected but not used for authentication (only for workspace grouping in future)

## 9. Edge cases and failure modes

- **User skips profile setup** (refresh page): User remains on profile setup, must complete to proceed
- **User returns to profile setup (via browser back button)**: Show message "Your profile is already set up" and redirect to dashboard
- **Network error during submission**: Show error message with retry button; form data preserved
- **Database offline**: Show error message; can retry when online
- **Workspace creation fails (but profile succeeds)**: Handle gracefully; user is still directed to onboarding; support tool to manually create workspace
- **User provides very long name** (>100 chars): Form rejects with error message
- **User enters only spaces in name field**: Validation rejects as invalid
- **User has special characters in name** (e.g., "O'Brien"): Accept (common in names)
- **School name is very long** (organization with long official name): Accept up to 100 chars; truncate in display if needed
- **User returns to sign-in after starting profile setup**: On sign-in, check if profile is complete; if not, redirect to profile setup instead of dashboard

## 10. Screen impact

### New screens required

- **Profile setup screen** (`/profile-setup`): Form with name (required), school/organisation (optional), subject/year level (optional), "Continue" button, progress indicator
- **Profile setup success confirmation** (brief): Message confirming profile created, brief loading indicator before redirect to onboarding

### Existing screens impacted

- **Settings page**: Add "Edit profile" section with form to update name, school, subject, year level
- **Onboarding flow**: May reference user's name and teaching context to personalise guidance

### New UI states introduced

- Profile form validation states (name valid/invalid)
- Form submission loading state
- Success state (profile created, preparing onboarding)
- Error states (network, validation, database)

### Screen briefs to create or update

- Screen brief: `03-onboarding-and-workspace-setup-screens/01-profile-setup.md`
- Screen brief: `03-onboarding-and-workspace-setup-screens/XX-settings-edit-profile.md` (for profile editing)

## 11. Component implementation notes

Profile setup bridges authentication and product activation. Form is simple, but workflow integration is important.

### Components

- `ProfileSetupForm`: Name (required), school/organisation (optional), subject/year level (optional), submit handler
- `ProfileFormField`: Reusable text/select field with validation
- `WorkspaceCreationLoader`: Show loading while workspace is being created
- `ProfileSetupSuccess`: Confirmation message before redirect to onboarding

### Utilities

- `lib/profile/create-profile.ts`: Create user profile record in app database
- `lib/profile/validate-profile.ts`: Validate form data (name required, length limits)
- `lib/workspace/create-personal-workspace.ts`: Create personal workspace, add user as owner
- `lib/onboarding/determine-onboarding-path.ts`: Based on profile data, determine onboarding flow

### Hooks

- `useProfileSetup`: Manage profile form state, submission, errors
- `useProfileValidation`: Real-time form validation
- `useWorkspaceCreation`: Handle workspace creation and workspace membership
- `useTeachingContext`: Extract teaching context from profile (subject, year level) for onboarding

### Likely reusable patterns

- **Form field component**: Used for profile setup and settings edit
- **Form validation logic**: Reuse across profiles, assessments, etc.
- **Workspace creation logic**: Called here and later in workspace management
- **Success confirmation pattern**: Used after profile setup, assessment creation, etc.

## 12. Observability and supportability

### Logging / monitoring needs

- Profile setup page loaded (funnel tracking)
- Profile form submitted (funnel tracking)
- Profile creation success (user ID, school, subject, year level for cohort analysis)
- Profile creation failure (reason: validation, network, database)
- Workspace auto-creation success/failure
- Form abandonment (user navigates away before completing)
- Time taken to complete profile setup

### Support / admin considerations

- Admin dashboard shows user profiles (name, school, subject, year level)
- Support can view user profile for debugging
- Support can manually complete profile for user if form fails
- Support can see profile creation timestamp and success/failure
- Alert if profile creation is failing (indicates system issue)

### Audit trail requirements

- Profile creation logged (user ID, timestamp, IP, data submitted)
- Profile updates logged (user ID, field changed, old value, new value, timestamp)
- Workspace auto-creation logged (workspace ID, owner, timestamp)

## 13. Acceptance criteria

1. New user with verified email is redirected to profile setup page and sees form with name (required), school (optional), subject/year level (optional).

2. Form validates name in real-time (minimum 2 characters); shows error if too short; prevents submission if invalid.

3. User can complete profile setup in under 2 minutes with required fields only; optional fields can be left blank.

4. After successful submission, personal workspace is auto-created with user as owner; workspace name is "{user_name}'s Workspace".

5. User is redirected to onboarding page (not dashboard) after profile setup completion.

6. Authenticated user can edit profile from settings page (name, school, subject, year level); changes are saved and reflected immediately.

7. If profile setup fails (network error), error message is shown and user can retry with form data preserved.

8. User ID in app database is linked to Supabase Auth UID; authentication and app data are consistent.

9. First-time user flag is cleared or state is updated to PROFILE_SETUP_COMPLETE after successful profile creation.

10. Support and analytics can view user profile data (name, school, subject, year level) in admin dashboard.

## 14. QA scenarios

### Happy path

- New teacher completes email verification
- Redirected to `/profile-setup`
- Enters name "Sarah Johnson"
- Leaves school and subject/year level blank
- Clicks "Continue to onboarding"
- Form submits successfully
- Personal workspace "Sarah Johnson's Workspace" is created
- User is redirected to `/onboarding`
- Profile is visible in settings page

### Edge cases

- User leaves name blank: form rejects with error "Name is required"
- User enters "A" (1 char): form rejects with error "Name must be at least 2 characters"
- User enters name with apostrophe "O'Brien": form accepts
- User enters school name only (100+ chars): truncated to 100, warning shown
- User selects subject (English) but not year level: both saved correctly
- Network error during submission: error shown, user can retry
- User navigates away mid-form: returns to form (data lost in simple implementation, or persisted if using localStorage)
- User returns to profile setup after completing it: redirected to dashboard or shown message "Profile already set up"

### Permission / security checks

- Unauthenticated user cannot access profile setup (redirected to sign-in)
- User with unverified email cannot access profile setup (shown message, directed to verify email first)
- User can only see own profile (not other users' profiles)

### Failure / recovery checks

- Workspace creation fails: profile succeeds but no workspace; user is directed to onboarding; support tool to create workspace manually
- Profile creation fails (database error): error shown with retry; workspace creation is not attempted

## 15. Open questions

- **Profile picture**: Should profile setup collect profile picture upload? Assuming not in V1; add if UX research shows value.
- **Teaching context detail**: Should we collect more detailed teaching context (grades, class size, student demographics)? Assuming not in V1; too much friction; add in Phase 2 if needed for personalisation.
- **Email change option**: Should users be able to change email from profile setup? Assuming not here; can change from settings later.
- **Multiple subjects**: Should teachers be able to specify multiple subjects? Assuming single subject in V1; add multi-select in Phase 2 if needed.
- **Workspace name customisation**: Should users be able to name their personal workspace? Assuming auto-generated name in V1; allow customisation in Phase 2.
- **Profile completeness deadline**: Should optional fields be prompted later if not filled? Assuming no hard deadline; gentle reminders in onboarding.

## 16. Final implementation brief

**Objective**: Capture essential teacher information after email verification, creating an app database profile and personal workspace to enable product activation and personalisation.

**Core deliverables**:

1. Profile setup form (name required; school, subject, year level optional)
2. Form validation (name minimum 2 characters)
3. Profile record creation in app database
4. Personal workspace auto-creation (user as owner)
5. Workspace membership record creation
6. Redirect to onboarding after completion
7. Profile editing in settings page
8. Error handling (validation, network, database)
9. Observable metrics (profile completion rate, cohort analysis)
10. Support tools (view user profiles, manual completion if needed)

**Success criteria**: Profile setup is quick and low-friction (< 2 minutes), required information is captured, personal workspace is created, user is directed to onboarding, and conversion to activation is high.

---

**Stage**: Authentication and Workspace Setup (Stage 2)
**Timeline**: Priority for V3 launch readiness
**Dependencies**: Email verification completion, database user and workspace tables, onboarding flow
**Owned by**: Marking.ai Product team with engineering support

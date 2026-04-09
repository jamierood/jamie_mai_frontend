# Feature Brief \- Sign-up (New User Registration)

## 1\. Feature metadata

| Item | Value |
| :---- | :---- |
| Feature name | Sign-up (New User Registration) |
| Parent stage | Stage 2: Authentication and Workspace Setup |
| Sub-stage | 01-sign-up |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2\. Overview

### What is this feature?

The process for new users to create a Marking.ai account. This covers:

- **Sign-up screen** (email/password form, optional social auth entry point)  
- **Email verification** (confirmation link sent to user email)  
- **Account creation** (Supabase Auth and app database)  
- **First-time user state** (onboarding flag, initial workspace creation)  
- **Error handling** (existing account, invalid email, password validation)  
- **Social authentication** (Google sign-up, optional for V1)

### Why are we building it?

Sign-up is the first moment a teacher encounters Marking.ai. It must feel:

- **Fast and low-friction** (not asking for too much upfront)  
- **Clear** (understand what happens next)  
- **Safe** (email verification for account security)  
- **Welcoming** (encourages completion and progression to onboarding)

Without a smooth sign-up, potential users bounce before experiencing value.

### Primary user

New teachers (first-time users, no existing Marking.ai account).

### Secondary users

- Support (assisting with account creation issues)  
- Admin (understanding new user cohorts and sign-up funnel)

## 3\. Problem to solve

### User problem

- Teachers want to quickly create an account and start exploring the product  
- Teachers may be skeptical about providing email; need to understand why  
- Teachers may not remember passwords; social auth (Google) could simplify flow  
- Teachers typing wrong email address could lock them out of their own account

### User outcome

- Teachers can sign up in under 60 seconds  
- Email verification is quick and clear  
- Teachers understand next steps after sign-up (profile setup or onboarding)  
- Teachers can recover if they sign up with wrong email  
- Account creation succeeds consistently (clear errors if something fails)

### Business / product outcome

- Conversion from landing page to active user increases  
- Sign-up funnel is measurable and optimizable  
- Account creation is reliable and auditable  
- User intent is captured (teaching context, subject area) early for better onboarding  
- Email list is verified (reduces support burden from typos)

## 4\. Product context

### Where this sits in the workflow

Sign-up is the entry point to all Marking.ai workflows:

```
Landing page → Sign-up → Email verification → Profile setup → Onboarding → Dashboard
```

Must be seamless for users to progress from awareness (landing page) to activation (first assessment).

### Dependencies

- **Supabase Auth**: Handles email/password creation, email verification, user sessions  
- **App database**: Stores user profile, workspace, onboarding state  
- **Email system**: Sends verification and notification emails  
- **Landing page / marketing site**: Directs users to sign-up flow

### Related product areas

- **Sign-in**: Returning users with existing accounts  
- **Profile bootstrap**: Capture teaching context after sign-up  
- **Onboarding**: Guide users to first success after profile setup  
- **Workspace model**: First-time sign-up creates personal workspace automatically

## 5\. Scope

### In scope

- Email/password sign-up form (validation, submission)  
- Supabase Auth integration (user creation, auth token)  
- Email verification flow (send verification link, handle confirmation)  
- Error messages (existing account, invalid email, password too weak, network errors)  
- Success state (confirmation message, redirect to profile setup)  
- Optional social auth (Google sign-up button, auth flow)  
- Account deduplication (prevent duplicate accounts with same email)  
- First-time user flag (set in database, used by onboarding)  
- Auto-login after email verification (user doesn't sign in again)  
- Response to verify email link (confirm email, auto-login, redirect to profile)

### Out of scope

- Social auth beyond Google (Facebook, GitHub, etc. defer to Phase 2\)  
- SMS verification (email-only in V1)  
- Phone number capture (defer to profile setup or later)  
- CAPTCHA or bot detection (assume not needed initially; add if spam occurs)  
- Account linking (user with Google and email accounts; assume one account per email)  
- Passwordless login via magic links (defer to Phase 2\)  
- Two-factor authentication (defer to Phase 2\)  
- SAML/SSO for schools (defer to workspace phase)

### V1 product decisions

- Email/password is primary sign-up method  
- Google sign-up is optional V1 decision point (can defer if time-constrained)  
- Email verification is required (not optional)  
- Password minimum: 8 characters, at least one letter and number  
- Verification link valid for 24 hours; can request new link  
- After email verification, user is auto-logged in and redirected to profile setup  
- Account created in Supabase Auth (authentication) and app database (user record)  
- New user automatically assigned to personal workspace (created in profile setup step)  
- No email exists check before signup (user provides email, if duplicate Supabase rejects)

## 6\. User stories

- As a new teacher, I can sign up with my email and password in under 60 seconds  
- As a new teacher, I receive a verification email and can confirm my email by clicking a link  
- As a new teacher, after email verification, I am automatically logged in and sent to profile setup  
- As a new teacher, if I enter an email that already has an account, I see a clear error with link to sign in or reset password  
- As a new teacher, if I enter an invalid email, the form tells me before I submit  
- As a new teacher, if I choose a weak password, the form tells me requirements upfront  
- As a new teacher, I can use my Google account to sign up instead of email/password (optional feature)  
- As a new teacher using Google, my email is verified automatically; I proceed directly to profile setup  
- As a new teacher, if I don't verify my email within 24 hours, I can request a new verification link  
- As support, I can see when a user successfully signed up and whether they verified email

## 7\. Functional requirements

### Core behaviour

- **Sign-up form display**: User arrives at sign-up page; form shows email field, password field, sign-up button, and link to sign in (if account exists)  
- **Email validation**: As user types email, form validates format; shows error if invalid  
- **Password validation**: As user types password, form shows requirements (8+ chars, letter \+ number); shows real-time feedback on whether password meets requirements  
- **Form submission**: User clicks sign-up; form is disabled during submission; loading state shown  
- **Email already exists**: Supabase rejects with error; form shows message: "This email already has an account. \[Sign in here\] or \[Reset password here\]"  
- **Account created**: Supabase creates user with email/password; app database creates user record with first\_time\_user \= true, onboarding\_state \= 'PENDING\_EMAIL\_VERIFICATION'  
- **Verification email sent**: System sends email with verification link valid for 24 hours; email includes product name, verification button, and fallback text link  
- **User clicks verification link**: System confirms email; sets email\_verified \= true, onboarding\_state \= 'PROFILE\_SETUP'; auto-logs in user; redirects to /profile-setup  
- **Verification link expired**: User sees message with option to request new link; clicking sends new verification email  
- **Google sign-up** (if implemented): User clicks Google button; OAuth flow opens; user authenticates with Google; Supabase creates account with Google as auth provider; email is pre-verified; user is auto-logged in; redirected to profile setup  
- **Network error**: Form shows error message with retry button

### Rules and constraints

- Email must be unique across all users (Supabase Auth enforces at database level)  
- Email format validated (basic regex: [something@something.something](mailto:something@something.something))  
- Password minimum 8 characters, at least 1 letter and 1 number  
- Verification link includes token valid for 24 hours  
- User can request new verification email (rate-limited to 1 per minute)  
- After successful sign-up, user is not yet member of any workspace (workspace created during profile setup)  
- First-time user flag persists through onboarding (cleared after first assessment or after user closes onboarding)  
- Google OAuth must match email to check if user already exists (prevent duplicate accounts)  
- Sign-up form must work on mobile (responsive design)

### Status / lifecycle behaviour

- **Sign-up form**:  
  - IDLE (form displayed, ready for input) → SUBMITTING (user clicked sign-up, form disabled) → SUCCESS (account created, verification email sent) or ERROR (validation or network error)  
- **Email verification**:  
  - PENDING\_EMAIL\_VERIFICATION (account created, email unverified) → EMAIL\_VERIFIED (link clicked, email confirmed, auto-login) → PROFILE\_SETUP (redirected to next step)  
- **New user flag**:  
  - first\_time\_user \= true (after sign-up) → false (after user completes onboarding or skips)

## 8\. Data and system implications

### Core entities involved

| Entity | Purpose |
| :---- | :---- |
| `users` (Supabase Auth) | Email, hashed password, auth session, email verification status |
| `users` (app database) | user\_id, email, full\_name (optional, filled in profile step), created\_at, first\_time\_user, onboarding\_state |
| `workspaces` | Personal workspace created in profile setup, not sign-up |
| `email_verification_tokens` | Email, token, expires\_at (optional, if custom implementation; Supabase Auth handles by default) |

### Data inputs

- Email address (user-provided)  
- Password (user-provided)  
- Google OAuth code and user info (if Google sign-up)

### Data outputs

- Supabase Auth user record (uid, email, email\_verified)  
- App database user record  
- Verification email sent to user's email address  
- Auth session token (JWT, stored in browser local storage or cookie)

### Schema / backend implications

- `users` table: id (UUID, primary key, matches Supabase Auth uid), email, created\_at, first\_time\_user (boolean, default true), onboarding\_state (enum: PENDING\_EMAIL\_VERIFICATION, PROFILE\_SETUP, ONBOARDING\_IN\_PROGRESS, ONBOARDING\_COMPLETE), auth\_provider (enum: EMAIL, GOOGLE), phone (optional for later)  
- Indexes on: email (unique), created\_at  
- RLS: Users can only see own user record  
- Supabase Auth: Email provider configured, Google OAuth configured (if used), email verification enabled, auto-confirm disabled (require manual verification via link)

### Permissions / access rules

- **Unauthenticated user**: Can access sign-up page and form  
- **New user (unverified email)**: Cannot access app features; redirected to email verification  
- **New user (verified email, no profile)**: Can access profile setup page  
- **Authenticated user**: Full access based on workspace membership

### Privacy / security considerations

- Password never transmitted in plaintext; always over HTTPS  
- Verification email includes token but not password  
- Email verification prevents fake email addresses and typos from locking users out  
- First-time user flag only visible to self (used for onboarding UX)  
- Account creation is logged (timestamp, IP, user agent)  
- Password is hashed by Supabase Auth (bcrypt by default)  
- Verification link is single-use (expires after first use)  
- Rate limiting on sign-up and verification email requests (prevent brute force, email spam)

## 9\. Edge cases and failure modes

- **User provides email with typo**: Account is created and verified email exists; user notices error after profile setup; support can assist with email change or account deletion \+ new sign-up  
- **User forgets password before email verification**: User can use forgot-password link in sign-in page (or support can assist); does not block sign-up flow  
- **User closes browser before clicking verification link**: Email link remains valid for 24 hours; user can click link from email client or request new link  
- **Verification email lands in spam**: User may not see verification email; provide resend option on verification page; suggest checking spam folder  
- **User signs up multiple times with different emails**: Each becomes separate account; support can merge if needed (out of scope for V1)  
- **Google OAuth returns different email than expected**: Log error; show user message to sign in with expected email or contact support  
- **Sign-up page not loading**: Show error page with reload button; log error for debugging  
- **Database offline during sign-up**: Show error to user; Supabase handles; user sees message and can retry  
- **Verification link clicked after 24 hours**: Token expired; show message with option to request new link  
- **User clicks verification link multiple times**: First click succeeds; subsequent clicks show message "Already verified" and redirect to sign-in

## 10\. Screen impact

### New screens required

- **Sign-up screen** (`/sign-up`): Email/password form, optional Google button, link to sign in, sign-up success message  
- **Email verification screen** (`/verify-email`): Message confirming email sent, option to resend link, link to sign in if verified  
- **Verify email confirmation screen** (`/verify-email?token=...`): Confirmation message after link clicked, redirect to profile setup

### Existing screens impacted

- **Landing page**: Sign-up button/link points to `/sign-up`  
- **Sign-in page**: Link to sign-up, link to forgot password

### New UI states introduced

- Form validation states (valid/invalid email, password strength indicator)  
- Form submission loading state  
- Error states (existing email, weak password, network error)  
- Success state (account created, check email message)  
- Email verification pending state  
- Email verified confirmation state

### Screen briefs to create or update

- Screen brief: `02-authentication-screens/01-sign-up-form.md`  
- Screen brief: `02-authentication-screens/02-email-verification.md`  
- Screen brief: `02-authentication-screens/03-email-verified-confirmation.md`

## 11\. Component implementation notes

Sign-up involves authentication (Supabase) and app state coordination. Reuse existing auth patterns.

### Components

- `SignUpForm`: Email/password form with validation, submit handler, error display  
- `GoogleSignUpButton`: Google OAuth button and handler (if implemented)  
- `PasswordStrengthIndicator`: Real-time password requirement feedback  
- `EmailVerificationPage`: Resend link button, confirmation message

### Utilities

- `lib/auth/sign-up.ts`: Call Supabase Auth sign-up, create user record in app database  
- `lib/auth/verify-email.ts`: Confirm email verification token, set email\_verified flag  
- `lib/auth/google-callback.ts`: Handle Google OAuth callback, create user record

### Hooks

- `useSignUp`: Manage sign-up form state, submission, errors  
- `useEmailVerification`: Handle email verification flow and token validation  
- `useGoogleAuth`: Handle Google OAuth flow (if implemented)

### Likely reusable patterns

- **Form validation hook**: Reuse for sign-in, password reset, profile form  
- **Auth error handler**: Consistent error messages for auth failures  
- **Auth redirect helper**: After sign-up completion, redirect to next step (profile setup)  
- **Email submission pattern**: Used for verification email resend, password reset email

## 12\. Observability and supportability

### Logging / monitoring needs

- Sign-up form displayed (funnel tracking)  
- Form submission attempted (with email hash for privacy)  
- Account created successfully  
- Email verification link sent  
- Email verification link clicked (token validation)  
- Email verification confirmed  
- Sign-up errors (validation, network, duplicate account)  
- Google OAuth sign-up success/failure  
- Password strength distribution (to understand UX friction)

### Support / admin considerations

- Admin dashboard shows new user sign-ups over time (funnel)  
- Support can view user account creation timestamp and verification status  
- Support can resend verification email for user if needed  
- Support can manually mark email as verified (for users who can't access email)  
- Support can unlock accounts if user is locked out  
- Support alert if sign-up errors spike (indicates UX or infrastructure issue)

### Audit trail requirements

- `users.created_at` and `users.auth_provider` track when and how account was created  
- Supabase Auth logs all authentication events (sign-up, verification, login)  
- Sign-up errors logged with timestamp, email hash (not full email for privacy), error type

## 13\. Acceptance criteria

1. New user can sign up with email and password in under 60 seconds; form provides real-time validation feedback.  
     
2. Password validation enforces minimum 8 characters with at least one letter and one number; requirements displayed before submission.  
     
3. User receives verification email within 2 seconds of sign-up; email includes clear button and fallback link.  
     
4. User can click verification link in email and be auto-logged in, then redirected to profile setup within 5 seconds.  
     
5. If user attempts to sign up with email already in system, form shows error message with links to sign in or reset password.  
     
6. Verification link is valid for 24 hours; after expiry, user can request new link with one-click resend button.  
     
7. If Google sign-up implemented, user can authenticate via Google, email is pre-verified, and user is redirected to profile setup.  
     
8. All authentication errors show user-friendly messages (not technical errors); network errors show retry option.  
     
9. Sign-up page is fully responsive and works on mobile browsers (iOS Safari, Android Chrome).  
     
10. First-time user flag is set in database and used to trigger onboarding experience after profile setup.

## 14\. QA scenarios

### Happy path

- New teacher lands on sign-up page  
- Enters email (valid format), password (meets requirements)  
- Clicks sign-up button  
- Sees confirmation message "Check your email to verify your account"  
- Opens email client, clicks verification link  
- Automatically logged in, redirected to profile setup  
- Completes profile setup successfully

### Edge cases

- User enters email with typo: signs up, realizes error in profile step, contacts support for email change  
- User enters email already in system: form shows error, user clicks "Sign in instead"  
- User closes browser before email verification: returns to email 24 hours later, clicks link from email history, auto-logs in  
- Verification email lands in spam: user checks spam folder, clicks link, or requests new link  
- User enters weak password (7 characters): form rejects, shows requirements, user adds character and resubmits  
- User clicks verification link twice: first succeeds, second shows "Already verified" and redirects to sign-in

### Permission / security checks

- Unauthenticated user can access sign-up page  
- New user without verified email cannot access app features  
- Verification token is single-use and expires after 24 hours  
- Password is hashed and never exposed in logs or errors  
- Email verification prevents spam accounts with fake emails

### Failure / recovery checks

- Network error during sign-up: user sees retry button, resubmits successfully  
- Database offline: user sees error message, can try again when online  
- Verification email service down: user can request new link when service recovers  
- User loses access to email account: support can manually verify or assist with account recovery

## 15\. Final implementation brief

**Objective**: Create a fast, clear, secure sign-up flow that converts new teachers into verified users and directs them to profile setup.

**Core deliverables**:

1. Sign-up form (email/password) with real-time validation  
2. Supabase Auth integration (user creation, email verification)  
3. Email verification flow (send link, handle confirmation)  
4. Optional Google sign-up (if time permits in V1)  
5. Error handling (duplicate account, validation, network errors)  
6. Auto-login and redirect after email verification  
7. User record creation in app database (first\_time\_user flag, onboarding state)  
8. Responsive design for mobile and desktop  
9. Observability (sign-up funnel, error rates, conversion)  
10. Support tools (resend verification, manual verification)

**Success criteria**: Sign-up feels fast and low-friction, email verification works reliably, first-time users are clearly marked and directed to onboarding, account creation is auditable, and sign-up-to-profile-setup conversion is high (\>80%).

---

**Stage**: Authentication and Workspace Setup (Stage 2\) **Timeline**: Priority for V3 launch readiness **Dependencies**: Supabase Auth configuration, app database user table, email service **Owned by**: Marking.ai Product team with engineering support  

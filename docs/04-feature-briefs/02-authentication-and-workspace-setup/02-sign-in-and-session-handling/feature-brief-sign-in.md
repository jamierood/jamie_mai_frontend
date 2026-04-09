# Feature Brief

## 1\. Feature metadata

| Item | Value |
| :---- | :---- |
| Feature name | Sign-in and Session Handling |
| Parent stage | Stage 2: Authentication and Workspace Setup |
| Sub-stage | 02-sign-in-and-session-handling |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2\. Overview

### What is this feature?

The process for existing users to sign in to their account and maintain an active session. This covers:

- **Sign-in screen** (email/password form, optional social auth)  
- **Credential validation** (authenticate user via Supabase Auth)  
- **Session creation** (JWT token, refresh token, storage strategy)  
- **Session persistence** (remember logged-in state across browser refresh)  
- **Session expiry and token refresh** (silent refresh before expiry, re-login on expiry)  
- **Redirect logic** (return to intended page after sign-in)  
- **Remember me** (optional: longer session lifetime)  
- **Sign-out** (clear session, destroy token)

### Why are we building it?

Users must be able to return to Marking.ai and continue their work seamlessly. Without robust session handling:

- Users are logged out unexpectedly (breaks workflow, frustrates)  
- Users log in but end up on wrong page (confusing)  
- Sessions leak across browsers (security issue)  
- Tokens expire and require re-login mid-workflow (poor UX)  
- Users cannot stay logged in on shared or mobile devices (limits adoption)

Session handling must be invisible to the user but reliable underneath.

### Primary user

Returning teachers (existing Marking.ai accounts).

### Secondary users

- System (coordinating session state across tabs and requests)  
- Support (debugging login issues)  
- Admin (tracking active users and sessions)

## 3\. Problem to solve

### User problem

- Teachers want to quickly sign in without re-entering details  
- Teachers expect to remain signed in after closing the browser (remember me)  
- Teachers want to continue from where they left off (return to assessment or marking view)  
- Teachers on shared or public computers may not want persistent login  
- Teachers are confused when unexpectedly logged out mid-workflow

### User outcome

- Teachers can sign in with email/password in under 30 seconds  
- Teachers remain signed in after browser refresh or tab close (optional remember me)  
- After sign-in, teacher is directed to their dashboard (or return to previous page if redirected)  
- Tokens refresh silently without interrupting workflow  
- If session expires, user is re-directed to sign-in with clear message  
- On shared device, user can choose shorter session (not remember me)

### Business / product outcome

- User retention improves (smooth login experience reduces friction)  
- Session data helps understand active user patterns and usage  
- Security is maintained (sessions expire, tokens cannot be reused)  
- Support burden is reduced (clear error messages, self-service recovery)  
- Product scales to handle concurrent users without session conflicts

## 4\. Product context

### Where this sits in the workflow

Sign-in is the entry point for returning users:

```
Sign-in page → Session created → Redirected to dashboard or previous page → User continues work
```

Must integrate seamlessly with:

- Protected routes (redirect to sign-in if not authenticated)  
- API requests (include auth token in headers)  
- Workspace selection (user may have access to multiple workspaces in future)

### Dependencies

- **Supabase Auth**: Handles credential validation, session tokens, token refresh  
- **Session storage**: Browser local storage, cookies, or both  
- **Protected routes**: App router must check auth state before rendering pages  
- **API client**: Must include auth token in HTTP requests

### Related product areas

- **Sign-up**: New users are directed to sign-in after email verification  
- **Password reset**: Users who forget password reset and sign in  
- **Workspace selection**: Users may select workspace after sign-in (Phase 2\)  
- **Sign-out**: Users end session explicitly

## 5\. Scope

### In scope

- Email/password sign-in form (validation, submission)  
- Supabase Auth credential validation  
- Session token management (JWT, refresh token)  
- Session storage strategy (local storage, secure cookie, in-memory state)  
- Session persistence (token loading on app init, hydration)  
- Token refresh logic (refresh before expiry, handle expiry gracefully)  
- Redirect to previous page (return to assessment or dashboard after sign-in)  
- Remember me option (optional checkbox, extends session lifetime)  
- Sign-out (clear session, destroy tokens)  
- Protected routes (redirect to sign-in if not authenticated)  
- Social auth sign-in (Google, optional for V1)  
- Account lockout detection (multiple failed attempts)  
- Biometric auth on mobile (optional, defer to Phase 2\)

### Out of scope

- Multi-factor authentication (defer to Phase 2\)  
- Session management UI (view active sessions, sign out other devices) (defer to Phase 2\)  
- Cross-tab communication (logging out in one tab logs out all tabs) (assume same-device sync only)  
- Single sign-on (SSO) or SAML (defer to workspace/school phase)  
- Passwordless login (magic links) (defer to Phase 2\)  
- Biometric auth (defer to Phase 2\)  
- OAuth social providers beyond Google (Facebook, GitHub, etc. defer to Phase 2\)

### V1 product decisions

- Email/password is primary sign-in method  
- Google sign-in is optional V1 decision point  
- Session token stored in secure HTTP-only cookie (for security) \+ in-memory state (for reactivity)  
- Access token lifetime: 15 minutes; refresh token lifetime: 7 days  
- Token refresh happens automatically before expiry (no user action needed)  
- Remember me extends refresh token lifetime to 30 days  
- After sign-in, user redirected to previous page (if available) or dashboard  
- Account locked after 5 failed sign-in attempts in 15 minutes (IP-based, not email-based)  
- Sign-in form remembers email if user provided it (not password)  
- Sign-out clears all tokens and app state immediately

## 6\. User stories

- As a returning teacher, I can sign in with my email and password in under 30 seconds  
- As a returning teacher, if I select "Remember me," I remain logged in when I close and reopen the browser  
- As a returning teacher, if I don't select "Remember me," I am logged out after 7 days of inactivity  
- As a returning teacher, after sign-in, I am returned to the page I was trying to access (or dashboard if none)  
- As a teacher signed in to multiple tabs, my session is shared across tabs (refresh in one tab keeps me logged in elsewhere)  
- As a teacher mid-workflow when session expires, the system silently refreshes my token so I don't notice  
- As a teacher whose token expires and cannot refresh, I see a clear message and must sign in again  
- As a teacher who enters wrong password 5 times in 15 minutes, my sign-in attempts are temporarily locked  
- As a teacher who signs in with Google, my email is pre-filled and email verification is skipped  
- As a teacher who signs out, all tokens are cleared and I'm redirected to sign-in page

## 7\. Functional requirements

### Core behaviour

- **Sign-in form display**: User arrives at sign-in page; form shows email field, password field, remember me checkbox, sign-in button, and link to sign-up  
- **Email field pre-filled**: If user provided email in sign-up but didn't verify, email field shows previous email (optional, improves UX)  
- **Credential submission**: User enters email and password; clicks sign-in; form is disabled, loading state shown  
- **Credential validation**: Supabase Auth validates email/password; if invalid, returns 401 Unauthorized  
- **Sign-in success**: Auth returns JWT (access token) and refresh token; app stores tokens; user is auto-logged in; session state updated; user is redirected to previous page or dashboard  
- **Sign-in failure**: Form shows error message: "Invalid email or password" (generic, for security); user can retry  
- **Account lockout**: After 5 failed attempts in 15 minutes, show message: "Too many sign-in attempts. Try again in 15 minutes." (automatic unlock after 15 minutes)  
- **Session persistence**: On app init, app checks for stored token; if valid, user is automatically logged in without sign-in form  
- **Token refresh**: When token approaches expiry (\< 2 minutes remaining), app automatically calls refresh endpoint; new tokens issued; request continues  
- **Remember me**: If checked, refresh token lifetime is 30 days instead of 7 days  
- **Sign-out**: User clicks sign-out; all tokens cleared; localStorage/cookies deleted; session state cleared; user redirected to sign-in page  
- **Google sign-in**: User clicks Google button; OAuth flow authenticates with Google; Supabase creates session; user is auto-logged in; redirected to dashboard or previous page  
- **Protected route**: If unauthenticated user navigates to protected page (e.g., /assessments), user is redirected to sign-in with return\_to parameter  
- **Session expiry**: If session expires and cannot be refreshed (e.g., user revoked token), user is redirected to sign-in with message "Your session expired. Please sign in again."

### Rules and constraints

- Email format validated (basic regex)  
- Password field is masked (type="password")  
- Remember me checkbox only shown if sign-in is successful (no pre-checking)  
- Session token includes user ID and email (enough to identify user, load profile)  
- Refresh token is never exposed to frontend JavaScript (stored in HTTP-only cookie by Supabase)  
- Access token lifetime 15 minutes (short-lived for security)  
- Refresh token lifetime 7 days (or 30 days if remember me)  
- Sign-in form must work on mobile  
- Multiple sign-in attempts from same IP tracked (account lockout after 5 in 15 minutes)  
- Redirect to previous page only if page is app URL (not external URL, prevents open redirect)

### Status / lifecycle behaviour

- **Sign-in form**:  
  - IDLE (form displayed) → SUBMITTING (credentials being validated) → SUCCESS (tokens received, user logged in) or ERROR (invalid credentials, network error, account locked)  
- **Session lifecycle**:  
  - UNAUTHENTICATED (no token) → AUTHENTICATED (valid token) → TOKEN\_EXPIRING\_SOON (\< 2 min left, auto-refresh) → TOKEN\_REFRESHING (refresh in progress) → AUTHENTICATED (new token) or SESSION\_EXPIRED (cannot refresh, re-login required)  
- **Account lockout**:  
  - UNLOCKED (can attempt sign-in) → LOCKED\_TEMPORARILY (after 5 failed attempts, 15 minutes) → UNLOCKED (automatic after 15 minutes)

## 8\. Data and system implications

### Core entities involved

| Entity | Purpose |
| :---- | :---- |
| `users` (Supabase Auth) | Email, hashed password, auth sessions, token validity |
| Session (in-memory) | Current user info, token expiry, refresh status |
| `sessions` (optional app table) | Audit log of active sessions (if desired; optional) |
| `sign_in_attempts` (optional) | IP \+ email, attempt count, lockout expiry (if custom rate limiting) |

### Data inputs

- Email address (user-provided)  
- Password (user-provided)  
- Remember me checkbox (user-provided)  
- Google OAuth code (if social auth)  
- Current page URL (for return\_to redirect)

### Data outputs

- Supabase Auth session (JWT access token, refresh token)  
- Session state (user ID, email, authenticated flag, token expiry)  
- Redirect to dashboard or previous page  
- Session audit entry (optional)

### Schema / backend implications

- No new tables required if using Supabase Auth for session management  
- Optional: `sign_in_attempts` table (ip\_address, email, attempt\_count, last\_attempt\_at, locked\_until) for rate limiting  
- Optional: `sessions` table (user\_id, created\_at, last\_activity, device\_info) for session audit  
- Indexes on: email (unique in Auth), ip\_address \+ email (for rate limiting)  
- RLS: Users can only see own sessions

### Permissions / access rules

- **Unauthenticated user**: Can access sign-in page  
- **Authenticated user**: Can sign-out (own session only)  
- **Authenticated user**: Can see own session info  
- **Admin**: Can view all active sessions (optional, for support)

### Privacy / security considerations

- Password never transmitted in plaintext; always over HTTPS, Supabase handles encryption  
- Tokens never exposed in URLs (always in headers or secure cookies)  
- Session tokens are JWT (stateless, can be validated without database lookup)  
- Refresh tokens stored in HTTP-only secure cookies (inaccessible to JavaScript, prevents XSS token theft)  
- Access tokens stored in memory (lost on page refresh, reduces exposure)  
- Sign-in attempts logged per IP to detect and block brute force attacks  
- Email address visible in sign-in form (user knows what account they're signing in as)  
- Remember me extends session lifetime; user can opt-out for security on shared devices  
- Failed sign-in attempts do not leak whether email exists (generic error message)  
- Session expiry clears all sensitive data from client

## 9\. Edge cases and failure modes

- **User enters email not in system**: Show generic error "Invalid email or password" (do not reveal if email exists)  
- **User has correct email but wrong password**: Show same generic error; allow retry  
- **User locked out after 5 failed attempts**: Show lockout message with countdown timer (15 minutes)  
- **Network error during sign-in**: Show error message with retry button; form remains fillable  
- **Session expires during long action** (e.g., marking a submission): Token refresh happens silently; action continues (user doesn't notice)  
- **User signs out in one tab, other tabs still have memory of session**: App checks token validity on next API request; if invalid, redirects to sign-in  
- **User has both old and new sessions active** (e.g., desktop and mobile): Both sessions are independent; sign-out in one doesn't affect other (no sync)  
- **User navigates directly to /sign-in while already logged in**: Redirect to dashboard  
- **User has return\_to parameter for external URL**: Ignore it, redirect to dashboard (prevent open redirect vulnerability)  
- **Token refresh fails (network error)**: Continue silently; next request will fail and user is prompted to re-sign-in  
- **Remember me token expires after 30 days**: User is logged out; must sign-in again  
- **Database offline during sign-in**: Supabase handles; show error message to user

## 10\. Screen impact

### New screens required

- **Sign-in screen** (`/sign-in`): Email/password form, remember me checkbox, sign-in button, links to sign-up and forgot password  
- **Account locked screen** (`/sign-in` with locked state): Message showing lockout and countdown timer

### Existing screens impacted

- **Protected routes**: Add auth check, redirect to sign-in if not authenticated  
- **App header**: Add sign-out button visible when user is logged in  
- **Dashboard**: Shown after sign-in (or return to previous page)

### New UI states introduced

- Sign-in form loading state  
- Error states (invalid credentials, account locked, network error, session expired)  
- Success state (redirected)  
- Session expiring soon (optional: show warning before token refresh)

### Screen briefs to create or update

- Screen brief: `02-authentication-screens/04-sign-in-form.md`  
- Screen brief: `02-authentication-screens/05-account-locked.md`

## 11\. Component implementation notes

Sign-in involves authentication (Supabase) and session state management. Reuse patterns from sign-up.

### Components

- `SignInForm`: Email/password form with validation, remember me checkbox, submit handler  
- `GoogleSignInButton`: Google OAuth button and handler (if implemented)  
- `ProtectedRoute`: Wrapper for routes requiring authentication  
- `SessionExpiryWarning`: Optional warning when token is expiring soon (advanced)

### Utilities

- `lib/auth/sign-in.ts`: Call Supabase Auth sign-in, store tokens, set session state  
- `lib/auth/token-refresh.ts`: Refresh expired tokens automatically  
- `lib/auth/session.ts`: Manage session state (user, authenticated, token expiry)  
- `lib/auth/sign-out.ts`: Clear tokens and session state

### Hooks

- `useSignIn`: Manage sign-in form state, submission, errors  
- `useSession`: Get current session, user, authenticated status  
- `useAuthCheck`: Verify auth on page load, redirect if needed  
- `useTokenRefresh`: Automatically refresh token before expiry

### Likely reusable patterns

- **Auth context**: Provide session state to entire app (user, authenticated, loading)  
- **Protected route guard**: Reuse for all protected pages  
- **Token refresh interceptor**: Intercept API requests, auto-refresh token if needed  
- **Error handler**: Consistent handling of 401 Unauthorized responses

## 12\. Observability and supportability

### Logging / monitoring needs

- Sign-in form displayed (funnel tracking)  
- Successful sign-in (user ID, timestamp, IP)  
- Failed sign-in (email hash, reason: invalid credentials, account locked, network error)  
- Account lockout events (IP, email, unlock time)  
- Token refresh (successful, failed, reason)  
- Session expiry and re-login required  
- Sign-out events (user ID, timestamp)  
- Protected route access attempts by unauthenticated users

### Support / admin considerations

- Admin dashboard shows active sessions (count, user, last activity)  
- Admin can view sign-in history for user (for security investigations)  
- Admin can unlock account if user is locked out  
- Admin can manually invalidate sessions (if user reports compromise)  
- Support can assist with forgotten passwords (redirect to password reset)  
- Support alert if sign-in errors spike (indicates outage or attack)

### Audit trail requirements

- Supabase Auth logs all authentication events (sign-in, token refresh, sign-out)  
- Sign-in attempts logged with email hash, IP, success/failure  
- Session creation and destruction logged  
- Token refresh logged (transparent to user)  
- Account lockout events logged with unlock time

## 13\. Acceptance criteria

1. User can sign in with email and password in under 30 seconds; form provides error messages for invalid credentials.  
     
2. After successful sign-in, user is automatically logged in and redirected to previous page (if available) or dashboard.  
     
3. User who selects "Remember me" remains logged in for 30 days; without it, session expires after 7 days of inactivity.  
     
4. Session tokens are stored securely; refresh token is HTTP-only cookie (inaccessible to JavaScript), access token in memory.  
     
5. Token refresh happens automatically before expiry; user experiences no interruption or re-login during normal workflow.  
     
6. If token cannot be refreshed, user is redirected to sign-in with clear message "Your session expired. Please sign in again."  
     
7. After 5 failed sign-in attempts in 15 minutes, sign-in is temporarily locked with message showing countdown timer.  
     
8. Protected routes redirect unauthenticated users to sign-in with return\_to parameter to redirect back after authentication.  
     
9. User can sign-out by clicking sign-out button; all tokens are immediately cleared, user is redirected to sign-in page.  
     
10. If Google sign-in implemented, user can authenticate via Google and is automatically logged in without additional steps.

## 14\. QA scenarios

### Happy path

- Teacher navigates to `/sign-in`  
- Enters email and password (correct)  
- Clicks sign-in button  
- Is redirected to dashboard (or previous page if return\_to available)  
- Is automatically logged in  
- Page shows sign-out button in header  
- Teacher closes browser tab, reopens app  
- Is still logged in (session persisted)

### Edge cases

- Teacher enters email not in system: form shows "Invalid email or password" (generic error)  
- Teacher enters correct email but wrong password: form shows same error, allows retry  
- Teacher enters wrong password 5 times in 15 minutes: sign-in is locked, shows countdown "Try again in 15 minutes"  
- Teacher navigates to protected page while logged out: redirected to `/sign-in?return_to=/assessments`, after sign-in returns to assessments  
- Teacher signs in, closes browser, returns after 8 days without "Remember me": session expired, must sign in again  
- Teacher's token expires mid-workflow: app silently refreshes token, work continues  
- Teacher signs out while signed in elsewhere: other session remains active (no sync)

### Permission / security checks

- Unauthenticated user cannot access protected routes  
- Authenticated user can sign out own session  
- Sign-in attempt from different IP creates new session (no IP locking)  
- Failed sign-in attempts do not leak whether email exists in system  
- Tokens are not exposed in logs or URLs

### Failure / recovery checks

- Network error during sign-in: error message shown, retry button available  
- Database offline: user sees error, can retry when online  
- Token refresh fails: app logs error, on next request user is re-prompted to sign in  
- Session invalidated by admin: on next request, user is logged out and redirected to sign-in

## 15\. Final implementation brief

**Objective**: Implement a secure, seamless sign-in flow and session management system that allows users to access their account quickly and remain logged in across browser sessions.

**Core deliverables**:

1. Sign-in form (email/password) with validation and error handling  
2. Supabase Auth credential validation integration  
3. Session token management (JWT, refresh token)  
4. Secure token storage (HTTP-only cookie for refresh, memory for access)  
5. Automatic token refresh before expiry  
6. Session persistence across browser refresh and tab close (with optional remember me)  
7. Redirect to previous page after sign-in  
8. Protected routes with auth checks  
9. Account lockout detection and temporary lock (5 attempts in 15 minutes)  
10. Optional Google sign-in (if time permits)  
11. Sign-out functionality (clear tokens, redirect)  
12. Observable session metrics (sign-ins, token refreshes, expirations)

**Success criteria**: Sign-in is fast and secure, sessions persist reliably, token refresh is invisible to users, protected routes work correctly, account lockout prevents brute force, and sign-in-to-dashboard conversion is high.

---

**Stage**: Authentication and Workspace Setup (Stage 2\) **Timeline**: Priority for V3 launch readiness **Dependencies**: Supabase Auth configuration, session storage strategy, API auth interceptor **Owned by**: Marking.ai Product team with engineering support  

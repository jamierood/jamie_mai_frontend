# Feature Brief

## 1\. Feature metadata

| Item | Value |
| :---- | :---- |
| Feature name | Password Management (Forgot, Reset, Change) |
| Parent stage | Stage 2: Authentication and Workspace Setup |
| Sub-stage | 03-forgot-reset-change-password |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2\. Overview

### What is this feature?

The system for users to manage their password securely. This covers:

- **Forgot password flow** (email request, reset link, new password entry)  
- **Password reset page** (accessed via email link, new password validation, confirmation)  
- **Change password** (user authenticated, old password verification, new password entry)  
- **Security edge cases** (expired links, already-used links, multiple reset requests)  
- **Account recovery** (assist users who cannot access email or forgot email)

### Why are we building it?

Users forget passwords. Without self-service recovery:

- Users are permanently locked out (cannot access account)  
- Support burden is high (password recovery requests)  
- Users bounce before trying product (friction at entry point)  
- Account security is compromised (users try to guess or use weak passwords)

Password reset must be secure (prevent account takeover) and reliable (help users recover access).

### Primary user

Teachers who forget their password or want to change it for security.

### Secondary users

- Support (assisting with locked accounts, unusual reset requests)  
- Admin (monitoring password reset activity)

## 3\. Problem to solve

### User problem

- Teacher forgets password and cannot sign in  
- Teacher wants to change password for security reasons  
- Teacher is worried about account security after suspicious activity  
- Teacher's reset link expired or doesn't work  
- Teacher needs to reset password on new device or browser

### User outcome

- Teacher can reset password in under 5 minutes via email link  
- Teacher receives secure reset link via email within 2 seconds  
- Teacher can change password from settings page (if logged in)  
- Teacher receives confirmation after password change  
- Password requirements are clear (minimum length, complexity)  
- Edge cases (expired links, already-used links) are handled gracefully  
- Password recovery is auditable (support can see reset history)

### Business / product outcome

- Account lockout support burden is reduced (users self-serve)  
- Account security is maintained (secure password reset, no plaintext email)  
- User trust is high (password recovery process is clear and reliable)  
- Security compliance requirements (password reset auditable, time-limited)  
- Support can focus on complex issues instead of password resets

## 4\. Product context

### Where this sits in the workflow

Password management integrates into three flows:

1. **Forgot password flow** (sign-in page):

```
Sign-in page → Forgot password link → Email request → Check email → Click reset link → New password → Success
```

2. **Change password flow** (authenticated, settings):

```
Settings page → Change password → Old password + new password → Confirmation → Success
```

3. **Account recovery** (support):

```
Support identifies locked user → Trigger reset email → User receives link → User resets password
```

### Dependencies

- **Supabase Auth**: Password reset, email verification, token validation  
- **Email service**: Send reset links quickly and reliably  
- **Sign-in page**: Forgot password link  
- **Settings page**: Change password form (authenticated only)

### Related product areas

- **Sign-in**: Users who forget password access forgot password flow  
- **Sign-up**: Ensure password requirements consistent with sign-up validation  
- **Settings and account management**: Change password available in settings

## 5\. Scope

### In scope

- Forgot password flow (email request, reset link email, token validation)  
- Reset password page (accessed via email link, new password entry, submission)  
- Password change page (authenticated user, old password verification, new password entry)  
- Password validation rules (minimum 8 characters, letter \+ number, shown in real-time)  
- Email verification for forgot password (reset link includes time-limited token)  
- Token expiry handling (link valid for 1 hour, show error and resend option if expired)  
- Rate limiting on reset requests (1 email per minute per email address)  
- Confirmation messages (password reset successfully, password changed successfully)  
- Audit logging (track password reset and change events)  
- Error handling (invalid token, network error, already-used token)

### Out of scope

- Security questions (out of scope; email-based recovery only)  
- SMS-based reset (email-only in V1)  
- Two-factor authentication for sensitive actions (defer to Phase 2\)  
- Password strength requirements beyond basic rules (length, char types)  
- Compromised password detection (e.g., have I been pwned) (defer to Phase 2\)  
- Password expiration policies (defer to Phase 2, workspace admin feature)  
- Forced password change after security incident (defer to Phase 2\)  
- Grace period for password changes (e.g., skip change if just changed) (defer to Phase 2\)

### V1 product decisions

- Email-based password reset only (no security questions, SMS, or other methods)  
- Reset link valid for 1 hour (secure but user-friendly)  
- Password reset can be requested multiple times (but rate-limited to 1 email per minute)  
- After password reset via link, user is not auto-logged in (must sign in with new password)  
- Already-used reset links are invalid (cannot reset twice with same link)  
- Change password requires old password verification (security check)  
- After password change, all other sessions are invalidated (forces re-login)  
- Password requirements: 8+ characters, at least 1 letter and 1 number  
- Reset request does not reveal whether email exists in system (generic message for security)  
- Support can manually trigger password reset email for user (if user lost access)

## 6\. User stories

- As a teacher who forgot my password, I can request a reset link via email  
- As a teacher who forgot my password, I receive a reset link within 2 seconds; I can click it to reset my password  
- As a teacher, when I reset my password via email link, I must create a new password (8+ chars, letter \+ number)  
- As a teacher, after I successfully reset my password, I must sign in again with the new password  
- As a teacher signed in to my account, I can change my password from settings  
- As a teacher changing my password, I must provide my old password (security check)  
- As a teacher changing my password, I receive a confirmation message; I remain signed in  
- As a teacher, if I request a password reset but then sign in with old password, the old password still works (until new password is confirmed)  
- As a teacher, if I request a reset link and don't click it within 1 hour, the link expires; I must request a new one  
- As a teacher, if I click a reset link twice, the second attempt shows an error (link already used)  
- As a teacher, I cannot request more than 1 reset email per minute (prevents email spam)  
- As a teacher who lost access to email account, support can manually trigger reset email or update my email address

## 7\. Functional requirements

### Core behaviour

- **Forgot password link**: On sign-in page, show "Forgot password?" link  
- **Forgot password request**: User clicks link, taken to forgot password page; user enters email; clicks "Send reset link"  
- **Reset email sent**: System sends email with reset link (token in URL) within 2 seconds; shows confirmation message "Check your email for password reset link"  
- **Email does not exist**: Show generic message "If that email exists, you'll receive a reset link" (do not reveal if email exists)  
- **Reset link in email**: Email contains clear button with link to reset page (e.g., `/reset-password?token=...`) and fallback text link  
- **Reset password page**: User clicks link; page loads with password reset form; form shows password requirements (8+ chars, letter \+ number)  
- **Password validation**: As user types new password, form shows real-time feedback on requirements  
- **Password submission**: User enters new password and confirms it; clicks "Reset password"  
- **Reset successful**: Password is updated in Supabase Auth; show success message "Password reset successfully"; user is redirected to sign-in page  
- **Reset link expired**: Token expired (\>1 hour); show message "This reset link has expired" with option to request new link  
- **Reset link already used**: Token was already used; show message "This reset link has already been used" with option to request new link  
- **Invalid reset token**: Token is malformed or invalid; show error message with option to request new link  
- **Change password (authenticated)**: User in settings page, clicks "Change password"; form shows old password field, new password field with requirements  
- **Old password verification**: User enters old password; form sends to API for verification before showing change button  
- **Change password submission**: User confirms new password; clicks "Change password"; API validates old password and updates password  
- **Change successful**: Password updated; show success message "Password changed successfully"; user remains signed in; all other sessions are invalidated (re-login required elsewhere)  
- **Old password incorrect**: Show error "Current password is incorrect"; allow retry  
- **Rate limiting**: If user requests reset link 2nd time within 1 minute, show message "You've already requested a reset link. Check your email or try again in a minute."

### Rules and constraints

- Reset link token is single-use (burned after use or after expiry)  
- Reset link valid for 1 hour (balance security and UX)  
- Reset request rate-limited to 1 email per minute per email address  
- Password must be 8+ characters with at least 1 letter and 1 number (consistent with sign-up)  
- Password reset does not auto-login user (must sign in with new password)  
- Change password requires old password verification (prevent account takeover if device is compromised)  
- After password change, other sessions are invalidated (user must sign in again elsewhere)  
- Reset link works only once; subsequent clicks show error  
- Both email request and reset must work reliably (backup email service, retries)

### Status / lifecycle behaviour

- **Forgot password request**:  
  - EMAIL\_ENTRY (user entering email) → SUBMITTING (email being validated) → EMAIL\_SENT (success) or ERROR (invalid email, rate limit, network error)  
- **Password reset**:  
  - LINK\_VALIDATION (token being verified) → FORM\_ENTRY (password being entered) → SUBMITTING (password being reset) → SUCCESS (redirected to sign-in) or ERROR (expired, already used, invalid token, validation error)  
- **Change password**:  
  - PASSWORD\_ENTRY (new password being entered) → SUBMITTING (old password being verified and new password being set) → SUCCESS (confirmation shown, other sessions invalidated) or ERROR (old password incorrect, new password invalid)

## 8\. Data and system implications

### Core entities involved

| Entity | Purpose |
| :---- | :---- |
| `users` (Supabase Auth) | Hashed password, password\_changed\_at |
| `password_reset_tokens` (optional) | Email, token, created\_at, expires\_at, used\_at (if custom implementation; Supabase Auth handles) |
| `password_change_audit` | User ID, changed\_at, initiated\_by (user or support), IP address |

### Data inputs

- Email address (forgot password request)  
- Reset token (from email link)  
- New password (user-provided)  
- Old password (change password, user-provided)

### Data outputs

- Reset email sent to user  
- Password updated in Supabase Auth  
- Audit entry recorded  
- Confirmation message to user

### Schema / backend implications

- Supabase Auth handles password reset tokens internally (no custom table needed)  
- Optional: `password_change_audit` table (user\_id, changed\_at, initiated\_by, ip\_address) for compliance/debugging  
- Optional: Rate limit table (email, last\_request\_at, request\_count) for tracking requests  
- Indexes on: email (unique), reset\_token (if custom implementation), changed\_at (audit)

### Permissions / access rules

- **Unauthenticated user**: Can request password reset (forgot password flow)  
- **Unauthenticated user with valid reset token**: Can access reset password page and change password  
- **Authenticated user**: Can change password from settings  
- **Admin**: Can manually trigger reset email for user (if user support request)

### Privacy / security considerations

- Reset link never exposed in logs (token is sensitive)  
- Email request does not reveal whether email exists (generic response)  
- Reset token is time-limited (1 hour) and single-use  
- Old password must be verified before change (prevent unauthorized change if device stolen)  
- Password is hashed by Supabase Auth (never stored plaintext)  
- Password reset should be sent over secure HTTPS only  
- After password change, other sessions destroyed (prevent account takeover via stolen device)  
- Password change is audited (timestamp, IP for investigation)

## 9\. Edge cases and failure modes

- **User requests reset but does not have access to email**: Support can manually update email or trigger reset to new email  
- **Reset link expired (\> 1 hour)**: User can request new link (easy retry)  
- **Reset link already used**: Show error; user can request new link  
- **User resets password but forgets new password**: User can request another reset email  
- **User signs in with old password after requesting reset**: Old password still works until reset is confirmed via link  
- **User receives reset email but ignores it**: Link expires in 1 hour; user can request new link  
- **Network error during reset submission**: Show error; user can retry (form data preserved)  
- **User has multiple browsers/devices**: After password change, user is logged out everywhere; must sign in again on each device  
- **User changes password, immediately requests change again**: Rate limiting prevents spam; user must wait (or use second email if malicious)  
- **Support manually triggers reset for user**: Email sent to user's current email; user clicks link to reset password  
- **User account compromised**: User can reset password; all sessions are invalidated; account is secured

## 10\. Screen impact

### New screens required

- **Forgot password request page** (`/forgot-password`): Email entry form, send reset link button, link back to sign-in  
- **Password reset page** (`/reset-password?token=...`): New password form with confirmation, reset button, success message  
- **Change password section** (in `/settings`): Old password field, new password field with requirements, change button, confirmation message

### Existing screens impacted

- **Sign-in page**: Add "Forgot password?" link  
- **Settings page**: Add "Change password" section or link  
- **App header/navigation**: May include link to settings (containing change password)

### New UI states introduced

- Email entry loading state (forgot password)  
- Reset link expired/already used error states  
- Password field with real-time requirement feedback  
- Password change confirmation state  
- Old password verification loading state

### Screen briefs to create or update

- Screen brief: `02-authentication-screens/06-forgot-password-request.md`  
- Screen brief: `02-authentication-screens/07-password-reset.md`  
- Screen brief: `03-onboarding-and-workspace-setup-screens/XX-settings-change-password.md`

## 11\. Component implementation notes

Password management involves email delivery, token validation, and secure password update. Reuse auth patterns.

### Components

- `ForgotPasswordForm`: Email entry, send reset link button  
- `ResetPasswordForm`: New password entry with validation, confirm password field  
- `ChangePasswordForm`: Old password \+ new password entry, real-time requirement feedback  
- `PasswordStrengthIndicator`: Reuse from sign-up (same requirements)  
- `PasswordResetConfirmation`: Success message, redirect to sign-in

### Utilities

- `lib/auth/forgot-password.ts`: Send password reset email, handle rate limiting  
- `lib/auth/reset-password.ts`: Validate reset token, update password  
- `lib/auth/change-password.ts`: Verify old password, update password  
- `lib/auth/password-validation.ts`: Validate password against requirements (8+ chars, letter \+ number)

### Hooks

- `useForgotPassword`: Manage forgot password form state, submission  
- `useResetPassword`: Handle reset password flow, token validation  
- `useChangePassword`: Manage change password form, old password verification  
- `usePasswordStrength`: Real-time password requirement feedback

### Likely reusable patterns

- **Password validation logic**: Reuse across sign-up, reset, change (same requirements)  
- **Password strength indicator**: Reuse from sign-up  
- **Email submission handler**: Similar to sign-up verification email  
- **Auth error handler**: Consistent error messages for auth failures

## 12\. Observability and supportability

### Logging / monitoring needs

- Forgot password request (email hash for privacy, timestamp)  
- Reset email sent (success/failure, email hash)  
- Password reset via link (success/failure, reason: invalid token, expired, already used)  
- Account lockout recovery (if lockout is cleared via password reset)  
- Password change requests (user ID, timestamp)  
- Old password verification (success/failure)  
- Password change success (user ID, timestamp)  
- Rate limiting events (email addresses hitting limit)  
- Token validation failures (expired, invalid, already used)

### Support / admin considerations

- Support dashboard shows recent password resets and changes  
- Support can manually trigger reset email for user  
- Support can view password reset history for user (for security investigation)  
- Support alert if unusual password reset activity (e.g., many resets for same user)  
- Support can unlock account if stuck in failed state  
- Audit log of all password changes (who changed, when, from where)

### Audit trail requirements

- `password_change_audit` table tracks all password resets and changes  
- Email request logged (email hash, timestamp, IP)  
- Token validation logged (success/failure, reason)  
- Password change logged (user ID, timestamp, IP, initiated\_by)  
- Rate limiting logged (email, request times)

## 13\. Acceptance criteria

1. User can request password reset by entering email on forgot password page; receives reset email within 2 seconds with time-limited link.  
     
2. Reset link is valid for 1 hour; if clicked after expiry, user sees error with option to request new link.  
     
3. Password reset form validates new password (8+ chars, letter \+ number) in real-time; provides clear feedback on requirements.  
     
4. User can reset password via email link and must sign in again with new password (not auto-logged in).  
     
5. If reset link is clicked twice, second attempt shows error "This link has already been used" with option to request new link.  
     
6. User cannot request more than 1 reset email per minute per email address (prevents abuse).  
     
7. Forgot password request does not reveal whether email exists in system (same message for existing and non-existing emails).  
     
8. Authenticated user can change password from settings by providing old password for verification.  
     
9. After password change, all other sessions are invalidated and user remains logged in on current device (must re-authenticate elsewhere).  
     
10. Password change is audited with timestamp and IP address; all password reset and change events are logged and accessible to support.

## 14\. QA scenarios

### Happy path

- User navigates to sign-in, clicks "Forgot password?"  
- Enters email address, clicks "Send reset link"  
- Receives email with reset link within 2 seconds  
- Clicks link in email, taken to reset password page  
- Enters new password (8+ chars, letter \+ number)  
- Clicks "Reset password"  
- Sees confirmation "Password reset successfully"  
- Is redirected to sign-in page  
- Signs in with new password successfully

### Edge cases

- User requests reset, second request within 1 minute: shows "Already requested a link" message  
- Reset link clicked after 1 hour: shows "This link has expired" with resend option  
- Reset link clicked twice: first succeeds, second shows "Already used" error  
- User enters weak password (7 chars): form rejects, shows requirements  
- User enters new password without letter: form rejects with feedback  
- User closes browser before reset submission: can retry with link from email  
- User signs in with old password before clicking reset link: sign-in succeeds (link not yet used)

### Permission / security checks

- Unauthenticated user can request password reset  
- User with valid reset token can change password  
- User with invalid/expired token cannot change password  
- Authenticated user can change password only if old password is correct  
- Admin can trigger reset for user but cannot directly set password

### Failure / recovery checks

- Network error during reset email submission: shows error with retry  
- Database offline: error shown, can retry  
- Email service down: error shown to user, alert sent to support  
- Reset submission fails: error message shown, user can retry  
- Old password incorrect: error shown "Current password is incorrect", allow retry

## 15\. Final implementation brief

**Objective**: Provide users with secure, self-service password management (forgot, reset, change) with clear UX, auditable processes, and reliable email delivery.

**Core deliverables**:

1. Forgot password page and email request flow with rate limiting  
2. Password reset page accessed via email link (1-hour token, single-use)  
3. Password validation (8+ chars, letter \+ number) with real-time feedback  
4. Change password page in settings (old password verification)  
5. Session invalidation after password change (forces re-login elsewhere)  
6. Email delivery (password reset link, confirmation messages)  
7. Token validation (expiry, single-use, invalid token handling)  
8. Error handling (expired link, already-used link, weak password, rate limit)  
9. Audit logging (password reset, change, timestamp, IP)  
10. Support tools (manual reset email, password reset history, audit log)

**Success criteria**: Password reset is self-service and fast (\< 5 minutes), security is maintained (time-limited tokens, single-use, audit trail), UX is clear (password requirements, error messages), and support burden is reduced (self-serve recovery).

---

**Stage**: Authentication and Workspace Setup (Stage 2\) **Timeline**: Priority for V3 launch readiness **Dependencies**: Supabase Auth password reset, email service, user table **Owned by**: Marking.ai Product team with engineering support  

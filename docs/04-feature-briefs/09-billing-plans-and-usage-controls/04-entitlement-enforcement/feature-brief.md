# Entitlement Enforcement

## Metadata

| Item | Detail |
|------|--------|
| **Feature** | Plan Limit Enforcement and Feature Gating |
| **Priority** | High |
| **Status** | Baseline |
| **Owner** | Product, Engineering |
| **Affects** | Submission marking, Batch workflows, Sharing, Analytics, All plan-dependent features |
| **Dependencies** | Subscription Model, Usage Metering, Feature flags |
| **Key Components** | Entitlement service/helper, Middleware, Feature gates, Error handlers |

---

## Overview

Entitlement enforcement is the system's way of ensuring that teachers can only use the features and allowances included in their plan. It is a critical trust boundary: teachers must never be charged for features they did not intentionally upgrade to, and the system must gracefully handle limit-reaching scenarios without data loss or confusion.

Enforcement is **not punitive**; it is **fair and transparent**. When a teacher hits a limit, they should understand why, see their options clearly, and never feel tricked or locked out of their own data.

---

## Product Principles

1. **Fair enforcement** — Teachers are blocked only when they exceed a clear, announced limit. No hidden surprises.
2. **Data preservation** — Hitting a limit does not delete work, prevent access to past marks, or corrupt data. A teacher always retains full read/view access to their existing work.
3. **Clear messaging** — When enforcement triggers, the error message explains the limit, the reason, and the solution (upgrade or delete old work).
4. **Graceful degradation** — If a feature is unavailable due to plan tier, it is hidden or disabled, not broken or confusing.
5. **Trust first** — The system benefits from the doubt. A teacher is allowed to upgrade retroactively if they accidentally exceeded a limit.

---

## Entitlement Scope

### Submission Limits

**What is enforced**

- A teacher on the Free plan can mark up to 20 submissions per calendar month.
- A teacher on Starter can mark up to 100 per month.
- A teacher on Professional can mark up to 500 per month.
- A teacher on School can mark unlimited submissions.

**When enforced**

- At the moment a teacher attempts to mark a new submission (after upload but before finalization).
- If the teacher has reached their monthly quota, the marking flow is blocked with an error.

**Recovery**

- Upgrade to a higher plan immediately (pro-rata credit applied).
- Wait for the next calendar month (free tier) or renewal date (paid plans).

### Storage Limits

**What is enforced**

- A teacher on Free: 500 MB.
- Starter: 5 GB.
- Professional: 25 GB.
- School: unlimited.

**When enforced**

- At the moment a teacher attempts to upload a new file.
- If the upload would exceed the storage limit, the upload is rejected.

**Recovery**

- Delete existing files or submissions.
- Upgrade to a higher plan.

### Feature Gating (Plan-Dependent Features)

**What is enforced**

Features available only on certain plans:

| Feature | Free | Starter | Professional | School |
|---------|------|---------|--------------|--------|
| Core marking & feedback | ✓ | ✓ | ✓ | ✓ |
| Batch marking | — | ✓ | ✓ | ✓ |
| Sharing links | — | ✓ | ✓ | ✓ |
| Student feedback reports | — | ✓ | ✓ | ✓ |
| Class analytics & insights | — | — | ✓ | ✓ |
| Team workspaces | — | — | — | ✓ |
| Priority support | — | — | — | ✓ |

**When enforced**

- If a feature is not available in the current plan, the UI hides or disables the feature (e.g., "Batch marking" button is hidden for free-tier teachers).
- If a teacher somehow attempts to access a gated feature directly (via URL or API), they are redirected with a message: "This feature is available on the Starter plan and above. Upgrade to unlock."
- A prompt or modal appears suggesting upgrade options.

**Recovery**

- Upgrade to a plan that includes the feature.

### Subscription Status Enforcement

**Active subscription**

- Teacher can access all features and limits of their current plan.

**Cancelled but still in billing period**

- Teacher retains full access to their plan until the end of the billing period.
- After the period ends, access reverts to the free tier.

**Past due (payment failed)**

- If payment fails and retries are exhausted, the subscription is marked `past_due`.
- The teacher is notified via email.
- The teacher remains on their paid plan (with full access) for a grace period (e.g., 14 days).
- If payment is not recovered within the grace period, the account reverts to the free tier.
- A clear notification is shown: "Your payment failed. Update your payment method to keep your [Plan] access."

**Expired subscription**

- After cancellation or due expiry, the account automatically reverts to the free tier.
- No data is deleted; the teacher can still view and export all past work.
- A message is shown: "Your subscription has ended. You're now on the Free plan (20 submissions/month). Upgrade anytime."

---

## Marking Submission Enforcement

### Scenario: Teacher Reaches Submission Limit

**Setup**

- Teacher is on Free plan (20 submissions/month).
- Teacher has marked 20 submissions this month.
- Teacher uploads a new submission and attempts to mark it.

**Enforcement flow**

1. Teacher uploads a PDF and starts the marking workflow.
2. At the finalization step (before marks are saved), the backend checks:
   ```
   current_usage.submissions_marked >= plan.submissions_per_month
   ```
3. If true, the backend returns a 402 Payment Required (or 403 Forbidden) error.
4. The frontend displays an error modal:
   - **Heading:** "You've reached your monthly submission limit."
   - **Message:** "You can mark 20 submissions per month on the Free plan. You've already marked 20 this month. Upgrade to mark more."
   - **Buttons:**
     - "Upgrade plan" (redirects to checkout).
     - "Discard this submission" (cancels the current marking work).
   - **Additional info:** "Reset date: 1 April" (for free tier) or "Renewal date: 15 April" (for paid).

5. Teacher clicks "Upgrade plan" or "Discard."
   - If upgrade: Redirected to plan selection page.
   - If discard: The draft marks are discarded; the submission is deleted.

**Design notes**

- The error appears at the final step (not earlier), so the teacher can see what they're trying to mark before being blocked.
- The message is sympathetic and clear: no jargon, no blame.
- Upgrade path is prominent; it's the primary action.
- The teacher's draft marks are not saved (no partial state confusion).

### Scenario: Teacher Marks Before Month Ends

**Setup**

- Same as above, but the teacher marks their 21st submission.

**Enforcement flow**

1. At submission finalization, the system re-checks the usage:
   ```
   new_usage = current_usage + 1
   if new_usage > plan.submissions_per_month
     reject with 402 error
   ```
2. The mark is not saved; the error modal appears (as above).

**Atomicity**

- Either the submission is fully marked (usage counter is incremented), or it is not marked at all.
- No partial marks are saved; no usage counter is incremented.

---

## Upload Storage Enforcement

### Scenario: Teacher Runs Out of Storage

**Setup**

- Teacher is on Free plan (500 MB).
- Current storage used: 450 MB.
- Teacher attempts to upload a 100 MB PDF.

**Enforcement flow**

1. Teacher selects file for upload.
2. File size is calculated (100 MB).
3. Backend checks:
   ```
   current_storage_used + file_size > plan.storage_bytes
   ```
4. If true, upload is rejected before the file is sent.
5. An error message appears:
   - **Heading:** "Not enough storage."
   - **Message:** "This file is 100 MB, but you only have 50 MB available on the Free plan. Delete old files or upgrade to continue."
   - **Button:** "Upgrade plan" or "Cancel."

6. Teacher can:
   - Upgrade (goes to checkout).
   - Cancel (returns to dashboard).
   - Separately, delete old submissions to free up space, then try uploading again.

**Design notes**

- The error prevents the upload from starting (saves bandwidth and confusion).
- The message is specific (tells teacher how much space they have and need).
- Upgrade is offered, but so is the alternative (delete old work).

---

## Feature Gating

### Scenario: Free-Tier Teacher Tries to Access Batch Marking

**Setup**

- Teacher is on Free plan.
- Batch marking (marking multiple submissions at once) is a Starter+ feature.

**Enforcement flow (UI)**

1. The batch marking button or menu item is hidden from the dashboard for free-tier teachers.
2. If the teacher navigates directly to a batch marking URL (e.g., `/batch-mark`), they are redirected to the dashboard with a message:
   - "Batch marking is available on the Starter plan and above."
   - A button: "Upgrade to Starter."

3. A sidebar or modal appears showing Starter plan features and pricing.

**Enforcement flow (API)**

1. If a teacher somehow makes an API call to start a batch marking job:
   ```
   POST /api/batch-mark { submissions: [...] }
   ```
   The backend checks the user's plan:
   ```
   if !user.plan.includes_feature('batch_marking')
     return 403 Forbidden { message: 'Feature not available in your plan' }
   ```

2. The request is rejected; no job is created.

**Design notes**

- Features are hidden proactively (UI gating) so teachers don't see unavailable options.
- API-level gating is a safety net to prevent unauthorized feature use.

---

## Subscription Status Enforcement

### Scenario: Payment Fails; Teacher Is in Grace Period

**Setup**

- Teacher is on Professional plan (£24.99/month).
- Payment fails; retry fails after 3 attempts.
- Subscription status changes to `past_due`.
- Grace period: 14 days.

**Enforcement flow**

1. Teacher is notified via email: "Your payment failed. Update your payment method to keep your Professional plan access."
2. Teacher can still access all Professional features (no immediate lockout).
3. A notification banner appears on the dashboard:
   - "Your payment failed. [Update payment method] to continue your Professional plan."
4. If teacher updates payment method within the grace period, subscription becomes `active` again.
5. If grace period expires without payment:
   - Subscription status becomes `cancelled`.
   - Account reverts to free tier on the next day.
   - A final email is sent: "Your subscription has ended. You're now on the Free plan."

**Design notes**

- Grace period exists to prevent accidental service loss (e.g., expired card that was recently renewed).
- Teacher always has time to fix the issue; no surprise lockouts.

### Scenario: Subscription Expires; Teacher Reverts to Free

**Setup**

- Teacher cancels their Starter subscription.
- Cancellation takes effect at the end of the billing period (e.g., 15 April).
- On 16 April, the subscription expires and the account reverts to free tier.

**Enforcement flow**

1. On the first free tier day (16 April), the account's subscription_id is set to the free plan's subscription record.
2. A notification email is sent: "Your subscription ended. You're now on the Free plan."
3. On the dashboard, usage resets:
   - Submission count: 0 of 20 (free tier allowance).
   - Storage: unchanged (existing files are kept; no deletion).
4. The teacher can still access all past marks, feedback, and exports.
5. Paid features (e.g., batch marking, analytics) are now hidden.
6. If the teacher tries to use a paid feature, a modal appears: "This feature is only available on the Starter plan and above. Upgrade now."

---

## Entitlement Service

### Abstraction and Reuse

The entitlement checking logic is centralized in a reusable service or helper:

**Example (TypeScript/Node.js)**

```typescript
// lib/entitlements.ts

type Plan = 'free' | 'starter' | 'professional' | 'school';

interface UserEntitlements {
  plan: Plan;
  subscriptionStatus: 'active' | 'cancelled' | 'past_due' | 'incomplete';
  submissionsLimit: number | null; // null = unlimited
  storageLimit: number | null;     // null = unlimited
  features: Set<string>;           // e.g. { 'batch_marking', 'analytics' }
}

// Fetch entitlements for a user
async function getUserEntitlements(userId: string): Promise<UserEntitlements> {
  const subscription = await getActiveSubscription(userId);
  const plan = getPlan(subscription.plan_id);

  return {
    plan: plan.tier,
    subscriptionStatus: subscription.status,
    submissionsLimit: plan.submissions_per_month,
    storageLimit: plan.storage_bytes,
    features: new Set(plan.features),
  };
}

// Check if a user can mark a submission
async function canMarkSubmission(userId: string): Promise<{ allowed: boolean; reason?: string }> {
  const entitlements = await getUserEntitlements(userId);
  const usage = await getActiveUsage(userId);

  if (usage.submissions_marked >= entitlements.submissionsLimit) {
    return {
      allowed: false,
      reason: `You've reached your monthly submission limit (${entitlements.submissionsLimit}).`,
    };
  }

  return { allowed: true };
}

// Check if a user can upload a file
async function canUploadFile(userId: string, fileSizeBytes: number): Promise<{ allowed: boolean; reason?: string }> {
  const entitlements = await getUserEntitlements(userId);
  const usage = await getActiveUsage(userId);

  const newTotal = usage.storage_used_bytes + fileSizeBytes;
  if (newTotal > entitlements.storageLimit) {
    return {
      allowed: false,
      reason: `Not enough storage. You need ${fileSizeBytes} bytes, but only have ${entitlements.storageLimit - usage.storage_used_bytes} available.`,
    };
  }

  return { allowed: true };
}

// Check if a user has access to a feature
async function hasFeatureAccess(userId: string, feature: string): Promise<boolean> {
  const entitlements = await getUserEntitlements(userId);
  return entitlements.features.has(feature);
}

export { getUserEntitlements, canMarkSubmission, canUploadFile, hasFeatureAccess };
```

### Middleware Integration

Entitlement checks are integrated at multiple layers:

1. **API route handlers** — Before processing a request (e.g., POST /api/mark), check entitlements.
2. **Page loaders** — Before rendering a feature page, check if the user has access.
3. **UI component level** — Conditionally render buttons, links, or entire features based on entitlements.
4. **Real-time checks** — On submission finalization or file upload, re-check entitlements (usage may have changed).

---

## Acceptance Criteria

1. **Submission limit is enforced** — When a teacher reaches their monthly submission limit, they cannot mark new submissions. An error modal appears with a clear message and upgrade path. Draft marks are not saved. After upgrade or month reset, marking resumes without data loss.

2. **Storage limit is enforced** — When a teacher reaches their storage limit, uploads are rejected. The error message specifies how much storage is available and how much is needed. The teacher can upgrade or delete old files to continue. No partial uploads are created.

3. **Features are gated by plan** — Plan-dependent features (e.g., batch marking, analytics) are hidden from teachers on lower plans. If a teacher tries to access a gated feature via URL or API, they are redirected with an upgrade prompt. The feature does not break or behave unexpectedly.

4. **Subscription status is respected** — If a subscription is cancelled, past_due, or expired, the teacher's access is adjusted accordingly. Free tier features remain accessible; paid features are hidden. Data is not deleted.

5. **Grace period prevents accidental lockout** — If a payment fails, the teacher remains on their paid plan for a grace period (e.g., 14 days) while being prompted to update their payment method. If payment is not recovered, the account reverts to free tier gracefully.

6. **Entitlement checks are atomic** — When a teacher marks a submission or uploads a file, entitlements are checked immediately before the action is finalized. Either the action completes fully (and usage is incremented) or it fails cleanly (and no usage is incremented). No partial states or data corruption.

7. **Error messages are clear and actionable** — When enforcement blocks an action, the message explains the limit, the reason, and the solution. No error codes; no jargon. A clear button or link is provided to upgrade or recover.

---

## Non-goals

- Automatic downgrades or feature stripping if a subscription expires (handled via subscription status, not data deletion).
- Punitive messaging or shame-based upgrade language.
- Overage charges or auto-upgrade (fixed tier model; no surprise charges).
- Real-time streaming of entitlement changes (next-page-load refresh is sufficient).

---

## Notes

- Entitlement service is centralized to avoid scattered, duplicate logic across the codebase.
- Entitlements are cached (in memory or Redis) with a short TTL (5–10 minutes) to reduce database queries.
- Usage is checked real-time (not cached) to ensure accuracy at enforcement points.
- A teacher's entitlements can change if they upgrade, downgrade, or if a subscription status changes; the service always reflects the current state.
- For audit and debugging, entitlement enforcement decisions are logged (e.g., "User X rejected for marking: over submission limit").

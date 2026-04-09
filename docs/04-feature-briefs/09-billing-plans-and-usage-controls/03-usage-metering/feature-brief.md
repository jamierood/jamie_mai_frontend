# Usage Metering

## Metadata

| Item | Detail |
|------|--------|
| **Feature** | Real-Time Usage Tracking and Reporting |
| **Priority** | High |
| **Status** | Baseline |
| **Owner** | Product, Engineering |
| **Affects** | Entitlement Enforcement, Dashboard, Billing Settings |
| **Dependencies** | Subscription Model, Usage table (Supabase), Submission processing pipeline |
| **Key Components** | Usage dashboard widget, Usage alerts, Billing Settings usage report |

---

## Overview

Usage metering tracks how many submissions a teacher has marked, how much storage they have used, and what features they have consumed within their current billing cycle. The system must:

- Count submissions accurately in real-time (or near-real-time).
- Display usage clearly and prominently so teachers know their balance.
- Warn teachers when they are approaching their limit.
- Trigger enforcement actions when limits are exceeded.
- Reset usage counts on the correct date (first day of calendar month for free tier, renewal date for paid subscriptions).

Teachers should always know where they stand and when they need to upgrade.

---

## Product Principles

1. **Transparency** — Teachers should see at a glance how many submissions they have left and when their limit resets.
2. **Accuracy** — Usage counts must be correct and updated promptly (within minutes, not hours).
3. **Calm alerts** — Warnings should inform, not alarm. "You have 5 submissions left this month" is better than "WARNING: ALMOST OUT OF SUBMISSIONS."
4. **Fair counting** — Only count actual marked submissions, not drafts or failed uploads.
5. **Reset predictability** — Usage resets on a predictable, announced date so teachers can plan ahead.

---

## What Is Counted

### Submissions

A "submission" is a single piece of student work that has been marked:

- One PDF file, marked (counts as 1 submission).
- One image-based student work, marked (counts as 1 submission).
- One assessment with multiple questions (counts as 1 submission, not per question).
- Bulk or batch-marked submissions each count as 1.

**What does NOT count**

- Uploaded files that are not marked.
- Draft marks that are not finalized.
- Re-marking the same submission multiple times (only the first mark counts).
- Viewing or reviewing a submission without making changes does not count.

### Storage

Storage used is the total size of:

- Uploaded files (PDFs, images, scanned work).
- Saved marking guides.
- Generated exports and reports (optional; can be excluded if wanted).
- Annotations and custom marks (minimal storage impact).

Storage is calculated as the total size of all files belonging to the user, regardless of billing cycle. Storage does not reset monthly; it accumulates until files are deleted.

### Features

Feature consumption is optional in V1 but should be tracked for future analytics:

- Batch import: 1 count per batch.
- Scheduled processing: 1 count per job.
- Advanced exports (future): counted per export type.

---

## Usage Display

### Dashboard Usage Widget

**Location** — Prominent placement on the main dashboard (homepage after login).

**What is shown**

- **For free-tier teachers:**
  - "Submissions this month: 8 of 20"
  - A progress bar showing 8/20 filled.
  - Remaining count in bold: "12 left."
  - Reset date: "Resets 1 April."
  - A button: "Need more? Upgrade now."

- **For paid-tier teachers:**
  - "Submissions this month: 87 of 100 (Starter)"
  - A progress bar showing 87/100 filled.
  - Remaining count in bold: "13 left."
  - Renewal date: "Renews 15 April."
  - An optional button: "Need more? Upgrade plan."

- **Storage (all tiers):**
  - "Storage used: 1.2 GB of 5 GB"
  - A progress bar.
  - Remaining storage: "3.8 GB left."
  - (No reset; storage is per account.)

**Design notes**

- The widget is a card, roughly 300×200px.
- Progress bars use Marking.ai brand colour (green/blue).
- Text is scannable; the key number (remaining submissions or storage) is the largest.
- No jargon; language is clear and teacher-friendly.

### Inline Usage Alerts

**When uploading a submission**

- If the teacher is on the free tier and has 3 or fewer submissions left, a banner appears:
  - "You have 3 submissions left this month. After these, you'll need to upgrade to keep marking."
  - A button: "Upgrade plan."

**When approaching a limit**

- If the teacher is at 90% of their submission limit for the month, a subtle notification appears in the dashboard:
  - "You're using 90% of your submissions this month. Upgrade to avoid interruptions."

### Full Usage Report (in Billing Settings)

**Location** — Billing Settings page, under "Usage & Plan."

**What is shown**

- **Current subscription:**
  - Plan name and tier.
  - Submission limit (or "Unlimited").
  - Storage limit (or "Unlimited").
  - Billing cycle (monthly or annual).
  - Renewal date.

- **Current usage:**
  - Submissions marked this period: X of Y.
  - Progress bar.
  - Storage used: A GB of B GB.
  - Progress bar.
  - Days remaining in billing period.

- **Usage history (optional, V2):**
  - A table or chart showing monthly submission counts over the past 6-12 months.
  - Average submissions per month.
  - Trend (e.g., "Your marking is increasing 5% month-over-month").

**Design notes**

- This is the comprehensive view; the dashboard widget is a quick glance.
- Data is refreshed in near-real-time (within 5 minutes of a submission being marked).

---

## Usage Counting and Reset Logic

### Submission Count

**When a submission is marked**

1. A marking job is completed (all AI processing is done, teacher has finalized marks).
2. The backend increments the `usage.submissions_marked` counter for the current billing period.
3. The counter is visible on the dashboard within 1-2 minutes.

**Idempotency**

- If a teacher marks the same submission twice (e.g., edits and re-saves), only the first mark counts.
- This is tracked by checking whether a submission already has a "marked" status in the database.

### Storage Count

**Real-time calculation**

- Storage is calculated by summing the file sizes of all uploads and generated exports for the user.
- This is calculated on-demand when the usage dashboard or settings page loads (not tracked in a counter).
- Alternatively, storage is recalculated daily via a background job to reduce per-request overhead.

**Reducing storage**

- When a teacher deletes a submission (and its files), the storage used decreases immediately.

### Reset Schedule

**Free tier**

- Submission count resets on the first day of each calendar month (UTC midnight).
- Reset is handled by a scheduled job that runs daily at 00:00 UTC.
- For a teacher in London (GMT/BST), the reset appears to happen at midnight their time.
- Storage does not reset; it accumulates.

**Paid tiers**

- Submission count resets on the subscription renewal date (not the calendar month).
- Example: if a subscription renews on the 15th of each month, usage resets on the 15th at 00:00 UTC.
- Storage does not reset.

**Reset behaviour**

- After reset, the usage counter for the previous period is archived (for reporting and auditing).
- The `usage.submissions_marked` for the new period is set to 0.
- Teachers are optionally notified via email before their usage resets (e.g., "Your Starter plan resets on 15 April").

---

## Usage Data Model

### Usage Table

```sql
CREATE TABLE usage (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),

  -- Billing period (maps to subscription cycle or calendar month)
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,

  -- Submission count (increments as submissions are marked)
  submissions_marked INT DEFAULT 0,

  -- Storage (calculated, not incremented; can be updated per-request)
  storage_used_bytes BIGINT DEFAULT 0,

  -- Feature counts (optional for future use)
  batch_imports INT DEFAULT 0,
  scheduled_jobs INT DEFAULT 0,

  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  -- Ensure only one usage record per user per period
  UNIQUE (user_id, period_start, period_end)
);
```

### Usage Event Log (Optional, for Auditing)

```sql
CREATE TABLE usage_events (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  event_type 'submission_marked' | 'storage_added' | 'storage_deleted' | 'feature_used',

  submission_id UUID,
  bytes_change BIGINT,              -- For storage changes

  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## Real-Time Usage Updates

### Dashboard Refresh

**When the teacher views the dashboard**

1. A query fetches the current usage record for the active period.
2. The widget displays submissions_marked / limit and storage_used / limit.
3. The data is refreshed every time the page loads (no client-side caching).

**Caching consideration**

- To avoid repeated database queries, a small cache (5–10 seconds) can be implemented for the usage widget.
- This means usage displayed on the dashboard is accurate to within 10 seconds of a submission being marked.

### Submission Marking

**When a submission is marked**

1. The marking pipeline completes and saves the final marks to the database.
2. A trigger or application logic increments `usage.submissions_marked` for the active period.
3. The dashboard is refreshed (or will reflect the new count on the next page load).

---

## Usage Alerts and Warnings

### Approaching Limit (80%)

**Trigger** — Submissions marked reach 80% of the monthly allowance.

**Action**

- A subtle notification or banner appears on the dashboard: "You've used 80% of your monthly submissions. You have [X] left."
- No forced action is taken; the teacher can continue marking.

### At Limit (100%)

**Trigger** — Submissions marked reach 100% of the monthly allowance.

**Action**

- The teacher cannot mark new submissions.
- An inline error appears: "You've reached your submission limit for this month. Upgrade your plan to continue marking."
- A link to upgrade is provided.
- Existing marks and work are not affected; the teacher can still view, edit, and export past work.

### Over Limit

**Trigger** — The system detects an attempt to mark a new submission when at limit.

**Action**

- The submission is rejected with a clear error: "You've reached your submission limit. Upgrade your plan to mark more submissions this month."
- A modal or sidebar appears with plan options and an "Upgrade" button.
- No partial work is saved.

### Optional: Email Warning

**Before reaching limit**

- When a teacher reaches 90% of submissions, an optional email can be sent (product decision):
  - "You're almost at your submission limit. Upgrade to keep marking without interruption."
  - Link to upgrade.

---

## Acceptance Criteria

1. **Submission count is accurate** — Every time a submission is marked and finalized, the usage counter increments by 1. If the same submission is edited and re-saved, the counter does not increment again. Count accuracy is verifiable by comparing the Usage table to the Submissions table (marked submissions count).

2. **Usage resets on the correct date** — For free-tier teachers, submission count resets on the first of the month (UTC). For paid-tier teachers, it resets on the subscription renewal date. Reset is automatic; no manual action is required.

3. **Storage is calculated correctly** — Storage used equals the sum of all file sizes for the user (uploads, exports, etc.). Storage does not have a reset date; it accumulates until files are deleted. Storage displayed on the dashboard matches the actual file storage in cloud or database.

4. **Usage is displayed in real-time** — The dashboard widget reflects the current usage within 10 seconds of a submission being marked. Refreshing the page shows the latest usage. No stale data is shown.

5. **Warnings are clear and timely** — When a teacher approaches their limit (80%), a subtle notification appears. When at limit (100%), an error prevents new submissions with a clear explanation and upgrade path. Warnings use plain language and offer actionable next steps.

6. **Storage limit enforcement** — If a teacher reaches their storage limit, uploads are rejected with a clear error: "You've used all your storage. Delete old files or upgrade your plan to continue." The teacher can still access existing marks and data.

7. **Usage data is auditable** — For compliance and debugging, usage events (submission marked, storage change, etc.) are logged with timestamps. A report can be generated showing a user's usage over time.

---

## Non-goals

- Overage charges or auto-upgrade when a limit is exceeded (fixed tier model only).
- Real-time streaming updates to the dashboard (page-level refresh is sufficient).
- Granular per-feature metering in V1 (submission and storage only; feature counting is optional).
- Predictive usage alerts (e.g., "based on your pace, you'll run out on X date"). Save for V2 if useful.

---

## Notes

- Usage counts are immutable once a billing period ends; past usage is archived for reporting.
- A background job runs daily to reset usage counts for users whose billing period has expired.
- Storage is a "soft" limit in some SaaS products (teacher can exceed but is charged overage); Marking.ai treats storage as a hard limit with clear feedback and no overage fees.
- For future multi-workspace support, usage should be aggregated by workspace, not user (i.e., a teacher in two workspaces has separate usage counters per workspace).

# Subscription Model

## Metadata

| Item | Detail |
|------|--------|
| **Feature** | Subscription Model and Plan Structure |
| **Priority** | High |
| **Status** | Baseline |
| **Owner** | Product |
| **Affects** | Billing, Entitlements, Usage Metering, User Onboarding |
| **Dependencies** | Stripe integration, authentication, user accounts |
| **Data Model** | Plans table, Subscriptions table, Entitlements mapping |

---

## Overview

The subscription model defines how teachers access Marking.ai. The system must support:

- A free tier with a capped number of submissions that can be marked
- Multiple paid plans with increasing submission limits, storage, and feature access
- Simple, transparent pricing with no hidden tiers or confusing jargon
- The ability for a teacher to understand what they get at each level before purchasing

The model must feel fair and predictable. Teachers should be able to estimate their needs and know exactly what they are paying for.

---

## Product Principles

1. **Clarity over surprise** — Plan limits, pricing, and renewal dates must be obvious before purchase.
2. **Fair value** — Paid plans must deliver genuine value; free tier must be useful for small-scale marking.
3. **British English** — All pricing, plan names, and copy use British English (honour, colour, organisation, etc.).
4. **Trust-first messaging** — Avoid aggressive upsell language; focus on enabling teachers to work faster.
5. **No dark patterns** — Auto-renewal is explicit; cancellation is straightforward; no nagware.

---

## Free Tier

### Submission Allowance

- Teachers receive **20 free submissions** per calendar month.
- A "submission" is one piece of student work (one PDF, one image set, one handwritten assessment).
- The allowance resets on the first day of each calendar month (UTC).
- Once 20 submissions are marked in a month, the teacher cannot mark new submissions until either:
  - The calendar month resets, OR
  - The teacher upgrades to a paid plan.

### Storage

- 500 MB of storage for uploaded files, saved marking guides, and exports.
- Storage is per-user (not shared with other teachers).

### Feature Access

- Core marking workflows: upload, mark, export.
- Basic feedback generation and mark sheets.
- Single-teacher, single-account use.
- No team workspaces, collaborative marking, or sharing links.
- No batch imports or scheduled processing.

### No Credit Card Required

- Teachers can sign up and use the free tier without entering payment information.
- Credit card is only required to upgrade to a paid plan.

---

## Paid Plans

### Plan Structure

Three paid plan tiers, offered with monthly or annual billing:

#### Starter Plan

| Feature | Value |
|---------|-------|
| **Submissions per month** | 100 |
| **Storage** | 5 GB |
| **Monthly price (GBP)** | £9.99 |
| **Annual price (GBP)** | £99.90 (20% discount) |
| **Billed as** | £9.99 × 12 = £119.88 annual, or £9.99 monthly |

#### Professional Plan

| Feature | Value |
|---------|-------|
| **Submissions per month** | 500 |
| **Storage** | 25 GB |
| **Monthly price (GBP)** | £24.99 |
| **Annual price (GBP)** | £249.90 (20% discount) |
| **Billed as** | £24.99 × 12 = £299.88 annual, or £24.99 monthly |

#### School Plan

| Feature | Value |
|---------|-------|
| **Submissions per month** | Unlimited |
| **Storage** | Unlimited |
| **Monthly price (GBP)** | £99.99 |
| **Annual price (GBP)** | £999.90 (20% discount) |
| **Billed as** | £99.99 × 12 = £1,199.88 annual, or £99.99 monthly |
| **Note** | For headteachers and administrators managing multiple teachers; future team/workspace features. |

### Features by Tier

| Feature | Free | Starter | Professional | School |
|---------|------|---------|--------------|--------|
| Submission limits | 20/month | 100/month | 500/month | Unlimited |
| Storage | 500 MB | 5 GB | 25 GB | Unlimited |
| Core marking & feedback | ✓ | ✓ | ✓ | ✓ |
| Mark sheet export | ✓ | ✓ | ✓ | ✓ |
| PDF/image upload | ✓ | ✓ | ✓ | ✓ |
| Handwriting extraction | ✓ | ✓ | ✓ | ✓ |
| Batch marking workflows | — | ✓ | ✓ | ✓ |
| Sharing links | — | ✓ | ✓ | ✓ |
| Student-facing feedback reports | — | ✓ | ✓ | ✓ |
| Class insights & analytics | — | — | ✓ | ✓ |
| Team workspaces | — | — | — | ✓ (roadmap) |
| Priority support | — | — | — | ✓ |

---

## Billing Rules

### Subscription Lifecycle

1. **Purchase** — Teacher selects a plan and completes checkout via Stripe Checkout.
2. **Active** — Subscription is live; teacher has access to purchased limits and features.
3. **Renewal** — At the end of the billing period (28 days for monthly, 365 days for annual), payment is automatically collected.
4. **Cancellation** — Teacher can cancel at any time. The subscription remains active until the end of the current billing period (no pro-rata refunds).
5. **Expiry** — After cancellation, the account reverts to the free tier on the next billing cycle.

### Upgrade / Downgrade

- **Upgrade** — Teacher can upgrade immediately to a higher plan. The system calculates a pro-rata credit for the unused balance of the current plan and applies it to the new plan.
- **Downgrade** — Teacher can downgrade, but it takes effect at the next renewal date (no immediate changes).
- **Switching billing cycle** — Teacher can switch from monthly to annual (or vice versa) at any time. Pro-rata credits apply.

### Renewal and Payment Failure

- Payment attempts occur automatically on the renewal date.
- If a payment fails:
  - The system retries after 3 and 5 days.
  - If the final retry fails, the account reverts to the free tier.
  - A notification email is sent informing the teacher to update their payment method.

### Refunds

- No refunds are issued for partial months or annual periods (unless payment failure occurs).
- Cancellation takes effect at the end of the billing period.

---

## Data Model

### Plans Table

```sql
CREATE TABLE plans (
  id UUID PRIMARY KEY,
  stripe_product_id VARCHAR(255) UNIQUE,
  name VARCHAR(255) NOT NULL,              -- 'Free', 'Starter', 'Professional', 'School'
  tier INT NOT NULL,                        -- 0=free, 1=starter, 2=prof, 3=school

  -- Limits
  submissions_per_month INT,                -- NULL = unlimited
  storage_bytes BIGINT,                     -- NULL = unlimited

  -- Pricing (GBP pence, so £9.99 = 999)
  monthly_price_pence INT,                  -- NULL if not available
  annual_price_pence INT,                   -- NULL if not available
  stripe_monthly_product_id VARCHAR(255),
  stripe_annual_product_id VARCHAR(255),

  -- Features (JSON or separate table)
  features JSONB DEFAULT '{}',              -- e.g. {batch_marking: true, sharing: true}

  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Subscriptions Table

```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  plan_id UUID NOT NULL REFERENCES plans(id),

  stripe_subscription_id VARCHAR(255) UNIQUE NOT NULL,
  stripe_customer_id VARCHAR(255) NOT NULL,

  -- Billing cycle
  billing_cycle 'monthly' | 'annual' NOT NULL,
  current_period_start DATE NOT NULL,
  current_period_end DATE NOT NULL,

  -- Status
  status 'active' | 'cancelled' | 'past_due' | 'incomplete' NOT NULL,
  cancelled_at TIMESTAMP,

  -- Auto-renewal
  auto_renew BOOLEAN DEFAULT true,

  -- Metadata
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Usage Table (for metering)

```sql
CREATE TABLE usage (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),

  -- Billing period
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,

  -- Counts
  submissions_marked INT DEFAULT 0,
  storage_used_bytes BIGINT DEFAULT 0,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (user_id, period_start, period_end)
);
```

---

## User Journey

### Signing Up (Free Tier)

1. User creates an account with email and password (or OAuth).
2. No payment information is collected.
3. User immediately accesses the free tier (20 submissions/month, 500 MB storage).
4. A subtle prompt appears in the UI when the user is approaching or has exhausted their free allowance.

### Upgrading to Paid

1. User clicks "Upgrade" from the usage dashboard or a plan selection page.
2. User selects a plan (Starter, Professional, or School) and billing cycle (monthly or annual).
3. User is directed to Stripe Checkout.
4. After successful payment, the user's subscription is activated immediately.
5. New limits take effect immediately; usage counters reset (if in a new billing month).

### Renewing a Subscription

1. On the renewal date, Stripe automatically collects payment.
2. Supabase receives a webhook confirming the renewal.
3. The `current_period_end` date is updated.
4. No action is required from the teacher.

### Cancelling a Subscription

1. User navigates to Billing Settings.
2. User clicks "Cancel subscription."
3. A confirmation dialog appears: "Your subscription will be cancelled at the end of [date]. You'll lose access to [features] but can reactivate anytime."
4. User confirms.
5. The subscription status changes to `cancelled`; it remains active until the end of the billing period.
6. On the next day after the billing period ends, the account reverts to the free tier.

---

## Acceptance Criteria

1. **Plan structure is legible** — A teacher can see all four plans (Free, Starter, Professional, School) with clear limits, pricing, and features. Annual pricing shows a 20% discount compared to monthly.

2. **Free tier resets monthly** — A teacher on the free tier receives exactly 20 submissions per calendar month (UTC). On the first day of the next month, the count resets to 0. No carryover; no partial-month adjustments.

3. **Pricing is transparent** — All prices are displayed in GBP (£). Annual prices are shown as the full annual cost and per-month equivalent. No hidden fees or surprise charges. The terms "monthly" and "annual" are clear.

4. **Upgrade / downgrade rules are correct** — Upgrading is immediate and includes pro-rata credit. Downgrading takes effect at the next renewal. Switching billing cycles shows a clear credit/charge summary before confirming.

5. **Subscription state is traceable** — At any moment, the system knows: the current plan, the current billing cycle (monthly or annual), the next renewal date, whether the subscription is active or cancelled, and whether auto-renewal is enabled. This state is stored in the Subscriptions table and can be queried by the billing UI and entitlement engine.

6. **Data model supports future team billing** — The schema includes a placeholder for workspace_id or organization_id (even if NULL for individual users today) so that future team/school workspace billing can be added without a migration. User-to-plan mapping is singular today but can be extended to team-level subscriptions.

7. **No price changes mid-cycle** — If a plan's price changes in the future, existing subscriptions continue at the old price until renewal. New subscriptions use the new price.

---

## Non-goals

- Multiple subscription tiers per single user (one subscription per user at a time).
- Proration refunds (only pro-rata credits toward a new plan).
- Trial periods or promotional codes (V1; can be added later).
- Seat-based or per-teacher pricing (roadmap for team/school plans).
- Dynamic pricing or usage-based overage fees (fixed subscription model only).

---

## Notes

- All prices in GBP pence (so 999 = £9.99) to avoid floating-point rounding errors.
- Annual discount is fixed at 20% (not subject to promotion or change).
- Free tier allowance is per calendar month, not per billing cycle, to keep it simple for teachers.
- "School Plan" is named for future multi-user workspace use; in V1 it is a single-teacher high-volume plan.

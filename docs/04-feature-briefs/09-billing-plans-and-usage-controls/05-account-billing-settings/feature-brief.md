# Account Billing Settings

## Metadata

| Item | Detail |
|------|--------|
| **Feature** | Billing Settings Page and Account Management |
| **Priority** | Medium |
| **Status** | Baseline |
| **Owner** | Product, Engineering |
| **Affects** | Subscription Model, Checkout, User Dashboard |
| **Dependencies** | Subscription Model, Usage Metering, Stripe integration, Webhook handling |
| **Key Components** | Billing Settings page, Plan summary card, Invoice list, Payment method manager |

---

## Overview

The Billing Settings page is a teacher's control centre for their subscription, payment method, and billing history. It should:

- Show the current plan, limits, and usage clearly.
- Display the next renewal date and billing cycle.
- Allow upgrade, downgrade, and cancellation.
- Show billing history (invoices, payments).
- Allow payment method updates.
- Be calm, clear, and never pressure or confuse.

Teachers should never need to contact support to understand or manage their billing.

---

## Product Principles

1. **One-stop shop** — All billing info and actions are in one place, not scattered across emails or pages.
2. **Clarity over control** — A teacher can see what they are paying, when, and why. Future changes are clear.
3. **Easy recovery** — If a payment fails, the path to fix it is obvious.
4. **Audit trail** — Invoice and payment history is always available for records and reimbursement.
5. **No surprises** — Renewal dates, next charges, and cancellation dates are always visible.

---

## Page Structure

### Layout

The Billing Settings page is a dedicated route (e.g., `/settings/billing`). It is part of the Settings navigation and clearly marked.

**Sections** (top to bottom):

1. **Current Plan Summary** — Quick overview of the active subscription.
2. **Usage & Limits** — Real-time usage display (same as dashboard widget).
3. **Billing Cycle & Renewal** — When billing renews and how to change the cycle.
4. **Payment Method** — Current card; option to update.
5. **Billing History** — Table of invoices and payments.
6. **Subscription Actions** — Upgrade, downgrade, cancel buttons.

---

## Section 1: Current Plan Summary

### Card Layout

A prominent card showing:

**Plan tier and limits**

- Plan name: "Professional" (large, bold).
- Submission limit: "500 submissions per month."
- Storage limit: "25 GB."
- Billing cycle: "Monthly" or "Annual."
- Next renewal date: "Your next billing date is 15 April 2026."

**Visual**

- Plan name is colour-coded (e.g., blue for Professional).
- A small icon or badge indicates the tier level.

**CTAs** (buttons below the card)

- "Upgrade to School Plan" (if not on the highest tier).
- "Downgrade" (if on a higher tier and no feature loss concern).
- "Switch to Annual" (if on monthly; shows discount).
- "Switch to Monthly" (if on annual).

**Design notes**

- This card is visually similar to the plan selection card in checkout, so it feels familiar.
- The active plan is always clear; no ambiguity about what the teacher is paying for.

---

## Section 2: Usage & Limits (Current Billing Period)

Same as the usage dashboard widget, but with more detail:

**Submissions**

- Submissions marked: "87 of 100."
- Progress bar.
- Remaining: "13 left in this billing period."
- Days remaining: "13 days until 15 April renewal."

**Storage**

- Storage used: "2.3 GB of 25 GB."
- Progress bar.
- Remaining: "22.7 GB available."
- (Storage does not reset; no "days remaining" line.)

**Design notes**

- This mirrors the dashboard widget, but with a larger, clearer layout.
- If the teacher is at 100% of a limit, a warning is displayed: "You've reached your submission limit. Upgrade to continue marking."

---

## Section 3: Billing Cycle & Renewal

### Summary Card

- Current billing cycle: "Monthly (renews on the 15th of each month)."
- Next renewal date: "15 April 2026."
- Amount to be charged: "£24.99."
- Auto-renewal status: "Auto-renewal is enabled."

**Toggle auto-renewal (optional V1 feature)**

A toggle switch allows the teacher to disable auto-renewal:

- When enabled: Subscription renews automatically on the renewal date.
- When disabled: Subscription expires on the renewal date; no charge is issued; the account reverts to free tier.
- Toggle shows a confirmation: "Are you sure? Your subscription will expire on 15 April. You can reactivate anytime."

### Switch Billing Cycle

A button: "Switch to Annual" (if currently monthly) or "Switch to Monthly" (if currently annual).

**Interaction**

1. Teacher clicks the button.
2. A summary modal appears:
   - Current cycle: "Monthly, £24.99/month."
   - New cycle: "Annual, £249.90/year (save £49.98)."
   - Pro-rata credit: "You have 13 days left this month. We'll credit you £10.83 toward the annual plan."
   - Total charge: "£249.90 − £10.83 = £239.07."
3. Teacher clicks "Switch to Annual" or cancels.
4. If confirmed, the subscription is updated; the billing page refreshes.

---

## Section 4: Payment Method

### Current Payment Method

A card showing:

- Card type: "Visa ending in 4242."
- Expiry: "Expires 12/2027."
- Default payment method: (badge indicating this is the active card).

### Update Payment Method

A button: "Update Payment Method" or "Edit Card."

**Interaction**

1. Teacher clicks the button.
2. A Stripe Payment Element form appears (in a modal or sidebar).
3. Teacher enters card details (card number, expiry, CVC, name, address).
4. Stripe tokenizes the card.
5. A confirmation message appears: "Payment method updated."
6. The page refreshes; the new card is displayed.

**Design notes**

- The form does not include the card details in plain text; Stripe handles tokenization.
- If the update fails (invalid card), Stripe's error is displayed: "This card was declined. Try a different card or contact your bank."

---

## Section 5: Billing History

### Invoice Table

A table (or list, on mobile) showing:

| Date | Description | Amount | Status | Action |
|------|---|---|---|---|
| 15 Mar 2026 | Professional Plan (Monthly) | £24.99 | Paid | Download |
| 15 Feb 2026 | Professional Plan (Monthly) | £24.99 | Paid | Download |
| 15 Jan 2026 | Upgrade credit applied | −£10.83 | Applied | — |
| 15 Jan 2026 | Starter Plan (Monthly) | £9.99 | Paid | Download |

**Columns**

- **Date** — When the charge or credit was issued.
- **Description** — What was charged (plan renewal, upgrade, credit, etc.).
- **Amount** — GBP amount (positive = charge, negative = credit).
- **Status** — "Paid," "Pending," "Failed," "Refunded," etc.
- **Action** — "Download" button to get PDF invoice (if available).

**Sorting**

- Default: newest first.
- Searchable by date range (optional V2 feature).

**Pagination**

- Show 10 most recent invoices; "Load more" button or pagination.

**Design notes**

- Invoices are downloadable as PDFs from Stripe.
- If a payment failed, the status shows "Failed" and a "Retry payment" button is offered.
- VAT (if applicable) is itemized on invoices.

---

## Section 6: Subscription Actions

### Action Buttons

Three primary buttons:

#### 1. Upgrade Plan

**Label** — "Upgrade to [Next Tier]" or "Upgrade Plan."

**Interaction**

1. Teacher clicks the button.
2. The plan selection page opens (same as `/billing/plans`).
3. Higher-tier plans are highlighted or pre-selected.
4. Teacher selects a plan and proceeds to checkout (with pro-rata credit applied).
5. After successful upgrade, the page reloads; the new plan is displayed.

#### 2. Downgrade Plan

**Label** — "Downgrade Plan."

**Visibility** — Only shown if the teacher is on a higher tier (not on Free or School plan).

**Interaction**

1. Teacher clicks the button.
2. A modal appears:
   - Current plan: "Professional (500 submissions/month, 25 GB storage)."
   - Available downgrade: "Starter (100 submissions/month, 5 GB storage)."
   - Warning: "Downgrading reduces your limits. Your existing marks will remain, but you cannot mark new submissions until your usage resets."
   - Options: "Downgrade immediately" or "Downgrade at next renewal."

3. If "Immediately": A pro-rata refund is calculated and applied as account credit. Confirmation is shown.
4. If "At next renewal": A scheduled action is set; the billing page shows "Scheduled to downgrade on 15 April."
5. After confirmation, the page updates.

#### 3. Cancel Subscription

**Label** — "Cancel Subscription."

**Visibility** — Only shown if the teacher is on a paid plan.

**Interaction**

1. Teacher clicks the button.
2. A confirmation modal appears:
   - Heading: "Cancel your [Plan] subscription?"
   - Message: "Your subscription will end on [end date]. You'll revert to the Free plan, but you can reactivate anytime. Your marks will remain."
   - Warning: "You will lose access to [features] after [end date]."
   - Two buttons: "Cancel subscription" (red) and "Keep subscription" (default).

3. Teacher confirms by clicking "Cancel subscription."
4. The subscription status changes to `cancelled`.
5. The page updates; a message appears: "Your subscription will end on [date]. You're cancelling on [today's date]."
6. A confirmation email is sent.

**Prevent accidental cancellation**

- A second confirmation is required: "Are you sure? You have [X] submissions left this month."
- Alternatively, a "Keep my subscription" button is prominently placed to make cancellation not the default action.

### Re-activation

If a subscription is cancelled, a banner appears on the page:

- "Your subscription is scheduled to end on 15 April. [Reactivate now] if you'd like to keep your plan."
- A button: "Reactivate Subscription."

**Interaction**

1. Teacher clicks "Reactivate."
2. The subscription status changes back to `active`.
3. A confirmation email is sent.
4. The banner disappears.

---

## Acceptance Criteria

1. **All billing info is in one place** — A teacher can view their current plan, limits, usage, renewal date, payment method, and billing history without navigating to external pages or emails. The Billing Settings page is the source of truth.

2. **Current plan is always clear** — Plan name, limits, billing cycle, and renewal date are prominently displayed. A teacher never needs to ask, "What plan am I on?"

3. **Upgrade and downgrade are straightforward** — Upgrade is immediate with pro-rata credit calculated and shown. Downgrade is either immediate (with credit) or scheduled at renewal (with clear messaging). No confusion about when changes take effect.

4. **Payment method can be updated without friction** — A single click opens a Stripe Payment Element form. Updating takes under 30 seconds. Success and error states are clear.

5. **Invoice history is complete and downloadable** — All invoices and payment records are listed with dates, amounts, and statuses. Invoices can be downloaded as PDFs for bookkeeping. The list is sortable and searchable.

6. **Cancellation is reversible and clear** — Cancelling a subscription requires confirmation. The teacher knows the exact end date and the plan they'll revert to. After cancellation, reactivation is a single click.

7. **Failed payments surface recovery options** — If a payment fails, the Billing Settings page shows the failure clearly and offers a one-click "Retry payment" option. A link to update the payment method is also visible.

---

## Non-goals

- Real-time billing updates (page refresh is sufficient).
- Detailed usage analytics or trends (V2 feature).
- Peer-to-peer billing or shared accounts (future workspace feature).
- Tax/VAT management UI (delegated to Stripe; display only).
- Multi-currency support in V1 (GBP only).

---

## Notes

- All actions (upgrade, downgrade, cancel, reactivate) are reversible or scheduled in advance so teachers have time to reconsider.
- Pro-rata calculations are always shown so teachers understand what they are being charged.
- Invoice PDFs are provided by Stripe and are aligned with Stripe's official invoicing.
- The page layout is responsive and works on mobile (action buttons stack; tables scroll horizontally).
- Sensitive actions (cancel, update payment) are guarded by confirmation dialogs to prevent accidental clicks.

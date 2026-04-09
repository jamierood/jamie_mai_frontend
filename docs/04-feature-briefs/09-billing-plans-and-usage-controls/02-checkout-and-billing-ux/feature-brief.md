# Checkout and Billing UX

## Metadata

| Item | Detail |
|------|--------|
| **Feature** | Checkout, Payment Processing, and Billing Confirmations |
| **Priority** | High |
| **Status** | Baseline |
| **Owner** | Product, Engineering |
| **Affects** | Subscription Model, User Onboarding, Billing Settings |
| **Dependencies** | Stripe Checkout API, Stripe Webhooks, Supabase user/subscription tables |
| **Key Components** | Plan selection page, Stripe Checkout (hosted), Confirmation page, Receipt emails |

---

## Overview

The checkout and billing UX guides a teacher through plan selection, payment, and confirmation. It must feel:

- **Calm and clear** — No pressure, no jargon, no aggressive CTAs.
- **Fast** — Minimal friction; teachers should complete purchase in under 2 minutes.
- **Secure** — Stripe Checkout handles all payment details; Marking.ai never sees credit card data.
- **Trustworthy** — Clear confirmation, email receipts, and obvious next steps.

All flows (initial purchase, upgrade, downgrade, billing method update) follow the same design principles but may have different outcomes and confirmations.

---

## Product Principles

1. **Teacher confidence** — Every step of checkout should feel safe and reversible.
2. **Transparency** — Total cost, billing date, renewal date, and cancellation policy are obvious before payment.
3. **Speed** — Minimal form fields; pre-fill where possible; leverage Stripe Checkout to reduce friction.
4. **Clear language** — Use British English; avoid "SaaS jargon"; explain in teacher terms.
5. **Graceful error handling** — Payment failures are explained clearly; recovery paths are obvious.

---

## Plan Selection Flow

### Plan Selection Page

**When** — Teacher clicks "Upgrade" from the dashboard or usage alert.

**What is shown**

- All available paid plans (Starter, Professional, School).
- For each plan: name, submission limit, storage, monthly price, annual price, and key features.
- A toggle or two pill buttons to switch between "Monthly billing" and "Annual billing."
- Annual pricing clearly shows the discount (e.g., "Save 20% with annual billing").
- Comparison table (optional but recommended) showing features across plans.
- Free tier is also shown, with a "Stay on Free" option.

**Interactions**

- Teacher selects a plan by clicking a "Choose [Plan]" button.
- Teacher can toggle between monthly and annual pricing; the button label and price update immediately.
- If the teacher is already on a paid plan, the currently active plan is highlighted (e.g., with a badge "Your current plan").

**Design notes**

- Use Untitled UI card components for plan cards.
- Pricing is prominent; feature list is secondary.
- No dark patterns; all options are equally visible.
- Annual pricing shows: "£99.90/year (£8.33/month)" or similar to help teachers understand the effective monthly cost.

### Confirmation Before Checkout

**What happens** — After selecting a plan, the teacher sees a summary screen before entering Stripe Checkout.

**Summary shows**

- Plan name and limits.
- Billing cycle (monthly or annual).
- Total price (e.g., "£9.99/month" or "£99.90/year").
- Renewal date (e.g., "Next billing date: 15 April 2026").
- Cancellation policy: "You can cancel anytime; your subscription remains active until the end of your billing period."
- Payment method (if known): e.g., "Card ending in 4242" (only if existing customer).

**Button** — "Proceed to payment" or "Pay now."

**Design notes**

- This summary is brief; no unnecessary detail.
- Use a clear, calm button label (not "Complete purchase" or "Finalise order").

---

## Stripe Checkout Integration

### Checkout Session Creation

**Backend flow**

1. User selects a plan and clicks "Proceed to payment."
2. The backend creates a Stripe Checkout Session with:
   - The Stripe Price ID for the selected plan and billing cycle.
   - The user's email (pre-filled).
   - Success URL (where to redirect after successful payment).
   - Cancel URL (where to redirect if the user cancels checkout).
   - Metadata: user_id, plan_id, billing_cycle (for idempotency and logging).
3. The session ID is returned to the frontend.

### Checkout Page

- The frontend redirects to Stripe Checkout (via `redirectToCheckout` or Checkout Session link).
- Stripe Checkout is a fully hosted, PCI-compliant payment form.
- Teacher enters or confirms:
  - Email (pre-filled).
  - Card details (new card or saved card, if available).
  - Billing address (optional; Stripe handles this).
- Teacher clicks "Pay" or "Subscribe."

**Design notes**

- Stripe Checkout is a third-party hosted experience; Marking.ai does not style or customize this flow significantly (respects PCI compliance).
- The page feels secure because Stripe's branding and SSL are visible.
- No custom form fields are added; this reduces fraud risk and PCI scope.

### Webhook Handling

**After payment succeeds or fails**

1. Stripe sends a `checkout.session.completed` webhook.
2. The backend verifies the webhook signature (using Stripe's `constructEvent` method).
3. On success:
   - A Subscription record is created in Supabase with status `active`.
   - The `stripe_subscription_id` and `stripe_customer_id` are stored.
   - A `subscription.created` or `customer.subscription.created` webhook is also processed to confirm the recurring subscription is set up.
4. On failure (payment declined):
   - The checkout session remains incomplete; no subscription is created.
   - The user is redirected to the cancel URL.

**Error handling**

- If a webhook fails to process (network error, database error), the webhook is retried by Stripe (exponential backoff).
- Idempotency is ensured by checking whether a subscription already exists for this user before creating a duplicate.

---

## Success Path (After Payment)

### Redirect to Confirmation Page

**After successful payment**

1. Stripe redirects to the success URL (e.g., `/billing/upgrade-success`).
2. The page displays:
   - A clear confirmation message: "Payment successful. Welcome to [Plan]!"
   - The new plan name, limits, and features.
   - Next billing date.
   - A link to Billing Settings to view the subscription, download invoices, or manage payment method.
   - A button to return to the dashboard or start marking.

### Confirmation Email

**Timing** — Sent immediately after successful payment (via Stripe email or a custom Marking.ai email).

**Contents**

- Greeting: "Hi [Teacher name],"
- Plan name and what they get ("You now have 100 submissions per month and 5 GB of storage").
- Subscription start date and next renewal date.
- Invoice/receipt with itemized costs.
- Link to manage subscription or update payment method.
- Support email if issues arise.

**Design notes**

- Email is clear and scannable.
- Includes the Stripe-generated invoice as an attachment or link.
- Branding is calm and professional; no aggressive upsells.

### Receipt and Invoice

- Stripe generates an invoice automatically.
- Teacher can view and download the invoice from:
  - The confirmation email.
  - Billing Settings page (Invoices section).
- Invoice shows:
  - Plan name and price.
  - Subscription start and renewal dates.
  - VAT (if applicable for UK/EU customers).
  - Payment method (last 4 digits of card).

---

## Failure Path (Payment Declined)

### Redirect to Checkout Failure Page

**After payment fails**

1. Stripe redirects to the cancel URL (e.g., `/billing/upgrade-failed`).
2. The page displays:
   - A clear explanation: "Payment could not be processed."
   - Possible reasons (in friendly language): card declined, expired, insufficient funds, etc.
   - A button to "Try again" (re-enters Stripe Checkout).
   - A button to "Try a different card" (clears the saved card, starts fresh).
   - A link to support if the issue persists.

### Retry and Recovery

- Teacher can immediately retry payment with the same card.
- Teacher can use a different card.
- If multiple failures occur (3+ attempts), a support message is shown: "If you continue to experience issues, please contact [support email]."

### Failure Email (Optional)

- If payment fails after a retry or if auto-renewal fails, an email is sent:
  - "Your payment could not be processed."
  - "Update your payment method in Billing Settings to avoid service interruption."
  - Link to billing settings.

---

## Upgrade Path (Existing Paid Subscriber)

### Upgrade to Higher Plan

**When** — Teacher on Starter plan wants to upgrade to Professional.

**Flow**

1. Teacher selects a new plan (Professional).
2. System calculates pro-rata credit:
   - Remaining balance on current plan = (unused days / total days in cycle) × current plan price.
   - Credit is applied to the new plan's price.
   - Example: 10 days remaining on £9.99/month Starter, upgrading to Professional (£24.99/month):
     - Credit: (10/30) × £9.99 = £3.33.
     - New charge: £24.99 − £3.33 = £21.66.
3. Summary page shows:
   - Current plan and remaining days.
   - Pro-rata credit amount.
   - New plan and new price.
   - Total charge (new price minus credit).
   - New renewal date (same as the original cycle; plan change does not shift the billing date).
4. Teacher confirms and is sent to Stripe Checkout (or a simplified payment page if the credit fully covers the new plan).
5. After payment, the subscription plan_id is updated; limits take effect immediately.

**Design notes**

- Pro-rata credit is clearly itemized so the teacher understands what they are paying.
- The new renewal date does NOT change; only the plan and price change.
- If the credit exceeds the new plan cost, the overage may be held as account credit or refunded (product decision).

### Downgrade to Lower Plan

**When** — Teacher on Professional plan wants to downgrade to Starter.

**Flow**

1. Teacher selects a lower plan (Starter).
2. A warning is shown: "Downgrading will reduce your submission limit to 100/month. Unused submissions do not carryover."
3. Teacher is asked: "When would you like to downgrade?"
   - "Immediately" (pro-rata refund issued as account credit or full refund).
   - "At the end of my billing period" (no charge now; downgrade is scheduled).
4. If "Immediately": Refund is calculated and displayed; teacher confirms and payment is processed.
5. If "At the end of billing period": Confirmation is shown; downgrade is scheduled and takes effect automatically on the next renewal date.
6. Confirmation email is sent.

**Design notes**

- Downgrading immediately is not common (most teachers downgrade at renewal), so the "end of period" option is prominent.
- If a teacher is currently over the new plan's submission limit, a warning is shown: "You have marked 450 submissions this month. Your new plan allows 100/month. Your existing marks will remain, but you cannot mark new submissions until next month."

---

## Downgrade / Plan Change at Renewal

### Automatic Renewal

**Before renewal**

- 7 days before renewal, a notification email can be sent (optional): "Your subscription to [Plan] renews on [date]. Click here to manage your subscription."
- Teacher can click a link to Billing Settings to upgrade, downgrade, or cancel before the renewal.

**At renewal**

- Stripe automatically collects payment for the renewal.
- Supabase receives a webhook (`invoice.payment_succeeded`).
- The subscription record is updated with the new `current_period_end` date.
- If the plan changed (downgrade scheduled at renewal), the plan_id is updated in the Subscriptions table.

### Cancellation at Renewal

**When teacher cancels**

- Teacher navigates to Billing Settings and clicks "Cancel subscription."
- A confirmation dialog appears: "Your subscription to [Plan] will be cancelled after [end date]. You'll lose access to [features], but can reactivate anytime."
- Teacher confirms by clicking "Cancel subscription" again.
- The subscription status changes to `cancelled`.
- A cancellation confirmation email is sent.

**After cancellation**

- The subscription remains active and usable until the end of the current billing period.
- On the day after the billing period ends, the account reverts to the free tier.
- A "You're now on the Free plan" email is sent.

---

## Updating Payment Method

### Change Card

**When** — Teacher's card expires or fails; teacher wants to use a different card.

**Flow**

1. Teacher navigates to Billing Settings.
2. Under "Payment method," teacher clicks "Update card" or "Add card."
3. A Stripe Payment Method form appears (via Stripe Elements or a hosted modal).
4. Teacher enters card details.
5. Stripe tokenizes the card.
6. The new payment method is set as the default for future renewals.
7. A confirmation message is shown: "Payment method updated."

**Design notes**

- This is not a full checkout flow; it is a lightweight payment method update.
- Stripe Elements or a Stripe Payment Element modal is used to collect the new card.
- The update is immediate; no confirmation email is needed (but one can be sent for audit purposes).

---

## Acceptance Criteria

1. **Plan selection is clear and frictionless** — A teacher can view all paid plans, select a plan and billing cycle, and proceed to payment without confusion. Annual pricing shows a 20% discount. The currently active plan (if any) is highlighted.

2. **Stripe Checkout is fully integrated** — The backend creates a Stripe Checkout Session with the correct plan details. The frontend redirects to Stripe Checkout. After payment, Stripe webhooks confirm the subscription and Supabase records are created. The system is idempotent: duplicate webhook events do not create duplicate subscriptions.

3. **Success confirmation is clear** — After successful payment, the teacher is redirected to a confirmation page that shows the new plan, limits, next renewal date, and a link to Billing Settings. A confirmation email is sent with the invoice.

4. **Failure handling is graceful** — If payment fails, the teacher is shown a clear explanation and options to retry or use a different card. No confusing error codes are displayed.

5. **Pro-rata credits are calculated and displayed correctly** — When upgrading or downgrading, the pro-rata credit (or refund) is calculated, itemized, and shown to the teacher before confirming payment. The calculation is: (unused days / total days in cycle) × current plan price.

6. **Renewal dates are predictable** — A teacher always knows the next renewal date. Upgrading or downgrading does not change the renewal date; only the plan and price change. Cancellation takes effect at the end of the current billing period, not immediately.

7. **Webhook resilience** — Stripe webhooks are processed idempotently. If a webhook is lost or delayed, it is retried by Stripe. The backend handles duplicate events without creating corrupt subscription records.

---

## Non-goals

- Custom checkout page (use Stripe Checkout to avoid PCI scope and fraud risk).
- Promotional codes or discount codes (V1; can be added later).
- Multiple payment methods per customer (one primary method; can be updated).
- Automated dunning or aggressive retry for failed payments (keep approach calm; focus on recovery email).
- Gift cards or team credits (future feature).

---

## Notes

- All flows use Stripe as the payment processor and source of truth for subscription state.
- Stripe webhooks are the authoritative source for subscription lifecycle events (created, renewed, cancelled, payment failed).
- Supabase Subscriptions table mirrors Stripe's state for query and display purposes.
- Idempotency is achieved by checking for existing subscription records before creating new ones.
- VAT and tax handling are delegated to Stripe Tax (or a simplified configuration if not needed for UK-only products).
- Email templates should be accessible, scannable, and avoid passive voice or jargon.

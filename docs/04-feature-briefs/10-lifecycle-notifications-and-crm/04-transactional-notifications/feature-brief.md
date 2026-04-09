# Feature Brief: Transactional Notifications

| Metadata | Details |
|----------|---------|
| Feature | Transactional Notifications |
| Scope | Email notifications triggered by product events |
| Priority | High |
| Status | Baseline V3 |
| Owned by | Product / Communications |
| Related docs | Event-triggered CRM sync, internal notifications, lifecycle stage framework |

---

## 1. Purpose and motivation

Transactional emails are critical to user trust, security, and product usability. They:

- **Confirm user actions** (email verification, password reset)
- **Reduce friction** (marking complete, export ready)
- **Build confidence** (payment confirmations, upgrade confirmations)
- **Protect accounts** (suspicious activity alerts, subscription expiry warnings)
- **Feel personal and well-timed** (triggered immediately, not batched or delayed)

Unlike marketing emails, transactional emails are exempt from unsubscribe and must be sent reliably, consistently, and with clear, professional design.

---

## 2. In scope

- Transactional email templates for key product events
- Email delivery integration (SendGrid, Postmark, or equivalent)
- Reliable sending with retry logic and failure handling
- Template design, rendering, and personalization
- User preference management (opt-in for transactional, always sent for critical emails)
- Audit log of sent emails
- Basic unsubscribe for non-critical transactional emails (optional)
- Testing harness for email preview and sending

---

## 3. Out of scope

- Marketing email sequences or newsletters (different cadence and intent)
- SMS notifications (email only for V3)
- Push notifications to mobile app
- In-app notification rendering (covered in internal notifications)
- Complex multi-step email automations (simple triggered emails only)
- A/B testing of email variants

---

## 4. Transactional email types

### Critical emails (always sent, no opt-out)

#### 1. Email verification
**Trigger:** User signs up and provides email

**Send immediately:** < 1 minute after signup

**Content:**
- Welcome to Marking.ai
- Link to verify email (token with 24-hour expiry)
- Link to resend if not received
- Support contact

**Design:** Clean, simple, with prominent CTA button

**Fallback:** If user doesn't verify within 24 hours, send reminder (optional)

---

#### 2. Password reset
**Trigger:** User requests password reset

**Send immediately:** < 1 minute

**Content:**
- Password reset link (token with 1-hour expiry)
- User cannot reset password without link (security)
- Instructions to reset password
- "Didn't request this?" link to contact support
- Support contact

**Design:** Simple, clear, with security tone

---

#### 3. Payment receipt
**Trigger:** User completes payment (upgrade to paid plan or renewal)

**Send immediately:** < 5 minutes

**Content:**
- Order confirmation number
- Plan details (tier, renewal date, amount, currency)
- Invoice PDF (optional)
- Billing email
- Next billing date
- How to manage subscription
- Support contact

**Design:** Professional invoice-like tone

---

### High-priority emails (sent by default, opt-out available)

#### 4. Email verification reminder
**Trigger:** User signs up but doesn't verify email within 24 hours

**Send:** 24 hours after signup (if not verified)

**Content:**
- Reminder to verify email
- New verification link
- Help if having trouble
- Support contact

**Design:** Friendly reminder, not demanding

---

#### 5. Subscription expires soon
**Trigger:** User's subscription will expire in 7 days

**Send:** 7 days before expiry

**Content:**
- Subscription expires in 7 days
- Renewal date and amount
- How to renew (link to billing page)
- What happens if not renewed (feature restrictions)
- Support contact

**Design:** Informative, not alarming

---

#### 6. Subscription expired
**Trigger:** User's subscription expires (no auto-renewal)

**Send:** Day of expiry

**Content:**
- Subscription has expired
- What features are now unavailable
- How to renew (link to billing page)
- Offer to help if there was an issue
- Support contact

**Design:** Clear but supportive

---

#### 7. Payment failed
**Trigger:** Subscription renewal payment fails (e.g., card declined)

**Send:** Immediately (within 5 minutes)

**Content:**
- Payment failed
- Reason (if available from payment processor)
- How to update payment method
- Link to billing page to fix
- Support contact
- Auto-retry schedule (e.g., will retry in 3 days)

**Design:** Helpful tone, focused on easy fix

---

### Operational emails (sent by default, opt-out available)

#### 8. Assessment/marking job complete
**Trigger:** AI marking job finishes (submissions have been marked)

**Send:** Within 2-5 minutes of completion

**Content:**
- Job complete notification
- Number of submissions marked
- Link to view marks and feedback
- Summary of any errors or skipped submissions
- Support contact

**Design:** Celebratory (job is done!) but informative

**Context:** Reduces email fatigue by grouping multiple submissions marked in one job into single email (not one email per submission)

---

#### 9. Export ready
**Trigger:** User exports marks, feedback, or summary report

**Send:** Within 1-5 minutes of export completion

**Content:**
- Export ready for download
- File name and format
- Download link (expires in 30 days)
- File size
- What to do if file is corrupted or incomplete
- Support contact

**Design:** Simple, with prominent download link

---

#### 10. Export download reminder
**Trigger:** Export has been ready for 7 days and not downloaded

**Send:** 7 days after export creation

**Content:**
- Reminder: export available for download
- Download link (expires in 30 days)
- Link expires in 23 days
- Support contact

**Design:** Simple reminder

---

#### 11. Account deletion confirmation
**Trigger:** User requests account deletion

**Send:** Immediately after deletion is initiated

**Content:**
- Account deletion requested
- Data will be deleted in 30 days (grace period)
- How to cancel deletion if requested in error
- What data is being deleted
- Support contact

**Design:** Clear, slightly formal tone

---

#### 12. Account suspended or restricted
**Trigger:** Account is suspended due to policy violation or payment issue

**Send:** Immediately

**Content:**
- Account suspension reason (brief)
- What access is restricted
- How to appeal or resolve (if applicable)
- Support contact
- Link to help article

**Design:** Clear but respectful

---

### Optional emails (opt-in)

#### 13. Weekly digest
**Trigger:** Weekly (Sunday at 09:00 user's timezone)

**Send:** If user has opted in

**Content:**
- Summary of marking activity (submissions marked, marks given)
- Number of classes and students marked
- Top classes by submissions
- Tips or feature highlights
- Link to full dashboard

**Design:** Friendly, summarised, not overwhelming

**Note:** Not MVP; defer to V3.1 if time allows

---

#### 14. Feature announcement
**Trigger:** New feature launched

**Send:** To all users (or segmented by feature relevance)

**Content:**
- Feature name and benefit
- How to use it (brief)
- Link to help article or in-app tutorial
- Support contact

**Design:** Conversational, not marketing-heavy

**Note:** Use sparingly; max 1-2 per month

---

## 5. Email template structure

### Standard template layout

All transactional emails should follow this structure:

```
HEADER
- Marking.ai logo
- Friendly greeting

BODY
- Main message (1-3 sentences, clear intent)
- Content section (details, lists, tables as needed)
- Call-to-action button (if applicable)
- Secondary link (if applicable, e.g., "Having trouble?")

FOOTER
- Support email and link
- Unsubscribe link (for non-critical emails)
- Social links (optional)
- Copyright and legal

INLINE STYLING
- Mobile responsive (100% width, tested in major clients)
- Dark mode compatible
- Clear typography (sans-serif, good contrast)
- No heavy images (text-based design preferred)
- Brand colours (primary: teal/blue, secondary: grey)
```

### Personalisation

All emails should include:
- User's first name (greeting and body where relevant)
- School name (where relevant)
- User's timezone (for deadlines and reminders)
- Relevant assessment or submission details (if applicable)

Example:

```
Hi Jane,

Your marking job for Y7 Algebra Diagnostic is complete.
You've marked 23 submissions with AI-generated feedback.

[View results] [Download export]

Best, Marking.ai team
```

---

## 6. Email sending architecture

### Integration provider

Use SendGrid, Postmark, or equivalent for reliability:

- 99.9% uptime SLA
- Automatic bounce and complaint handling
- Detailed delivery logs
- DKIM / SPF signing
- Unsubscribe list management

### Sending flow

1. Product event triggers email send (e.g., mark completed)
2. Email service enqueues email to job queue
3. Worker picks up email from queue
4. Personalization step (populate user data, links)
5. Send to email provider API
6. Log sending status (success, failure, reason)
7. Retry on failure (exponential backoff: 1m, 10m, 1h, 24h)
8. Alert on persistent failure (> 3 retries failed)

### Reliability

- Email sending must not block product operations (async)
- Failure to send email should not prevent user from using product
- All emails logged for audit and support (can resend manually)
- SLA: 99.5% of emails delivered within 1 hour

---

## 7. User preferences and opt-out

### Preference categories

Users can opt out of non-critical transactional emails:

- Email verification (cannot opt out - critical)
- Password reset (cannot opt out - critical)
- Payment receipts (cannot opt out - critical)
- Subscription expires soon (can opt out)
- Marketing emails (can opt out, separate toggle)

### Preference management

- Unsubscribe link in every non-critical email footer
- Preference centre in user account settings
- Honour unsubscribe immediately (must be effective within 5 minutes)
- Preference stored in database and synced to email provider

### Example preference centre UI

```
Communication Preferences
- Subscription reminders (renewal, expiry)  [Toggle: ON]
- Payment updates                          [Toggle: ON]
- Marking job complete                     [Toggle: ON]
- Export ready                             [Toggle: ON]
- Feature announcements                    [Toggle: OFF]
- Weekly digest                            [Toggle: OFF]

[Save preferences]
```

---

## 8. Email content guidelines

### Tone and voice

- Friendly but professional
- Clear and jargon-free
- Action-oriented (tell user what to do)
- Respectful of user's time (concise)
- Helpful if something went wrong

### Formatting

- Short paragraphs (max 3-4 lines)
- Use lists for multiple items
- Bold or highlighted text for important info
- Clear call-to-action buttons (not text links as primary CTA)
- Footer for secondary links

### Legal and compliance

- Include unsubscribe link (except critical emails)
- Include Marking.ai address (or support email)
- Honour GDPR and other privacy regulations
- No hidden content or deceptive subject lines
- Clear "From" address and sender name

### Examples

**Good:**
```
Hi Jane,

Your marking job is complete.

You've marked 23 submissions with AI-generated feedback.
All feedback is ready for review and editing.

[View marks and feedback]

You can also download all results as an Excel file:
[Download export]

Need help? Reply to this email or contact support@marking.ai

Best,
Marking.ai team
```

**Avoid:**
```
Subject: URGENT: Review your marks NOW!!!

Hi user,

Do not ignore this message. Your subscription expires on 2026-04-15.
You must renew immediately or all your data will be deleted.

Act now: [CLICK HERE IMMEDIATELY]

This is an automated message. Do not reply.
```

---

## 9. Testing and preview

### Email testing
- Send test emails to team before launch
- Preview in major email clients (Gmail, Outlook, Apple Mail)
- Test dark mode rendering
- Test mobile responsiveness
- Verify links work correctly
- Check for typos and formatting issues

### Staging environment
- Full email sending to staging addresses before production
- Test with real user data (anonymised, staging users only)
- Verify personalisation renders correctly

### Spam and deliverability
- Check email against spam filters (using tool like Litmus)
- Ensure SPF / DKIM / DMARC configured
- Avoid spam trigger words
- Monitor bounce and complaint rates

---

## 10. Audit and debugging

### Email audit log

Store all sent emails:

```
email_log_id (PK)
user_id (FK)
user_email
template_type (e.g., "email_verification", "marking_complete")
subject_line
recipient_email
sent_at: timestamp
delivered_at: nullable timestamp
bounced: boolean
complaint: boolean
open_tracked: boolean (if enabled)
send_provider_response: json
retry_count: integer
final_status: enum(success, failed, bounced, complained)
reason: nullable string (if failed)
```

### Manual resend capability

Admin or support can resend failed emails:

```
marking-ai resend-email --user-id abc123 --template marking_complete
```

### Debugging

- Query email logs by user
- Check sending logs in email provider
- Verify user preferences not blocking email
- Check spam folder instructions

---

## 11. User experience and product implications

### In-app complementarity

- Email notifications complement in-app notifications
- Marking complete email sent; also log in-app notification
- If user is active in app, may not need email (future: smart timing)

### Confidence and trust

- Transactional emails build confidence in the product
- Clear, timely emails show Marking.ai is reliable
- Payment and security emails are especially important

---

## 12. Technical considerations

### Email provider selection criteria

- Reliable delivery (99.9%+ SLA)
- Detailed logs and API access
- DKIM / SPF / DMARC support
- Unsubscribe management
- Compliance with regulations (GDPR, CASL, etc.)
- Reasonable pricing at scale

Recommended: SendGrid or Postmark

### Email template management

- Store templates in code repository (or email provider's template system)
- Version control templates
- Use template variables for personalisation
- Keep templates simple (minimal styling, no external images)

### Scalability

- Email sending should not block product operations
- Queue-based delivery for async sending
- Rate limiting to respect email provider limits
- Batch sending where appropriate

---

## 13. Content and implementation

### Template responsibility

Product / Communications team owns:
- Email copy (content, tone, messaging)
- Template design (structure, layout)
- User preference wording

Engineering owns:
- Sending infrastructure
- Personalization logic
- Retry and failure handling
- Audit logging

### Launch checklist

Before sending any transactional email in production:

- [ ] Email provider account set up (SendGrid / Postmark)
- [ ] SPF / DKIM / DMARC configured
- [ ] Templates created and tested
- [ ] Personalisation fields mapped correctly
- [ ] Unsubscribe logic implemented
- [ ] Preference centre built
- [ ] Audit logging in place
- [ ] Staging testing completed
- [ ] Team review of all templates
- [ ] Support trained on resend process
- [ ] Monitoring and alerts set up

---

## 14. Edge cases and error handling

### User has multiple email addresses

- Use primary email only (from user profile)
- If user changes email, old email unsubscribed automatically

### Email provider down

- Queue emails locally (database or Redis queue)
- Retry with exponential backoff
- If provider down for > 24 hours, escalate and consider fallback provider

### User bounces (invalid email)

- Email provider flags bounce
- System marks user as "hard bounce"
- Do not retry to bounced address
- Alert user to update their email address
- Prompt in app: "We couldn't send you an email; please update your email address"

### Unsubscribe request

- User clicks unsubscribe in email
- System marks user as unsubscribed for that email type
- Must honour within 5 minutes
- Log the unsubscribe action

---

## 15. Testing and validation

### Unit tests

- Template personalisation (variables replaced correctly)
- Email address validation
- Link generation (tokens, expiry)

### Integration tests

- End-to-end email sending flow
- Email provider API mocking and response handling
- Retry logic on failure
- Unsubscribe compliance

### Manual testing

- Send test emails to team
- Test across email clients
- Verify dark mode and mobile
- Test unsubscribe flow

---

## 16. Success metrics

- **Delivery rate:** 99%+ of emails delivered (not bounced or complained)
- **Responsiveness:** 99%+ of emails sent within 5 minutes of trigger
- **Unsubscribe compliance:** 100% of unsubscribes honoured within 5 minutes
- **Open rate (optional):** Track if enabled; baseline TBD
- **Support impact:** Email-related support tickets < 1% of volume
- **Spam complaints:** < 0.1% complaint rate

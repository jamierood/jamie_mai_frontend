# Feature Brief: Internal Notifications

| Metadata | Details |
|----------|---------|
| Feature | Internal Notifications |
| Scope | In-app notification system for product events |
| Priority | Medium |
| Status | Baseline V3 |
| Owned by | Product / Design |
| Related docs | Transactional notifications, lifecycle stage framework, internal notifications UI |

---

## 1. Purpose and motivation

In-app notifications keep teachers informed about product activity without leaving the application. They:

- **Reduce friction:** User stays in app and sees key updates (marking job complete, export ready)
- **Build awareness:** Feature announcements and system alerts visible without email
- **Feel responsive:** Notifications appear instantly, showing the product is working
- **Prevent inbox fatigue:** Not every event needs an email; in-app is sufficient for some
- **Improve experience:** Users can action results immediately (view marks, download export) without context switching

The notification centre also provides a history of recent activity and helps users catch missed updates.

---

## 2. In scope

- In-app notification delivery and storage
- Notification centre (bell icon, history view)
- Read/unread state management
- Notification types (info, success, warning, error)
- Toast/badge notifications for urgent items
- Notification dismissal and archival
- User preferences (which notifications to show)
- Web and mobile UI (Next.js, responsive)

---

## 3. Out of scope

- Push notifications to mobile app (email and in-app only)
- SMS notifications
- Real-time notification sync across multiple devices (app and web separate)
- Complex notification scheduling or batching
- Notification sound or vibration effects

---

## 4. Notification types

### Success notifications (green, positive)

#### Marking job complete
**Trigger:** AI marking job finishes (submissions have been marked)

**Display:** Toast (5-7 sec auto-dismiss) + notification centre

**Content:**
```
✓ Marking job complete
23 submissions marked. View results or download.

[View] [Dismiss]
```

**Actions:** Link to marks view, download export option

**Tone:** Celebratory but informative

---

#### Export ready
**Trigger:** User's export finishes generating

**Display:** Toast (5-7 sec auto-dismiss) + notification centre

**Content:**
```
✓ Export ready
Your Excel file is ready. Download now (expires in 30 days).

[Download] [Dismiss]
```

**Actions:** Direct download link, expiry warning

---

#### Account or plan updated
**Trigger:** User upgrades plan, payment successful, or account settings change

**Display:** Toast (5-7 sec) + notification centre

**Content:**
```
✓ Your plan has been updated
You now have Pro features. Explore new tools.

[Explore] [Dismiss]
```

---

### Warning notifications (orange, attention needed)

#### Submission processing failed
**Trigger:** Upload or extraction fails (PDF corruption, unreadable image, etc.)

**Display:** Toast (10 sec auto-dismiss) + notification centre

**Content:**
```
⚠ Submission couldn't be processed
File could not be read. Try uploading again or contact support.

[Retry] [Help] [Dismiss]
```

**Actions:** Retry upload, link to help article, support contact

**Priority:** Medium; user should retry soon but not urgent

---

#### Plan limit approaching
**Trigger:** User approaches monthly marking limit (e.g., 90% of limit reached)

**Display:** In-app badge on account icon + notification centre

**Content:**
```
⚠ You're approaching your marking limit
You've marked 90 of 100 submissions this month. Upgrade to continue.

[Upgrade] [Learn more] [Dismiss]
```

**Actions:** Upgrade link, pricing info, learn more about limits

---

#### Subscription expiring soon
**Trigger:** Subscription expires in 7 days

**Display:** Banner or in-app notification (not toast; persists until actioned)

**Content:**
```
⚠ Your subscription expires in 7 days
Your Pro plan renews on April 15. Manage billing.

[Renew] [Update payment] [Dismiss]
```

**Actions:** Renew subscription, update payment method

---

### Error notifications (red, action required)

#### Payment failed
**Trigger:** Subscription renewal payment fails

**Display:** Toast (10 sec) + notification centre + persistent banner

**Content:**
```
✗ Payment failed
We couldn't renew your subscription. Update your payment method.

[Fix now] [Dismiss]
```

**Actions:** Direct to billing page to fix payment

**Urgency:** High; subscription at risk

---

#### Subscription expired
**Trigger:** Subscription expires and auto-renew fails or user has no auto-renew

**Display:** Banner (persists) + notification centre

**Content:**
```
✗ Your subscription has expired
Your access to Pro features has been disabled. Renew to continue.

[Renew] [Dismiss]
```

**Actions:** Renew subscription, see what changed

---

#### Account access restricted
**Trigger:** Account suspended or restricted due to policy or payment issue

**Display:** Alert banner (persists) + notification centre + email

**Content:**
```
✗ Your account access is restricted
We've restricted your account due to [reason]. Contact support for details.

[Contact support] [Learn more]
```

**Actions:** Support contact, help article

---

### Informational notifications (blue, FYI)

#### System announcement
**Trigger:** New feature release, maintenance window, or important product news

**Display:** Toast (5 sec) + notification centre + optional banner

**Content:**
```
ℹ New feature: Submission comments
You can now comment on submissions and collaborate with colleagues.

[Learn more] [Dismiss]
```

**Actions:** Help article, tutorial link

---

#### Class or student milestone
**Trigger:** Reached 50 submissions marked, first class fully marked, etc.

**Display:** Toast (5 sec) + notification centre

**Content:**
```
ℹ Milestone achieved
You've marked 50 submissions! 🎉

[View stats] [Dismiss]
```

**Actions:** Link to analytics or dashboard

---

### Admin/operator notifications (purple, special)

#### Bulk operation results
**Trigger:** Admin-triggered backfill or resync completes

**Display:** Notification centre only (not toast; admin-only feature)

**Content:**
```
✓ Reconciliation complete
1,542 users synced to CRM. 5 mismatches found and corrected.

[View report] [Dismiss]
```

---

## 5. User interface design

### Notification bell icon (top right)

- Bell icon in header
- Unread notification badge (red dot with count)
- Click to open notification centre
- Notification centre can be modal or side panel (design decision)

### Notification centre view

**States:**
- Empty (no notifications): "You're all caught up!"
- With notifications: List of notifications (newest first)

**Each notification item shows:**
- Icon (type indicator: success ✓, warning ⚠, error ✗, info ℹ)
- Title and message
- Time (e.g., "2 hours ago", "Just now")
- Status (unread = bold/highlight)
- Action buttons (if applicable)
- Dismiss/archive button (X icon)

**Example layout:**
```
Notifications

Today
✓ Marking job complete
  23 submissions marked. View results or download.
  2 hours ago [View] [X]

⚠ Submission couldn't be processed
  File could not be read. Try uploading again.
  5 hours ago [Retry] [X]

Earlier
ℹ New feature announcement
  Submission comments now available.
  Yesterday [Learn more] [X]

[Clear all] [Mark all as read]
```

### Toast notifications (inline, temporary)

- Appear in bottom right or top right (design choice)
- Auto-dismiss after 5-10 seconds (depending on priority)
- Can be manually dismissed
- One toast at a time (queue others, or stack)
- Clear, concise copy (max 2 lines)
- Action buttons if critical (e.g., "Fix now")

**Example:**
```
✓ Export ready [Download] [Dismiss]
```

### Persistent notifications (banners)

- For critical alerts (subscription expired, payment failed, account restricted)
- Appear at top or as banner
- Do not auto-dismiss
- Prominent call-to-action button
- User can dismiss temporarily or permanently (preference)

---

## 6. Notification preferences

### Preference settings

Users can control which notifications they see in-app:

```
Notification Settings

Marking & Exports
- Marking job complete          [Toggle: ON]
- Export ready                  [Toggle: ON]
- Submission processing failed  [Toggle: ON]

Account & Billing
- Plan limit approaching        [Toggle: ON]
- Subscription expiring soon    [Toggle: ON]
- Payment failed                [Toggle: ON]
- Subscription expired          [Toggle: ON]

Product & Features
- System announcements          [Toggle: ON]
- Feature announcements         [Toggle: ON]
- Milestones achieved           [Toggle: OFF]

Email me copies of in-app notifications [Toggle: OFF]
  (Useful for critical items like "payment failed")
```

### Critical notifications

Some notifications should always show (cannot opt out):

- Payment failed (account at risk)
- Subscription expired (feature access removed)
- Account restricted (service disruption)
- System maintenance (planned downtime)

### Email copies

User can opt in to receive email copies of in-app notifications (optional complementary feature).

---

## 7. Notification data model

### Notification record

```
notification_id (PK, UUID)
user_id (FK)
notification_type: enum(
  "marking_complete",
  "export_ready",
  "submission_failed",
  "plan_limit_approaching",
  "subscription_expiring",
  "payment_failed",
  "subscription_expired",
  "account_restricted",
  "system_announcement",
  "feature_announcement",
  "milestone_achieved",
  "bulk_operation_complete"
)
title: string (max 100 chars)
message: string (max 500 chars)
severity: enum(success, info, warning, error)
related_entity_type: nullable enum(assessment, submission, export, subscription)
related_entity_id: nullable uuid
action_url: nullable string (link to related resource)
action_label: nullable string (button text, e.g., "View results")
created_at: timestamp
read_at: nullable timestamp
dismissed_at: nullable timestamp
archived_at: nullable timestamp
expires_at: nullable timestamp (auto-remove after date, optional)
metadata: json (additional data for rendering, e.g., count of submissions)
```

### User notification preferences

```
user_notification_preference_id (PK)
user_id (FK)
notification_type: enum (as above, or "all")
enabled: boolean
email_copy: boolean
created_at: timestamp
updated_at: timestamp
```

---

## 8. Notification lifecycle

### Creation

1. Product event triggers notification (marking job complete)
2. Notification record created with status "unread"
3. Toast shown to user (if online)
4. Notification centre badge updated (unread count)

### Reading

1. User opens notification centre
2. Click on notification or navigate via action link
3. Notification marked as "read"
4. Unread badge count decreases

### Archival/Dismissal

1. User dismisses notification (X button)
2. Notification marked as "dismissed"
3. Removed from current view
4. May appear in archive or history (optional)
5. Unread badge count decreases

### Expiry

- Some notifications auto-expire after N days (e.g., system announcements after 30 days)
- Expired notifications removed from view automatically
- Can be restored from archive if needed

---

## 9. Notification delivery and reliability

### Real-time delivery

- Notification created immediately when event triggered
- If user is online, toast appears within 1-2 seconds
- If user is offline, notification waits in database and appears on next login

### Deduplication

- Do not send duplicate notifications for same event
- Use idempotency key or event_id to prevent duplicates
- Example: If marking job triggers "marking_complete" event, only one notification created

### Retry and recovery

- Notifications must persist even if system restarts
- On server restart, check for unsent notifications and deliver on next user session
- No need for complex queuing; database is source of truth

### Performance

- Notification queries should be indexed on (user_id, read_at, created_at)
- Fetch only recent notifications (last 30 days by default)
- Pagination for notification centre view (e.g., 20 per page)

---

## 10. User experience and product implications

### Notification fatigue

- Be selective about what gets a notification (not every minor event)
- Batch related events where possible (e.g., "Marking job complete: 23 submissions" not 23 separate notifications)
- Allow user preferences to reduce noise

### Clarity and actionability

- Every notification should be clear (user understands what happened)
- Should be actionable (user knows what to do next)
- Action buttons directly address the issue

### Mobile responsiveness

- Notification centre should be responsive and mobile-friendly
- Toast notifications visible on small screens
- Action buttons clickable on touch devices

---

## 11. Technical considerations

### Notification centre component

- React component (for Next.js)
- Fetches notifications from API endpoint
- Marks read/unread with optimistic updates
- Pagination for older notifications
- Filters and sorting (optional)

### Real-time updates

- Use WebSocket or polling to check for new notifications (user online)
- Polling interval: 30-60 seconds (balance freshness with server load)
- WebSocket preferred if infrastructure supports it

### Storage and retention

- Keep all notifications in database for 6+ months (for audit, user recovery)
- Archive very old notifications (auto-delete after 1 year)
- Notifications are not sensitive data (no PII beyond user_id)

---

## 12. Content and design

### Content guidelines

- Clear, concise language (2-3 lines max in toast)
- Action-oriented (tell user what to do or what happened)
- Tone matches severity (celebratory for success, urgent for error)
- Avoid jargon or technical terms

### Design system integration

- Use design system icons for notification types
- Use brand colours (green for success, orange for warning, red for error)
- Consistent spacing and typography
- Dark mode support

### Writing examples

**Good:**
```
✓ Marking job complete
23 submissions marked. View results.
[View]
```

**Avoid:**
```
✓ Async job status: completed
Event ID: 12345, type: batch_marking, records: 23
Status code: 200
```

---

## 13. Edge cases and error handling

### Notification preferences not found

- Default to all notifications enabled
- Log error and alert support

### User offline, then comes back online

- Fetch all notifications created while offline
- Show as new (unread)
- Toast or banner for urgent items (error, payment failed)

### Duplicate notifications

- Check idempotency before creating
- Use event_id as deduplication key
- Log and skip if duplicate detected

### Notification for deleted resource

- If notification refers to deleted assessment or submission:
  - Still show notification (historical record)
  - Action link will 404 gracefully
  - Example: "Marking job complete" if assessment later deleted

### Very old notification

- Notifications older than 90 days can be archived or hidden by default
- User can view archive or history if needed

---

## 14. Testing and validation

### Unit tests

- Notification creation logic
- Read/unread state transitions
- User preference filtering
- Deduplication logic

### Integration tests

- End-to-end notification flow (event triggered → notification created → shown in UI)
- Real-time updates (if WebSocket/polling)
- Notification archival and deletion
- User preference application

### Manual testing

- Create notifications via different event types
- Test toast, notification centre, and banner displays
- Test action buttons and navigation
- Test on mobile and desktop
- Test with different user preferences

---

## 15. Accessibility and inclusivity

- Notification icons should have alt text or aria-labels
- Notification centre must be keyboard navigable
- Colours should not be the only indicator (icon + text)
- Toast notifications should announce via aria-live for screen readers
- Sufficient contrast for readability (WCAG AA standard)

---

## 16. Success metrics

- **Notification delivery:** 99%+ of notifications reach user (created and visible)
- **User engagement:** X% of users interact with notifications (click action, view centre)
- **Preference compliance:** Notifications respect user preferences 100% of the time
- **Notification fatigue:** Average notifications per user per week < 10 (baseline TBD)
- **Support impact:** Notifications reduce support tickets for common questions (e.g., "Is my export ready?") by X%
- **Action completion:** X% of users act on notification (e.g., click "View" or "Download")

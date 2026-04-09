# Feature Brief: Share Links

## Metadata

| Aspect | Detail |
|--------|--------|
| **Feature Name** | Share Links |
| **Feature ID** | `share-links` |
| **Priority** | High |
| **Status** | Baseline V3 Brief |
| **Ownership** | Product, Engineering |
| **Related Features** | `student-records`, `student-assessment-relationships`, `student-facing-experience` |
| **Data Sensitivity** | Critical - Direct access to student marks and feedback |
| **User Type** | Teachers, Students (via share link) |

---

## Overview

A **Share Link** is a unique, access-controlled URL that allows a student to view their assessment results without logging in.

Teachers generate share links to distribute student results. A share link grants read-only access to a specific student's marks, feedback, and annotations for a specific assessment. Students click the link and immediately see their results in a clean, mobile-friendly interface.

Share links are the **primary mechanism** for sharing results with students in Marking.ai. Teachers can generate links for individual students or bulk-generate links for an entire class.

---

## Product Rationale

### Why this matters
- Teachers need a simple, friction-free way to share results with students.
- Students should access results without creating accounts or logging in.
- Results must be time-limited and revocable (protecting student privacy).
- Share links enable asynchronous result distribution (email, LMS, paper print).
- Teachers need visibility into who has accessed results (for safeguarding and accountability).

### Relationship to product goals
- Supports teacher efficiency (one-click sharing vs. manual emails).
- Protects student privacy (unique, access-controlled links).
- Enables student-facing experience (students see only their own results).
- Supports audit and transparency (link access is logged).

---

## Scope: What's included

### Share link model
A **Share Link** record contains:
- `id` (UUID)
- `studentId` (foreign key to Student)
- `assessmentId` (foreign key to Assessment)
- `submissionId` (foreign key to Submission, optional - or derive from student + assessment)
- `token` (unique, random, URL-safe string, e.g. `abc123def456`)
- `createdAt` (timestamp)
- `expiresAt` (optional, ISO timestamp for time-limited links)
- `revokedAt` (optional, timestamp when link was revoked)
- `firstAccessedAt` (optional, timestamp of first access)
- `lastAccessedAt` (optional, timestamp of most recent access)
- `accessCount` (integer, number of times accessed)
- `status` ('active', 'expired', 'revoked')

### Link generation
- **Single student**: Teacher clicks "Share" on a submission, generates a link for that student + assessment.
- **Bulk generation**: Teacher selects a class or multiple students and generates links for all in one action.
- **Link customisation**: Teacher can set expiry date (optional), or use default (e.g. 6 months, or no expiry).

### Link revocation
- Teacher can revoke a link at any time, immediately disabling access.
- Revoking a link does not delete the link record (retained for audit).
- Teacher can regenerate a new link for the same student + assessment (old link stays revoked).

### Link access logging
- System logs every access to a share link: timestamp, approximate IP/location (optional), user agent.
- Teachers can view access history for a link (who accessed, when, how many times).

### Link expiry
- Links can have optional expiry dates (e.g. "share for 1 month, then auto-expire").
- After expiry, accessing the link shows "This link has expired" message.
- Teachers can extend or regenerate expiry dates for active links.

### Link URLs
Example format:
```
https://marking.ai/results/abc123def456
```

Links should be:
- Short and shareable (not include student name, assessment ID, or PII in URL).
- Unique and unguessable (use cryptographically random tokens).
- Stable (same link always works for the same result, unless revoked).

---

## Scope: What's explicitly NOT included

- Email delivery of share links (handled by bulk-actions feature).
- QR code generation (future enhancement).
- Link analytics beyond access count and date (dashboard/reporting features).
- Password-protection for links (out of scope, trust model relies on link secrecy).
- Branding or white-label customisation of share link landing page.

---

## User journeys

### Journey 1: Generate share link for a single submission
1. Teacher views a submission (student X, assessment Y).
2. Clicks "Share with student" or similar button.
3. System generates a unique link.
4. Dialog shows the link URL and copy-to-clipboard button.
5. Optional: Teacher sets expiry date (e.g. "Expires in 30 days").
6. Teacher copies link and shares it (email, LMS, paper print, etc.).

### Journey 2: Bulk generate links for a class
1. Teacher navigates to an assessment.
2. Selects filter "Class: Year 10 English".
3. Sees list of all marked submissions for students in that class.
4. Clicks "Share all" or "Generate share links for marked submissions".
5. System generates a link for each submission.
6. Dialog shows count of links generated and an option to download links as CSV or bulk email.

### Journey 3: View share link history
1. Teacher navigates to a submission.
2. Clicks on a shared link (or "Link details").
3. Sees link URL, expiry date, access count, and list of access timestamps.
4. Can optionally view access history (accessed on [date] at [time]).

### Journey 4: Revoke a link
1. Teacher views link details.
2. Clicks "Revoke link".
3. Confirmation dialog: "Revoking will immediately disable this link."
4. Teacher confirms.
5. Link is marked revoked. Any access to the link now shows "This link has been revoked."

### Journey 5: Regenerate a link
1. Teacher views a revoked or expired link.
2. Clicks "Regenerate link".
3. System creates a new link for the same student + assessment.
4. Old link remains revoked (not reused).
5. New link is provided to teacher.

### Journey 6: Student accesses a share link
1. Student receives a link via email or LMS.
2. Clicks the link.
3. Browser navigates to `marking.ai/results/[token]`.
4. System validates token (exists, not revoked, not expired).
5. Student-facing results page loads, showing marks, feedback, and annotations.
6. Access is logged (timestamp, optionally IP/user agent).

---

## Key rules and constraints

### Token generation
- Tokens must be cryptographically random and unguessable (at least 128 bits of entropy).
- Tokens must be URL-safe (alphanumeric, no special characters that require encoding).
- Example length: 20–32 characters.

### Uniqueness
- Each (student, assessment) pair can have at most one **active** link at a time.
- Multiple revoked or expired links can exist for the same (student, assessment) pair (for audit).
- Tokens are globally unique (no two links have the same token).

### Expiry and status
- Links are "active" by default (no expiry).
- Links can have optional `expiresAt` date (after which they become "expired").
- Expired and revoked links are inaccessible but records are retained.
- Status is automatically updated (e.g. when expiry date passes, status → "expired").

### Access logging
- Every access (successful or failed) is logged.
- Failed access attempts (revoked, expired, invalid token) are logged separately.
- Logging includes: timestamp, token, result (success/revoked/expired), optionally IP.

### Permissions
- Only the teacher who owns the submission can generate or revoke links.
- Workspace members (future) can generate/revoke links based on their role.
- Students and external users cannot generate or manage links.

### Security
- Links are transmitted only via HTTPS.
- Links do not include student names, emails, or assessment IDs in the URL.
- Links should not be logged in URLs (e.g. browser history, proxy logs should not expose student data).

---

## Acceptance criteria

1. **Generate single share link**: Teacher can generate a unique share link for a submission. Link is unguessable and includes optional expiry date. System displays link URL and copy-to-clipboard button. Link is immediately active and accessible.

2. **Bulk generate links**: Teacher can select multiple submissions (e.g. all marked submissions in a class for an assessment) and generate share links for all in one action. System shows count of links generated and provides bulk export/email options.

3. **Link expiry**: Teacher can set an optional expiry date when generating a link. After expiry date, accessing the link shows "This link has expired." System automatically marks expired links as non-accessible.

4. **Revoke link**: Teacher can revoke any active link. After revocation, accessing the link immediately shows "This link has been revoked." Revoked links are retained in the database for audit.

5. **Link access logging**: System logs every access attempt to a link (timestamp, IP optional, access count). Teachers can view access history showing when the link was first and last accessed, and total access count.

6. **Regenerate link**: Teacher can generate a new link for a submission that already has a revoked or expired link. New and old links are separate records. New link is immediately active.

7. **Student accesses link**: Student clicks a share link in a browser. System validates the token (exists, not revoked, not expired), logs the access, and displays the student-facing results page. Page shows marks, feedback, and annotations for that student's submission.

8. **No PII in URL**: Share link URL contains only the unique token and no student name, email, assessment name, or other identifying information. URLs are safe to log and share.

9. **One active link per submission**: At most one active share link exists for a given (student, assessment) pair. Generating a new link for an already-linked submission either reuses the existing link or revokes the old link and creates a new one. (Recommend: display current link first, ask "Regenerate?" if user requests new link.)

---

## Data model notes

```typescript
interface ShareLink {
  id: string; // UUID
  studentId: string; // foreign key
  assessmentId: string; // foreign key
  submissionId?: string; // optional, can derive from student + assessment
  workspaceId: string; // denormalised for fast filtering
  token: string; // unique, unguessable, URL-safe
  createdAt: Date;
  expiresAt?: Date; // optional expiry date
  revokedAt?: Date; // if revoked
  firstAccessedAt?: Date;
  lastAccessedAt?: Date;
  accessCount: number; // default 0
  status: 'active' | 'expired' | 'revoked';
}

interface ShareLinkAccess {
  id: string; // UUID
  shareLinkId: string; // foreign key
  accessedAt: Date;
  ipAddress?: string; // optional
  userAgent?: string; // optional
  result: 'success' | 'revoked' | 'expired' | 'not_found';
}
```

---

## UI/UX notes

- **Link generation dialog**: Show token, full URL, copy button. Optional expiry date picker. Success message with action buttons ("Copy to clipboard", "Send email", "Done").
- **Link details view**: Show token, creation date, expiry date, status, access count, access history. Include "Copy", "Revoke", "Regenerate", "Extend expiry" buttons.
- **Bulk generation**: Show progress bar during link generation. Summary of how many links were created. Option to download CSV with token and URLs.
- **Access history**: Show table with access timestamp (and IP/user agent if available). Allow teacher to export history.
- **Expired/revoked messages (student view)**: Clear, reassuring message: "This link has expired. Please ask your teacher for a new link." No technical jargon.
- **Mobile-friendly**: Link details and access history should be readable and actionable on mobile.
- **Accessibility**: Buttons should be clearly labelled. Copy-to-clipboard should announce success via ARIA live region.

---

## Implementation notes

- Use a secure random generator (e.g. `crypto.randomBytes()` in Node.js) to create tokens.
- Store tokens hashed (e.g. SHA-256) to prevent token exposure if database is compromised. (Note: during validation, hash the provided token and compare to stored hash.)
- Index `token` (or hashed token) for fast lookup during access.
- Index `(studentId, assessmentId)` for fast lookup of active links.
- Use database triggers or application logic to automatically set `status = 'expired'` for links past their `expiresAt` date.
- Consider rate-limiting access attempts to share links (e.g. 10 requests per second per link) to prevent abuse.
- Implement key-rotation strategy for link tokens (if required by security policy).

---

## Success metrics

- Teachers can generate a share link in 1 click and copy it in 2 clicks.
- Bulk link generation for 100 students completes in < 5 seconds.
- Share links remain active and accessible for the expected duration (no false expirations).
- Students can access shared results within 1 second of clicking the link.
- 99.9% of share link accesses are logged successfully.

---

## Open questions / assumptions

1. **Link expiry default**: Should links expire by default? (Recommend: no default expiry, teacher sets optional expiry per link or workflow.)
2. **Bulk link delivery**: Should share links be bulk-emailed to students? (Recommend: yes, integrate with bulk email feature, separate from this feature.)
3. **Link regeneration behavior**: If teacher clicks "Share" on a submission that already has an active link, should the system show the existing link or generate a new one? (Recommend: show existing link first, offer "Generate new link" as an option.)
4. **IP logging**: Should the system log IP addresses and user agent for every access? (Recommend: yes, optional feature, configurable by teacher for privacy vs. audit trade-off.)
5. **Link analytics**: Should teachers see graphs or trends for link access (e.g. "10 students accessed in first 24 hours")? (Recommend: out of scope for this feature, handle in reporting/analytics features.)

# External Integrations

## 1\. Feature metadata

| Item | Value |
| :---- | :---- |
| Feature name | External Integrations |
| Parent stage | Stage 12: Growth Surfaces and Ecosystem Extensions |
| Sub-stage | Third-party platform connectivity (LMS, Google Classroom, etc.) |
| Status | Draft |
| Priority | Low |
| Owner | Marking.ai Product |

---

## 2\. Overview

### What is this feature?

External integrations connect Marking.ai with popular education platforms to reduce manual data entry and streamline workflows.

Primary integrations:

- **Google Classroom** — Import classes, students, assignments; sync grades and feedback back to Classroom  
- **Canvas LMS** — Import assignment data and student rosters; export final marks  
- **Moodle** — Similar to Canvas; server-based, so requires more flexible integration approach  
- **School management systems** — Import student data, class rosters (e.g. Arbor, iSAMS, Bromcom)

Integrations handle:

- One-time data sync (import classes and students)  
- Ongoing sync (import new assignments, export updated marks)  
- Conflict resolution (what happens if data changes in both systems?)  
- Partial failures (some students sync, others fail)

Integrations are optional. Teachers can use Marking.ai entirely standalone.

### Why are we building it?

Teachers already use Google Classroom, Canvas, Moodle, or their school's management system. Integrations eliminate manual copying of class rosters and allow Marking.ai marks/feedback to flow back into the ecosystem where students and teachers expect to see them.

Integrations increase stickiness and reduce friction for school-level adoption.

### Primary user

Teachers who use Google Classroom or a school LMS and want to sync student lists and grades without manual entry.

### Secondary users

- IT administrators at schools (integration setup and management)  
- School leaders evaluating Marking.ai for district/school adoption  
- Students (who benefit from grades appearing in their familiar LMS)

---

## 3\. Problem to solve

### User problem

Teachers currently:

- Manually create class rosters in Marking.ai after setting them up in Google Classroom or their LMS  
- Export marks from Marking.ai and manually enter or paste them into their LMS  
- Deal with mismatches between Classroom/LMS and Marking.ai (if a student is added/removed in Classroom, they must manually update Marking.ai)  
- Cannot easily share feedback with students through their existing learning platform

### User outcome

Teachers can:

- Set up a Marking.ai class in seconds by connecting to Google Classroom or importing from their LMS  
- Have student rosters stay in sync as students are added/removed in Classroom or LMS  
- Export final marks and feedback directly into the LMS so students see results in their familiar platform

### Business / product outcome

- Reduced friction for adoption (especially in schools that use Google Workspace or a centralized LMS)  
- Increased stickiness (marks flow into the student's existing experience)  
- Competitive feature for school-level sales  
- Foundation for workspace-level or school-wide adoption models

---

## 4\. Product context

### Where this sits in the workflow

Integrations are setup-time and export-time features:

- **Setup:** Teacher connects Marking.ai to Google Classroom or LMS during assessment creation or class setup  
- **Sync:** Student roster and assignment data are pulled in automatically  
- **Export:** After marking, teacher exports marks and feedback to the LMS  
- **Ongoing:** Roster changes in the LMS are periodically synced to Marking.ai (optional for V1)

### Dependencies

- Core marking and feedback workflow must be stable  
- Assessment and class management UI must support linking to external platforms  
- Export functionality must be mature (Stage 11 should define export behavior)  
- Auth/tokens management (OAuth for Google, LMS-specific auth for others)

### Related product areas

- **Class and assessment management** — Must support linking to external classes  
- **Export** — Marks and feedback must be exportable in LMS-compatible formats  
- **Student management** — Must support synced student rosters from LMS  
- **Permissions and roles** — If school-level, must handle teacher-level vs school-level access

---

## 5\. Scope

### In scope

- **Google Classroom integration (V1):**  
    
  - OAuth-based authentication  
  - Import classes from teacher's Google Classroom account  
  - Import student rosters from selected class  
  - Export final marks and feedback to Classroom (as assignments or as comments)  
  - One-time sync (on setup); optional ongoing sync (periodic roster updates)


- **Canvas LMS integration (V2+):**  
    
  - OAuth-based authentication  
  - Import courses, assignments, and student rosters  
  - Export marks via Canvas API  
  - Similar to Classroom but with Canvas-specific data mapping


- **Moodle integration (V2+):**  
    
  - Manual server URL entry (no OAuth; Moodle deployments are heterogeneous)  
  - Import courses and rosters  
  - Export marks via Moodle API  
  - Token-based authentication


- **Generic school management system connector (future):**  
    
  - Import student data, class rosters from common platforms (Arbor, iSAMS, Bromcom, etc.)  
  - CSV upload as fallback for unsupported systems


- **Integration UI:**  
    
  - "Connect to Google Classroom" button in class/assessment setup  
  - OAuth authorization flow  
  - Confirmation step (select which Classroom class to import)  
  - Sync settings (sync frequency, conflict resolution rules)  
  - Disconnect option  
  - Sync history and error log

### Out of scope

- Two-way real-time sync (one-way export is sufficient for V1)  
- Integration with student information systems (SIS) beyond student roster import  
- Mobile app integrations  
- Integration with Blackboard, Schoology, or other niche LMS platforms (can be added later)  
- Automatic assignment creation in LMS based on Marking.ai assessments  
- Video conferencing platform integration (Zoom, Google Meet)

### V1 product decisions

- **Google Classroom only in V1** — Start with the most common platform  
- **OAuth flow** — Use Google OAuth for frictionless auth  
- **One-time sync on setup** — Import roster at time of class creation; optional periodic re-sync  
- **Export to Classroom** — Export marks as a downloadable CSV or via Classroom API  
- **No real-time sync** — Periodic sync (daily or on-demand) is acceptable  
- **Manual conflict resolution** — If data conflicts, alert teacher and let them decide  
- **No auto-account creation** — Teachers must have a Marking.ai account; integration doesn't create one

---

## 6\. User stories

1. As a teacher using Google Classroom, I want to connect my Classroom account to Marking.ai and import my class list so I don't have to manually type student names.  
     
2. As a teacher, I want my Marking.ai assessment to pull the latest class roster from Google Classroom so if a student enrolls after I set up the assessment, they are automatically included.  
     
3. As a teacher after marking submissions, I want to export final grades to Google Classroom so students see results in their familiar platform.  
     
4. As a school IT admin, I want to see a history of what was synced and when, and what errors occurred, so I can troubleshoot if a sync fails.  
     
5. As a teacher, I want to disconnect Marking.ai from my Google Classroom account if I decide to stop using the integration.

---

## 7\. Functional requirements

### Core behaviour

**Google Classroom integration setup:**

- Teacher clicks "Connect to Google Classroom" during class creation or in class settings  
- Redirected to Google OAuth consent screen  
- User authorizes Marking.ai to read classes, rosters, and assignments  
- Redirected back to Marking.ai with auth token  
- Marking.ai fetches list of teacher's Classroom classes  
- Teacher selects which Classroom class to import  
- Confirmation: "Import 24 students from GCSE English 2024?" with preview  
- On confirmation, class and student roster are created in Marking.ai  
- Integration state is stored (linked\_to\_classroom: true, external\_class\_id: "...", last\_synced: timestamp)

**Roster sync:**

- On first setup, full roster is imported  
- Optionally, a periodic background job syncs the roster (daily or weekly)  
- Sync compares Classroom roster to Marking.ai roster:  
  - New students in Classroom: added to Marking.ai  
  - Students removed from Classroom: marked as inactive in Marking.ai (not deleted)  
  - Students unchanged: no action  
- Sync reports: X students added, Y students removed, Z unchanged

**Mark export:**

- Teacher completes marking and wants to export  
- Options: "Download as CSV" (standard export) or "Export to Google Classroom"  
- If exporting to Classroom:  
  - Marks are sent to Classroom via API or CSV import  
  - Feedback is added as comments (if Classroom supports it) or in notes  
  - Teacher receives confirmation: "Exported 24 marks to Google Classroom"  
- If Classroom API doesn't support direct grade posting, fallback to CSV download with instructions

**Error handling:**

- If Google API call fails (network, rate limit, token expired):  
  - Clear error message: "Unable to connect to Google Classroom. Check your internet connection and try again."  
  - Suggestion to re-authorize if token expired  
  - Sync history shows error with timestamp  
- Partial failures: If 24 students attempted to sync and 22 succeed, show: "Synced 22 of 24 students. 2 students failed due to \[reason\]."

**Disconnect:**

- Teacher can disconnect integration from class settings  
- Disconnection does not delete the class or students in Marking.ai (data is preserved)  
- Disconnection removes stored auth tokens and clears integration state  
- Teacher is warned: "This will stop syncing with Google Classroom. Your Marking.ai data will not be deleted."

### Rules and constraints

- Only the teacher who authorized the integration can manage it (auth token is teacher-specific)  
- Integration respects Google Classroom's data access policies  
- Marking.ai must not cache or store Google Classroom data longer than necessary  
- Synced student lists must stay in sync; if manual edits are made in both systems, last-change-wins (or alert teacher to conflict)  
- Export to Classroom must match Classroom's grading model (e.g. if Classroom expects 0-100, Marking.ai must convert marks appropriately)

### Status / lifecycle behaviour

- **Integration setup:** One-time process; result is a linked class  
- **Sync:** Periodic (on-demand or scheduled); logged and auditable  
- **Export:** One-time per marking cycle; logged  
- **Error recovery:** Retry on next scheduled sync or manual retry button  
- **Deactivation:** Graceful; no data loss in either system

---

## 8\. Data and system implications

### Core entities involved

- **External integration** — class\_id, platform (google\_classroom, canvas, moodle), external\_id, external\_name, linked\_by\_user\_id, linked\_at, last\_synced\_at, auth\_token (encrypted), sync\_status (success, failed, pending)  
- **Sync history** — integration\_id, sync\_type (roster, export), sync\_at, status (success, partial, failed), details (JSON with counts, errors)  
- **External student mapping** — student\_id, external\_student\_id, external\_platform, synced\_at, status (active, inactive)

### Data inputs

- Google Classroom API: class list, student roster, assignment data, existing grades  
- LMS API: equivalent data for Canvas/Moodle  
- Manual selections by teacher (which Classroom class to import)

### Data outputs

- Synced student roster (imported into Marking.ai)  
- Exported marks and feedback (sent to Classroom/LMS or downloaded as CSV)  
- Sync status and error logs

### Schema / backend implications

- New tables: `external_integrations`, `sync_history`, `external_student_mappings`  
- Encrypted storage of API tokens (use Supabase vault or environment-based encryption)  
- API clients for Google Classroom, Canvas, Moodle  
- Background job for periodic sync (scheduled task)  
- Conflict detection logic (what if a student is in Marking.ai but not in Classroom?)

### Permissions / access rules

- Only the teacher who created the class can link/disconnect an integration  
- Auth tokens are stored encrypted and never exposed to other users  
- Sync history is visible to the class owner  
- School admins (future) may see sync history across the school

### Privacy / security considerations

- Store auth tokens encrypted (use Supabase vault, AWS Secrets Manager, or similar)  
- Never log or expose full API responses (which may contain student PII)  
- Sync only the minimum data required (student name, ID, email if necessary)  
- Comply with FERPA (US) and GDPR (EU) if handling student data  
- Regularly rotate or refresh auth tokens  
- Allow users to revoke access from their Google Account settings (Google handles this natively)

---

## 9\. Edge cases and failure modes

**Auth failures:**

- User clicks "Connect to Google Classroom" but cancels the OAuth flow → No integration is created; user is returned to class setup  
- Auth token expires → Next sync attempt fails with clear message; user is prompted to re-authorize  
- Teacher's access to a Classroom class is revoked (e.g. teacher leaves school) → Next sync fails; clear error message and prompt to disconnect

**Data conflicts:**

- Student is in Marking.ai but removed from Classroom → Marked as inactive in Marking.ai; still present (not deleted)  
- Student is added to Classroom after import → Next sync adds them to Marking.ai  
- Student name or ID changes in Classroom → Sync detects change and updates Marking.ai (or alerts if ambiguous)

**Export failures:**

- Teacher exports marks to Classroom but network fails halfway → Partial export; report which students were synced and which failed; offer retry  
- Mark format incompatibility (e.g. Marking.ai uses 0-100 but Classroom expects A-F) → Conversion logic handles this; log if conversion is ambiguous  
- Classroom API has rate limits → Queue export for later or batch it differently

**Unsupported scenarios:**

- Teacher has multiple Classroom classes with the same name → UI distinguishes by class ID or course code  
- Teacher is not a teacher in the Classroom (only a student) → OAuth flow returns insufficient scope; clear error message  
- Classroom is disabled on teacher's Google Workspace → Clear error; suggest enabling it

---

## 10\. Screen impact

### New screens required

- **OAuth authorization screen** — Standard Google OAuth flow (handled by Google, not by us)  
- **Classroom selection modal** — Show list of teacher's Classroom classes, allow selection  
- **Integration status panel** — Shows linked Classroom, last sync time, next sync time, sync history  
- **Sync history view** — Log of recent syncs (roster, export) with status and error details  
- **Export to Classroom dialog** — Confirmation before exporting, shows mark count and mapping

### Existing screens impacted

- **Class/assessment setup screen** — Add "Connect to Google Classroom" button  
- **Class settings screen** — Add integration status and disconnect option  
- **Export screen** — Add "Export to Google Classroom" option alongside CSV export  
- **Student roster view** — Show which students were synced vs manual entries (optional visual indicator)

### New UI states introduced

- "Connecting to Google Classroom..." (loading state)  
- "Classroom connected" (status indicator with linked class name)  
- "Sync in progress" (spinner during sync)  
- "Sync failed" (error with retry option)  
- "Class imported from Google Classroom" (confirmation/toast after setup)

### Screen briefs to create or update

- `17-external-integrations/classroom-connection-flow.md`  
- `17-external-integrations/integration-status-panel.md`  
- `17-external-integrations/sync-history-view.md`  
- `17-external-integrations/export-to-classroom-dialog.md`

---

## 11\. Component implementation notes

### Reuse guidance

- Use existing `Modal` or `Dialog` component for OAuth authorization and confirmation flows  
- Reuse `Button` components for connect/disconnect/retry actions  
- Reuse `Table` or `List` component for sync history  
- Reuse `Badge` for sync status indicators (success, failed, pending)  
- Reuse `Alert` or toast component for notifications  
- Reuse `Dropdown` or `Select` for Classroom selection

### Likely reusable patterns

- **Integration card** — Shows platform name, status, connected/disconnected state  
- **Sync status indicator** — Badge with status and last sync time  
- **Error message block** — Clear explanation of error with recovery action  
- **Authorization success modal** — Confirmation after successful OAuth  
- **Export dialog** — Confirmation and preview before exporting

### New components to create

- `ClassroomConnectionFlow` — Multi-step flow for OAuth and classroom selection  
- `IntegrationStatusPanel` — Shows current integration state and sync history  
- `SyncHistoryTable` — Displays sync attempts, status, error details  
- `ExportToClassroomDialog` — Confirmation and progress for export  
- `ExternalIntegrationList` — List of available integrations with connect buttons (for future multi-platform support)

---

## 12\. Observability and supportability

### Logging / monitoring needs

- **Integration setup:**  
    
  - Users who started OAuth flow but didn't complete it (dropout rate)  
  - Successful authorizations (count, platforms)  
  - Time to complete setup (from click to confirmation)


- **Sync operations:**  
    
  - Sync success rate (% of syncs that complete without errors)  
  - Avg students synced per sync  
  - Error types and frequency (auth failed, API error, data conflict, etc.)  
  - Time to sync (target: \<30s for typical class)


- **Exports:**  
    
  - Exports to Classroom vs CSV (usage breakdown)  
  - Success rate for Classroom exports  
  - Marks exported per day

### Support / admin considerations

- Monitor OAuth authorization failures; if high, may indicate UX issue  
- Alert if sync is failing consistently for a teacher (e.g. token revoked, access removed)  
- Have a way to manually retry a failed sync  
- Provide teachers with a sync status dashboard  
- Log all API errors for debugging (don't expose to user, but retain for support)

### Audit trail requirements

- Sync history is auditable and timestamped  
- Export history shows who exported what data and when  
- Auth token changes are logged (new auth, re-auth)  
- Integration disconnect is logged

---

## 13\. Acceptance criteria

1. **Google Classroom OAuth flow** — Teacher can click "Connect to Google Classroom", authorize via Google OAuth, and return to Marking.ai authenticated. OAuth scope is limited to necessary permissions (read classes, rosters, write grades). Tokenis stored securely.  
     
2. **Classroom import** — After authorization, teacher can select a Classroom class to import. Student roster is imported into Marking.ai. Import shows progress and confirmation.  
     
3. **Roster sync** — If periodic sync is enabled, Marking.ai syncs the Classroom roster daily (or on-demand via button). New students are added, removed students are marked inactive. Sync is logged with timestamp and count.  
     
4. **Mark export** — After marking, teacher can export marks to Google Classroom. Export shows progress and confirmation. Marks appear in Classroom (via API or CSV depending on Classroom support).  
     
5. **Error handling** — If sync or export fails, user sees clear error message with recovery action (retry, re-authorize, disconnect). Errors are logged.  
     
6. **Disconnect** — Teacher can disconnect Marking.ai from Classroom at any time. Disconnection removes auth token but preserves Marking.ai data.  
     
7. **Security** — Auth tokens are encrypted at rest. API tokens are never logged or exposed. Sync respects Classroom's access controls (teacher can only access classes they teach).  
     
8. **Performance** — Classroom import and export complete in \<30s for typical class size (25–100 students).

---

## 14\. QA scenarios

### Happy path

1. Teacher sets up first assessment and is offered to connect to Google Classroom  
2. Teacher clicks "Connect" and authenticates via Google OAuth  
3. List of teacher's Classroom classes appears; teacher selects "GCSE English 2024"  
4. Confirmation shows 24 students will be imported  
5. After confirmation, class and roster are created in Marking.ai  
6. Later, teacher marks all submissions  
7. Teacher exports marks to Google Classroom  
8. Marks appear in Classroom  
9. Students can see their marks in Classroom

### Edge cases

1. Teacher has 2 Classroom classes with the same name → Differentiating info (class code, term) is shown  
2. A new student joins the Classroom after import → Next sync adds them to Marking.ai  
3. A student is removed from Classroom → Marked as inactive in Marking.ai; previous marks are preserved  
4. Export is attempted but Classroom API is down → Clear error; offer to export as CSV instead  
5. Teacher's Classroom access is revoked (leaves school) → Next sync fails; prompt to disconnect

### Permission / security checks

1. Only the teacher who authorized can manage the integration  
2. Auth tokens are encrypted and not exposed in logs  
3. Sync only accesses classes the teacher is authorized to teach  
4. Export only sends marks (no other sensitive data)  
5. Disconnect removes auth token securely

### Failure / recovery checks

1. OAuth authorization is cancelled → No integration created; user returns to class setup, can retry  
2. Sync fails (network error) → Clear error message; retry button available  
3. Export partially fails (some marks synced, some fail) → Report which students failed; offer to retry failed marks  
4. Token expires → Next sync fails with "Authorization expired" message; button to re-authorize  
5. Classroom is deleted in Google → Next sync fails; prompt to disconnect integration

---

## 15\. Open questions

1. **Sync frequency** — Should sync be daily, weekly, on-demand, or all of the above? Daily is a good default; on-demand allows manual refresh.  
     
2. **Bidirectional sync** — Should marks entered in Classroom be synced back to Marking.ai, or is export-only sufficient? Export-only is simpler for V1; bidirectional can be added later if needed.  
     
3. **Grading model mapping** — How should Marking.ai marks (0-100) be converted to Classroom's grading model (0-100, A-F, points)? Determine this with product/design.  
     
4. **Feedback sync** — Should feedback from Marking.ai be synced to Classroom as comments? If so, how (inline comments, assignment feedback, student view notes)?  
     
5. **Classroom data mapping** — How do Marking.ai assessments map to Classroom assignments? Should we create a new Classroom assignment during export, or append marks to an existing assignment?  
     
6. **Multi-class support** — Can a Marking.ai class be linked to multiple Classroom classes? Likely no for V1 (1-to-1 mapping is simpler).  
     
7. **Canvas/Moodle in V1** — Should we support Canvas or Moodle in V1, or defer to V2? Classroom is sufficient for V1; Canvas/Moodle can follow.  
     
8. **School-level integrations** — If Marking.ai moves toward school-level deployments, integrations may need to be managed centrally. Design with this in mind (e.g. school admin can manage which integrations are available).

---

## 16\. Final implementation brief

**Objective:** Enable teachers to sync student rosters from Google Classroom and export marking results back to Classroom, reducing manual data entry and improving workflow integration.

**V1 scope:**

- Google Classroom integration (OAuth-based)  
- One-time roster import on setup  
- Optional periodic roster sync (daily or on-demand)  
- Mark export to Classroom (via API or CSV)  
- Sync history and error logging  
- Disconnect option

**Technical approach:**

- Use Google Classroom API for authentication and data sync  
- OAuth 2.0 for secure, user-permissioned access  
- Encrypted token storage (Supabase vault or similar)  
- Background job for periodic sync  
- Clear error handling and user-facing status

**Launch criteria:**

- Full OAuth flow working  
- Import and roster sync functional  
- Mark export to Classroom working  
- Sync history logged and visible  
- Error messages clear and actionable  
- \<30s sync time for typical class size  
- Mobile responsive

**Success metrics:**

- Integration adoption rate: target 30%+ of teachers with Classroom access  
- Sync success rate: target 99%+  
- Time saved per teacher: track mark export time vs manual entry  
- Support tickets related to roster management: should decrease

**Future iterations:**

- Canvas LMS integration  
- Moodle integration  
- Bidirectional sync (Classroom marks synced back to Marking.ai)  
- Integration with school SIS (student data sync)  
- Multiple platform support in single interface  
- School-level integration management


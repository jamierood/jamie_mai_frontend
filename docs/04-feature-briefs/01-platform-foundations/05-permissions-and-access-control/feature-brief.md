# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Permissions and Access Control |
| Parent stage | Stage 1: Platform Foundations |
| Sub-stage | 05-permissions-and-access-control |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The role-based access control (RBAC) system for Marking.ai V3. This covers:

- **User roles**: Teacher, Student, Admin (Marking.ai employee), future roles like Coordinator, Parent
- **Permissions model**: What each role can do (create assessments, view submissions, edit marks, share feedback)
- **Row-level security (RLS)**: Database-level policies that prevent unauthorised data access
- **Workspace boundaries**: Users belong to workspaces; cannot access data outside their workspace
- **Sharing relationships**: Teachers can explicitly share assessments/feedback with students or other teachers
- **Admin and support access**: Marking.ai employees can access customer data with audit trail for support
- **Permission inheritance**: Students inherit permissions based on assessment/submission they're enrolled in
- **Audit and compliance**: All access decisions logged for audit

### Why are we building it?

Without clear permissions:

- Students could view other students' marks (privacy breach)
- Teachers could edit each other's assessments (data corruption)
- Marking.ai employees could access customer data without audit trail (compliance risk)
- Support cannot help customers (no admin access)
- Workspace model cannot be built (permissions all ad-hoc)

A clear permission system at the database level is foundational to trust and compliance.

### Primary user

System / data access layer.

### Secondary users

Teachers, students, Marking.ai employees, administrators, compliance/audit.

## 3. Problem to solve

### User problem

- Teacher worries students can see other students' marks (are we sure?)
- Student accidentally sees another student's feedback (data breach)
- Support cannot access customer's data to help debug marking issues
- Teacher tries to access another teacher's assessment (should be blocked)
- Sharing rules are unclear (teacher doesn't know if student can edit, delete, etc.)

### User outcome

- Teacher is confident students can only access their own work
- Student cannot access any data except their own submissions and shared feedback
- Marking.ai support can access customer data with transparent audit trail
- Teachers cannot access each other's data (workspaces/teams enforce boundaries)
- Sharing is explicit and clear (student can view but not edit; support can view but not modify)

### Business / product outcome

- Product is compliant with data protection (students cannot access others' data)
- Support can be effective (can access customer data to help)
- Trust is high (permissions are enforced consistently)
- Workspace/school features can be built later without architectural changes
- Audit trail enables compliance and investigation

## 4. Product context

### Where this sits in the workflow

Permissions are checked on every data access:

- **Authentication**: User logs in, session is created
- **Data access**: Every query/mutation checks permissions (RLS at database, API checks)
- **Sharing**: Teacher shares assessment; permissions are created for students to view feedback
- **Support access**: Marking.ai employee accesses customer data; audit is logged

### Dependencies

- Core data model (users, workspaces, roles, permissions tables)
- Storage and file architecture (file access also respects permissions)

### Related product areas

- **Assessment creation**: Only teacher can edit their assessment
- **Submission handling**: Only student owner and teacher can view submission
- **Marking workflows**: Only teacher can edit marks and feedback
- **Sharing**: Teacher can share feedback with student; sharing creates explicit permissions
- **Analytics**: Teachers see data for their own assessments/students
- **Admin tools**: Marking.ai employees can access data with audit

## 5. Scope

### In scope

- **User roles**: TEACHER, STUDENT, ADMIN, PENDING (for future multi-teacher teams)
- **Role-based access**: Define permissions for each role (who can create, read, update, delete)
- **Row-level security (RLS)**: PostgreSQL policies that enforce permissions at database level
- **Workspace isolation**: Users can only access data in workspaces they belong to
- **Permission inheritance**: Students inherit access to submissions in assessments they're enrolled in
- **Explicit sharing**: Teachers can share assessments/feedback with students; creates entry in permissions table
- **Sharing revocation**: Teachers can revoke shared access; permissions are deleted
- **Admin access**: Marking.ai employees have admin role; can access all data with audit trail
- **Audit logging**: All permission checks and access attempts logged
- **Session management**: User sessions created on login, invalidated on logout, expire after inactivity

### Out of scope

- **Fine-grained role creation**: Cannot create custom roles (added later if needed)
- **Delegation**: Teachers cannot delegate marking to other teachers (workspace/team feature)
- **Timed access**: Cannot set expiry on shared permissions (added later if needed)
- **IP whitelisting**: Cannot restrict access by IP (added later if needed)
- **Two-factor authentication**: Not included in permissions but can be added separately
- **OAuth/SAML**: Authentication method; out of scope for permissions system
- **Detailed audit UI**: Audit logs stored, but detailed UI for viewing logs is separate

### V1 product decisions

- Simple RBAC: TEACHER, STUDENT, ADMIN (no custom roles)
- Single workspace per user (users.default_workspace_id); multi-workspace added later
- Database-level RLS (not just application-level checks)
- Explicit sharing table: teachers grant permissions to students
- Students inherit view access to submissions through enrollment in assessments
- Students are read-only (cannot edit marks, feedback, assessments)
- Marking.ai employees with ADMIN role can read all data, limited write access
- Sessions stored in PostgreSQL (not JWT to enable logout)
- Session timeout after 30 days of inactivity
- All access logged to audit_logs table (insert-only)

## 6. User stories

- As a teacher, I can create an assessment and only I can edit it (students cannot edit)
- As a teacher, I can view submissions and marks for assessments I created
- As a student, I can view my own submissions and feedback that has been shared with me
- As a student, I cannot view other students' submissions or marks
- As the system, row-level security prevents unauthorised database access (even direct SQL)
- As a teacher, I can share feedback with a student; student gains read access
- As a teacher, I can revoke access by removing the share; student can no longer view
- As a Marking.ai employee, I can access any customer's data to provide support
- As an admin, I can see an audit log of who accessed what, when
- As support, I can reset a student's password without exposing their data

## 7. Functional requirements

### Core behaviour

- **Login**: User provides email/password; Supabase Auth verifies; session is created with user_id and role
- **Authorization check on data access**: Before returning query results, system checks: does user own this data? Is user in same workspace? Is data shared with user?
- **RLS policy evaluation**: PostgreSQL evaluates RLS policy; query only returns rows user is allowed to see
- **Sharing creation**: Teacher specifies student to share with; entry is created in permissions table
- **Sharing revocation**: Teacher deletes share; entry removed from permissions table; student can no longer access
- **Admin access**: Marking.ai employee with ADMIN role can read all data; write access is limited
- **Audit logging**: All successful and failed access attempts logged to audit_logs with user, resource, action, timestamp
- **Session management**: User can logout (session is deleted); session expires if not used for 30 days

### Rules and constraints

- User can only query data in their workspace (workspace_id matches)
- Student can only read their own submissions (submission.student_id matches user_id)
- Student can read feedback only if it's shared with them (permissions table has entry)
- Teacher can only edit their own assessments (assessment.teacher_id matches user_id)
- Teacher can edit marks and feedback for their assessments
- Student cannot edit anything (no write access except own profile)
- Admin role can read all data; write access requires explicit authorization per field
- Soft deletes are visible to data owner and admin; not visible to students without explicit permission
- All access checks happen before data is returned (fail secure)
- Sessions are invalidated on logout; cannot be reused
- Session timeout is 30 days of inactivity (not idle time; only last_activity timestamp matters)

### Status / lifecycle behaviour

- **User**:
  - PENDING (email sent, not confirmed) → ACTIVE (confirmed, can login) → SUSPENDED (admin action)
  - DELETED accounts marked with deleted_at (soft delete)
- **Session**:
  - ACTIVE (valid, not expired) → EXPIRED (30 days since last_activity) → REVOKED (user logged out)
- **Permissions**:
  - GRANTED (teacher shared with student) → REVOKED (teacher deleted share)
- **Access attempt**:
  - SUCCESS (query executed, data returned) or DENIED (RLS policy blocked)

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `users` | User account with email, password hash, role, workspace_id |
| `sessions` | Active user sessions with user_id, created_at, last_activity, expires_at |
| `permissions` | Explicit permissions (teacher shares with student); grantor_id, grantee_id, resource_id, resource_type |
| `workspace_members` | Users belonging to workspace (single workspace per user initially, but structure ready for multi-workspace) |
| `audit_logs` | Immutable log of access attempts, data changes, permission changes |

### Data inputs

- Login credentials (email, password)
- Permission grant request (teacher shares with student)
- Permission revocation request (teacher removes share)
- Admin access request (support needs to view customer data)

### Data outputs

- Authenticated session (with user_id and role)
- Query results filtered by RLS policy
- Audit log entry
- Permission granted/revoked

### Schema / backend implications

- `users` table with columns: id, email, password_hash, name, role, workspace_id, created_at, deleted_at
- `sessions` table with columns: id, user_id, created_at, last_activity, expires_at, revoked_at
- `permissions` table with columns: id, grantor_id, grantee_id, resource_type, resource_id, permission_type (read, write, delete), created_at, revoked_at
- RLS policies on assessments, submissions, marks, feedback tables
- Unique constraint on sessions.user_id (one active session per user)
- Index on permissions (grantor_id, grantee_id) for fast lookup

### Permissions / access rules

**TEACHER role**:
- Read: own assessments, own submissions, own workspace data
- Write: own assessments, own marks, own feedback
- Delete: own assessments (soft delete)
- Share: can grant read access to students
- Cannot: access other teachers' data, edit student data

**STUDENT role**:
- Read: own submissions, shared feedback
- Write: cannot write anything (read-only)
- Delete: cannot delete anything
- Cannot: view other students' data, access assessments they're not enrolled in

**ADMIN role** (Marking.ai employees):
- Read: all data in any workspace
- Write: limited to specific fields (resetting passwords, moderation)
- Delete: cannot soft-delete customer data without approval
- Audit: all access logged

**Anonymous** (via share link):
- Read: only shared feedback explicitly linked to share token
- Write: cannot write anything

### Privacy / security considerations

- Passwords hashed (bcrypt or Supabase Auth default)
- Sessions are server-side; tokens cannot be forged
- RLS policies prevent database-level bypass
- Admin access is audited (who accessed what, when)
- Soft deletes preserve data but hide from non-owners
- Share links are time-limited (optional expiry)
- Email addresses used for login; not exposed to other users
- Student names visible only to their teacher and themselves

## 9. Edge cases and failure modes

- **Teacher tries to access another teacher's assessment**: RLS policy blocks query; 403 Forbidden returned
- **Student tries to access another student's submission**: RLS policy blocks query; student sees 403
- **Share link accessed after expiry**: Anonymous access denied; 403 Forbidden or redirect to login
- **Teacher revokes share while student is viewing**: Student's session remains active; can view cached data but cannot refresh
- **Admin accesses customer data**: Audit log entry created; access is tracked and reviewable
- **User session expires**: Next request gets 401 Unauthorized; user redirected to login
- **Concurrent login attempts**: Second login invalidates first session (single session per user)
- **RLS policy bug**: Policy allows unintended access; audit log reveals access; data is reviewable
- **Permission grants to deleted user**: Grant is revoked automatically when user is deleted
- **Workspace member removed**: User is deleted from workspace; cannot access workspace data anymore

## 10. Screen impact

### New screens required

None directly. Permissions are enforced at data layer; UI shows/hides based on permissions but no new screens.

### Existing screens impacted

- **Login screen**: Unchanged (handled by Supabase Auth)
- **Assessment list**: Only shows teacher's assessments (filtered by RLS)
- **Submission list**: Only shows student's submissions (filtered by RLS)
- **Admin console**: Shows access logs, permission management (if needed)

### New UI states introduced

- **403 Forbidden**: User tries to access data they don't have permission for
- **Shared access**: Student sees "Shared with you by Teacher Name" on feedback

### Screen briefs to create or update

Screen briefs for any feature that displays lists or details will note that RLS filters results.

## 11. Component implementation notes

### Middleware and utilities

- `lib/auth/getSession`: Retrieve current user session
- `lib/auth/requireAuth`: Middleware to protect routes (verify session, redirect to login)
- `lib/auth/checkPermission`: Check if user has permission for a resource
- `lib/auth/getRLSContext`: Get user context for RLS policies (user_id, workspace_id)
- `lib/permissions/grantPermission`: Create permission entry
- `lib/permissions/revokePermission`: Delete permission entry

### Database helpers

- `lib/db/withRLS`: Wrapper to execute query with RLS policy applied
- `lib/db/logAccess`: Log access attempt to audit_logs

### Hooks

- `useAuth`: Get current user and session
- `useCheckPermission`: Check if user can access resource
- `usePermissions`: Get user's permissions for a resource

### Likely reusable patterns

- **Permission check**: Function to verify user has permission before returning data
- **RLS policy template**: SQL template for common permission patterns
- **Audit logging**: Wrapper to log data access
- **Session management**: Utilities for creating, validating, expiring sessions

## 12. Observability and supportability

### Logging / monitoring needs

- Successful logins logged (user_id, timestamp, IP)
- Failed login attempts logged (email, reason, timestamp, IP)
- RLS policy denials logged (user_id, table, record_id, timestamp)
- Permission grants/revocations logged (grantor, grantee, resource, timestamp)
- Admin access logged (admin_id, customer_id, resource, action, timestamp)
- Session timeout logged (user_id, last_activity, timeout_date)
- Session invalidation (logout) logged

### Support / admin considerations

- Admin access log viewer: filter by user, resource, date, action
- Permission audit: see who shared what with whom
- Session management: view active sessions, force logout if needed
- User suspension: admin can suspend account (prevent login)
- Password reset: support can reset user password without knowing current password

### Audit trail requirements

- Audit logs for all data access (RLS policy evaluations)
- Audit logs for all permission changes (grants, revocations)
- Audit logs for all admin access (with reason, if provided)
- Audit logs retained indefinitely (or per compliance policy)
- Audit logs are immutable (append-only, no edits or deletes)

## 13. Acceptance criteria

1. User must authenticate (login) before accessing any data; unauthenticated requests return 401 Unauthorized.

2. RLS policies enforce that teachers can only access their own assessments and submissions for their assessments; direct SQL queries respect RLS.

3. Students can only view their own submissions and feedback that has been explicitly shared with them; students cannot view other students' work.

4. Teachers can share feedback with students by creating a permission entry; student gains read access; revocation immediately blocks access.

5. Marking.ai employees with ADMIN role can read any customer's data; all admin access is logged to audit_logs with timestamp and reason.

6. Sessions expire after 30 days of inactivity; expired sessions are invalid and user is redirected to login.

7. User can logout; session is revoked; subsequent requests with that session token return 401.

8. Permission checks happen at database level (RLS) and application level; fail-safe (deny access if permission is unclear).

9. Audit logs record all access attempts (success and denial) with user, resource, action, timestamp; logs are immutable.

10. Error messages do not leak information (do not reveal if resource exists, just "access denied").

## 14. QA scenarios

### Happy path

- Teacher logs in; session is created
- Teacher queries own assessments; RLS returns only their assessments
- Teacher shares feedback with student; permission entry created
- Student logs in; queries own submissions; RLS returns submissions they own
- Student queries shared feedback; RLS permits access (permission entry exists)
- Audit log shows both access attempts
- Teacher revokes share; permission is deleted
- Student tries to query same feedback; RLS denies access (permission gone)

### Edge cases

- Student tries to query another student's submission; RLS blocks query; student sees 403
- Student tries to guess submission ID and access directly; RLS blocks by submission_id filter
- Teacher tries to access assessments in another workspace; RLS blocks (workspace_id mismatch)
- Admin accesses customer data to investigate bug; all access logged with audit trail
- User session expires after 30 days; next request returns 401; user is redirected to login
- Concurrent login attempts: first session is revoked, second session is valid

### Permission / security checks

- Permissions checked at DB level (RLS) and application level (double-check)
- Admin access is logged and auditable
- Error messages don't reveal if resource exists (always "access denied")
- Share links are time-limited (optional expiry enforced)
- Sessions are server-side (cannot be forged or modified)

### Failure / recovery checks

- User tries to access deleted assessment; RLS blocks soft-deleted records by default
- User tries to access permission that was revoked; RLS re-evaluates, deny access
- Admin makes mistake and edits customer data; audit log shows what changed and when
- Database RLS policy has bug; audit log still shows attempted access (can be reviewed)

## 15. Open questions

- **Workspace assignment**: How are users assigned to workspaces? For V1, one workspace per user; multi-workspace assignment process separate.
- **Student enrollment**: How do students become enrolled in assessments? Assuming upload, or teacher adds roster; enrollment mechanism separate.
- **Role flexibility**: Can a user have multiple roles (teacher and student)? Assuming single role; role switching added later if needed.
- **Parent access**: Can parents view student feedback? Out of scope for V1; added as separate role later.
- **Delegation**: Can teacher delegate marking to another teacher? Out of scope for V1; workspace/team features separate.
- **Time-limited shares**: Should share links expire automatically? Assuming no expiry initially; optional expiry added later.
- **Granular permissions**: Should there be separate read/write/delete permissions? Assuming coarse-grained for V1; granular added later.
- **API key support**: Should service accounts have API keys? Out of scope for V1; API auth separate.
- **Audit log retention**: How long are audit logs retained? Assuming indefinitely; retention policy separate.
- **RLS performance**: Will RLS policies slow down queries? Assuming acceptable; query optimisation separate.

## 16. Final implementation brief

**Objective**: Implement a role-based access control system with database-level enforcement that ensures data isolation, respects permissions, is auditable for compliance, and supports single-teacher use today while being extensible for workspace/school features tomorrow.

**Core deliverables**:

1. User roles (TEACHER, STUDENT, ADMIN) with clear permission definitions
2. Row-level security (RLS) policies on all core tables (assessments, submissions, marks, feedback)
3. Permissions table for explicit sharing (teacher shares with student)
4. Session management (login, logout, expiry)
5. Audit logging (access attempts, permission changes, admin access)
6. Permission checking utilities (application-level checks as safety net)
7. Admin interface for permissions management and access logs
8. Documentation of permission model, RLS policies, and audit trail

**Success criteria**: Data is isolated by user (students cannot see other students' work), sharing is explicit and revocable, admin access is auditable, compliance requirements are met, and architecture supports future workspace/school features.

---

**Stage**: Platform Foundations (Stage 1)
**Timeline**: Baseline for all V3 work
**Dependencies**: Core data model (users, permissions, audit_logs tables), Environment architecture (authentication)
**Owned by**: Marking.ai Product team with security/compliance review

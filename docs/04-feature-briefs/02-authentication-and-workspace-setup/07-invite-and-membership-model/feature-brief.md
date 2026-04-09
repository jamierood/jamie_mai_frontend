# Feature Brief

## 1\. Feature metadata

| Item | Value |
| :---- | :---- |
| Feature name | Invite and Membership Model |
| Parent stage | Stage 2: Authentication and Workspace Setup |
| Sub-stage | 07-invite-and-membership-model |
| Status | Draft |
| Priority | Low |
| Owner | Marking.ai Product |

## 2\. Overview

### What is this feature?

The data model and foundational structure for how users join workspaces. This covers:

- **Membership data model** (workspace\_members table, role assignment)  
- **Invite model** (how users are invited to workspaces in Phase 2\)  
- **Invite tokens** (time-limited, single-use invite links)  
- **Accept invite flow** (user signs up or signs in, then joins workspace)  
- **Membership lifecycle** (join, leave, remove, role change)  
- **Membership state** (PENDING\_INVITE, JOINED, LEFT, REMOVED)  
- **Role-based permissions** (OWNER, MEMBER, VIEWER)

### Why are we building it?

In V1, users have personal workspaces (single-user). In Phase 2, schools can create shared workspaces. Phase 2 needs:

- Clear way to invite teachers to school workspace (email invite, accept link)  
- Clear way to manage who's in workspace and what they can do  
- Simple membership lifecycle (join, leave, remove)

Building the data model in V1 (even if no UI) means Phase 2 can build invite/membership management without major refactoring.

### Primary user

School administrators (Phase 2\) who invite teachers to workspace and manage members.

### Secondary users

- Teachers who are invited to school workspace (Phase 2\)  
- System (enforcing permissions based on membership)

## 3\. Problem to solve

### User problem (Phase 2\)

- School admin wants to invite teachers to shared workspace (should be simple, not error-prone)  
- Teacher receives email invite, clicks link, joins workspace (should work for new and existing users)  
- Admin wants to remove teacher from workspace (should remove access cleanly)  
- Admin wants to change teacher's role (MEMBER → VIEWER) (should update permissions)  
- Teacher wants to see which workspaces they belong to (should be clear)

### User outcome (Phase 2\)

- Admin sends invite link via email; teacher receives it within 2 seconds  
- Teacher who is new clicks link, signs up, then joins workspace (seamless)  
- Teacher who exists clicks link, signs in, then joins workspace (seamless)  
- After joining, teacher can immediately see shared assessments (no delay)  
- Admin can remove teacher from workspace; teacher no longer sees assessments  
- Admin can view all workspace members and their roles  
- Teacher can see all workspaces they belong to

### Business / product outcome

- Schools can collaborate using Marking.ai (enables school feature in Phase 2\)  
- Membership is clearly tracked and auditable  
- Permissions are granular and role-based (can add more roles later)  
- Product scales to support school-wide usage

## 4\. Product context

### Where this sits in the workflow (Phase 2+)

Membership model enables school workspace:

```
Admin creates school workspace → Admin invites teachers (email) → Teacher receives invite → Teacher signs up or signs in → Teacher joins workspace → Teacher sees assessments
```

In V1, no invite flow exists (single personal workspace, user is auto-member). Membership model is defined but no UI.

### Dependencies

- **Workspace model** (Phase 1): Workspace table, types (PERSONAL, SCHOOL, DISTRICT)  
- **User table**: User records must exist for school admin to invite  
- **Email system**: Sends invite links

### Related product areas

- **Workspace**: Invites are workspace-scoped  
- **Permissions**: Membership role determines access to assessments  
- **Settings**: Admin settings to manage workspace members (Phase 2\)  
- **Notifications**: Invite email notifications

## 5\. Scope

### In scope (V1 data model only)

- **Membership data model** (workspace\_members table, fields, constraints)  
- **Invite data model** (invites table, token, expiry, state)  
- **Role enum definition** (OWNER, MEMBER, VIEWER)  
- **Membership state enum** (PENDING\_INVITE, JOINED, LEFT, REMOVED)  
- **Data schema for invites** (email, token, workspace\_id, created\_by, expires\_at, used\_at)  
- **RLS policies** (draft, not enforced in V1; ready for Phase 2\)

### Out of scope (Phase 2\)

- **Invite UI** (no admin interface to send invites in V1)  
- **Invite email** (template ready, but no sending in V1)  
- **Accept invite flow** (user clicks link → joins workspace) (Phase 2\)  
- **Membership management UI** (view members, remove, change role) (Phase 2\)  
- **Invite resend** (admin can resend expired invite) (Phase 2\)  
- **Bulk invites** (CSV upload of teachers) (Phase 2+)

### V1 product decisions

- Membership table is created (workspace\_members) but no invite table yet (defer to Phase 2\)  
- In V1, only personal workspace exists; user is auto-OWNER of their workspace  
- No invite UI in V1 (schema only)  
- No invite emails in V1 (schema ready)  
- Roles (OWNER, MEMBER, VIEWER) are defined but only OWNER is used in V1  
- RLS policies are drafted but not enforced in V1 (prepared for Phase 2\)

## 6\. User stories (Phase 2+)

- As a school admin, I can generate invite link for teacher and send via email  
- As a new teacher, I receive invite email and click link to sign up and join workspace  
- As an existing teacher, I receive invite email and click link to sign in and join workspace  
- As a teacher, I can see all workspaces I belong to and my role in each  
- As a school admin, I can view all members of workspace and their roles  
- As a school admin, I can remove teacher from workspace; teacher loses access  
- As a school admin, I can change teacher's role (MEMBER → VIEWER); permissions update  
- As a teacher, I cannot access workspace data if I've been removed  
- As the system, I enforce workspace membership and role-based permissions

## 7\. Functional requirements (Phase 2+ implementation)

### Core behaviour (Phase 2, not V1)

- **Generate invite link**: Admin clicks "Invite teacher" in workspace settings; selects role (MEMBER or VIEWER); enters teacher's email; system generates time-limited invite link (valid 7 days)  
- **Send invite email**: Email sent to teacher with invite link, workspace name, admin's name; link points to `/accept-invite?token=...`  
- **Accept invite (new user)**: Teacher clicks link; if not signed in, redirected to sign-up; after sign-up, user is automatically added to workspace with assigned role  
- **Accept invite (existing user)**: Teacher clicks link; if signed in, user is immediately added to workspace; if not signed in, redirected to sign-in, then added after authentication  
- **Membership created**: workspace\_members record created with user\_id, workspace\_id, role, joined\_at; state \= JOINED  
- **Remove member**: Admin clicks "Remove" on member; membership is deleted (or soft-deleted with removal timestamp); user can no longer access workspace data  
- **Change role**: Admin clicks "Change role" on member; role is updated (MEMBER ↔ VIEWER); permissions change immediately  
- **View members**: Admin can see list of workspace members with email, role, joined\_at, last\_activity  
- **Resend invite**: Admin can resend expired invite link (generates new token, sends new email)

### Rules and constraints (Phase 2\)

- Invite link is valid for 7 days (secure, but user-friendly)  
- Invite token is single-use (burns after acceptance)  
- Admin is OWNER of school workspace; can manage members  
- MEMBER can create assessments, mark submissions, upload files  
- VIEWER can view assessments and marks (read-only)  
- User can be member of multiple workspaces (personal \+ school)  
- Workspace membership is enforced at database level (RLS)  
- Admin cannot remove themselves from workspace (prevent locking out)

### Status / lifecycle behaviour (Phase 2\)

- **Invite state**:  
  - PENDING (invite sent, not yet accepted) → JOINED (user accepted and is now member) or EXPIRED (invite link expired, must request new)  
  - PENDING \+ 7 days \= EXPIRED (automatic)  
- **Membership state**:  
  - JOINED (user is active member) → LEFT (user left workspace) or REMOVED (admin removed) → access denied  
- **User in workspace**:  
  - NOT\_MEMBER (no membership) → PENDING\_INVITE (invite sent) → MEMBER (accepted invite, joined) → REMOVED (admin removed, no access)

## 8\. Data and system implications

### Core entities involved

| Entity | Purpose |
| :---- | :---- |
| `workspace_members` | workspace\_id, user\_id, role (OWNER, MEMBER, VIEWER), joined\_at, left\_at (nullable), removed\_at (nullable) |
| `invites` (Phase 2\) | workspace\_id, email, token, role, created\_by, created\_at, expires\_at, used\_at (nullable) |

### Data inputs (Phase 2\)

- Admin email, workspace\_id, teacher email, role (MEMBER or VIEWER)  
- Invite token from email link  
- User authentication (sign-in or sign-up)

### Data outputs (Phase 2\)

- Invite record created with time-limited token  
- Invite email sent to teacher  
- workspace\_members record created after acceptance  
- Role-based access updated

### Schema / backend implications

- `workspace_members` table: workspace\_id (UUID, FK), user\_id (UUID, FK), role (enum: OWNER, MEMBER, VIEWER), joined\_at (timestamp), left\_at (timestamp, nullable), removed\_at (timestamp, nullable), primary key (workspace\_id, user\_id)  
- `invites` table (Phase 2): invite\_id (UUID, PK), workspace\_id (UUID, FK), email (varchar 255), token (varchar 255, unique), role (enum: MEMBER, VIEWER), created\_by (UUID, FK to users), created\_at (timestamp), expires\_at (timestamp), used\_at (timestamp, nullable), updated\_at  
- Unique constraint on invites: (workspace\_id, email) \- only one pending invite per email per workspace  
- Indexes: workspace\_id, email, token (for quick lookup)  
- RLS policies: Users can see workspaces they are members of; admins can manage members

### Permissions / access rules

- **OWNER**: Can invite members, remove members, change roles, delete workspace, edit settings  
- **MEMBER**: Can create assessments, mark submissions, upload files, leave workspace  
- **VIEWER**: Can view assessments and marks (read-only), leave workspace  
- **Non-member**: Cannot see workspace data (RLS enforced)

### Privacy / security considerations

- Invite links are time-limited (7 days, secure)  
- Invite tokens are unique and single-use (cannot reuse)  
- Invite email contains only necessary info (workspace name, admin name, link)  
- Invite token is not exposed in logs or error messages  
- User email is matched to existing account or new sign-up (prevents email impersonation)  
- Removed members lose access immediately (no residual permissions)

## 9\. Edge cases and failure modes (Phase 2\)

- **Teacher email does not exist**: Invite is sent; if teacher hasn't signed up, link takes them to sign-up with email pre-filled  
- **Teacher is already member**: Admin cannot send another invite (check prevents duplicate)  
- **Invite link expired** (\> 7 days): User clicks link, sees message "Invite has expired"; admin can resend  
- **Invite link already used**: User clicks link second time, sees message "This invite has already been used"; can sign in to access workspace if joined  
- **Admin removes themselves**: Prevent deletion (error shown); admin must assign another OWNER first  
- **User already has school workspace invite \+ personal workspace**: Can accept invite; will be member of both  
- **School workspace is deleted** (future): Memberships are cleaned up; users lose access  
- **Database offline when accepting invite**: User sees error; invite is marked PENDING, link can be retried

## 10\. Screen impact (Phase 2\)

### New screens required

- **Workspace members page** (Phase 2, in workspace settings): List of members, roles, joined\_at, remove button, change role button  
- **Invite member modal** (Phase 2): Form to enter teacher email, select role, send invite  
- **Accept invite page** (`/accept-invite?token=...`) (Phase 2): Confirm workspace, show role, button to accept and join

### Existing screens impacted

- **Settings page** (Phase 2): Add workspace members section  
- **Workspace switcher** (Phase 2): Show all workspaces user is member of

### New UI states introduced

- Invite pending state (waiting for teacher to accept)  
- Member list with roles  
- Accept invite confirmation state

### Screen briefs to create or update (Phase 2\)

- Screen brief: `13-workspace-and-collaboration-screens/XX-workspace-members.md`  
- Screen brief: `13-workspace-and-collaboration-screens/XX-invite-member.md`  
- Screen brief: `13-workspace-and-collaboration-screens/XX-accept-invite.md`

## 11\. Component implementation notes (Phase 2\)

Membership and invite are primarily data model and backend enforcement. Minimal UI in V1.

### Components (Phase 2\)

- `WorkspaceMembersList`: Table of members with roles, remove/change role actions  
- `InviteMemberModal`: Form to invite teacher, email \+ role fields  
- `AcceptInvitePanel`: Confirmation screen when clicking invite link  
- `RoleSelector`: Dropdown to select/change role (MEMBER, VIEWER)

### Utilities (Phase 2\)

- `lib/invites/generate-invite-token.ts`: Create invite record, generate secure token  
- `lib/invites/send-invite-email.ts`: Send invite email with link  
- `lib/invites/accept-invite.ts`: Verify token, create membership, update state  
- `lib/permissions/check-workspace-permission.ts`: Verify user role for operation

### Hooks (Phase 2\)

- `useWorkspaceMembers`: Get members of current workspace  
- `useInviteMember`: Send invite to teacher  
- `useAcceptInvite`: Accept invite flow (sign-up/sign-in \+ join)  
- `useWorkspaceRole`: Get current user's role in workspace

### Likely reusable patterns

- **Invite token generation and validation**: Used for other time-limited actions (password reset, etc.)  
- **Role-based access**: Reused for granular permissions across features  
- **Email notification**: Invite email pattern reused for other notifications

## 12\. Observability and supportability

### Logging / monitoring needs (Phase 2\)

- Invite created (workspace\_id, email, created\_by, token hash)  
- Invite email sent (success/failure)  
- Invite accepted (workspace\_id, email, user\_id, timestamp)  
- Invite expired (token not used within 7 days)  
- Member removed (workspace\_id, user\_id, removed\_by, timestamp)  
- Role changed (workspace\_id, user\_id, old\_role, new\_role, changed\_by, timestamp)  
- Invite resent (workspace\_id, email, new token)

### Support / admin considerations (Phase 2\)

- Admin dashboard shows pending invites (email, created\_at, expires\_at)  
- Admin dashboard shows workspace members (email, role, joined\_at, last\_activity)  
- Admin can view invite history (created, accepted, resent, expired)  
- Support can manually add user to workspace if invite fails  
- Support can extend invite expiry if teacher missed deadline  
- Alert if many invites are expiring (suggest resend)

### Audit trail requirements (Phase 2\)

- Invite created logged (workspace\_id, email, created\_by, timestamp)  
- Invite accepted logged (workspace\_id, email, user\_id, timestamp)  
- Invite expired logged (workspace\_id, email, token hash, timestamp)  
- Member removed logged (workspace\_id, user\_id, removed\_by, timestamp)  
- Role changed logged (workspace\_id, user\_id, old\_role, new\_role, changed\_by, timestamp)

## 13\. Acceptance criteria (Phase 2, when implemented)

1. Admin can generate invite link for teacher and email is sent within 2 seconds; link is valid for 7 days.  
     
2. Invite token is secure, unique, and single-use; expired or used invites show clear error message.  
     
3. New teacher can click invite link, sign up, and automatically join workspace with assigned role.  
     
4. Existing teacher can click invite link, sign in, and automatically join workspace with assigned role.  
     
5. Admin can view workspace members list with email, role, joined\_at, and removal option.  
     
6. Admin can change member's role (MEMBER ↔ VIEWER); permissions update immediately.  
     
7. Admin can remove member from workspace; member loses access to workspace data.  
     
8. Teacher can see all workspaces they belong to and their role in each workspace.  
     
9. User cannot access workspace data if not a member or if removed (enforced by RLS).  
     
10. Invite and membership events are logged and auditable (creation, acceptance, removal, role changes).

## 14\. QA scenarios (Phase 2\)

### Happy path

- School admin clicks "Invite member" in workspace settings  
- Enters teacher's email, selects role "MEMBER"  
- Clicks "Send invite"  
- Teacher receives email with invite link within 2 seconds  
- New teacher clicks link, signs up, is automatically added to workspace as MEMBER  
- Teacher can immediately see assessments in workspace  
- Admin can see new member in members list with role MEMBER

### Edge cases

- Teacher is already member: Admin sees error "Already a member of workspace"  
- Invite link clicked after 7 days: Shows "Invite has expired"; admin can resend  
- Existing teacher clicks invite link, is already signed in: Is immediately added to workspace  
- Admin changes member role from MEMBER to VIEWER: Permissions updated; member can no longer create assessments  
- Admin removes member: Member's assessment drafts may still exist (ownership question: is assessment deleted, or transferred, or remains orphaned?)

### Permission / security checks

- Non-admin cannot send invites (permission denied)  
- Member can only see workspace data (not other workspaces)  
- VIEWER cannot create assessments (read-only access enforced)  
- Invite token cannot be reused (second click rejected)  
- Removed member cannot access workspace (RLS enforced)

### Failure / recovery checks

- Email delivery fails: Admin is notified, can resend  
- Database offline when accepting invite: Error shown, link can be retried  
- User sign-up fails during invite acceptance: Invite remains PENDING, user can retry

## 15\. Open questions

- **Invite expiry**: Should invite expiry be 7 days or configurable by admin? Assuming 7 days fixed in V1; can make configurable in Phase 2\.  
- **Multiple invites to same email**: Can admin send multiple invites to same teacher before first is accepted? Assuming no (prevent duplicate invites); one active invite per email.  
- **Invite without account**: If teacher hasn't signed up, should we create placeholder account? Assuming no; teacher creates account via sign-up flow when accepting invite.  
- **Ownership transfer**: If OWNER leaves or is removed, who becomes new OWNER? Assuming cannot remove OWNER; must transfer ownership first.  
- **Role customisation**: Should schools be able to define custom roles beyond OWNER/MEMBER/VIEWER? Assuming no in V1; add if requested in Phase 2+.  
- **Bulk invites**: Should admin be able to upload CSV of teachers to invite? Assuming not in V1; add in Phase 2+ if needed.

## 16\. Final implementation brief

**Objective**: Define membership and invite data model that supports single-teacher V1 while enabling school workspace collaboration in Phase 2 without requiring schema refactoring.

**Core deliverables** (V1 data model):

1. workspace\_members table (workspace\_id, user\_id, role, joined\_at, left\_at, removed\_at)  
2. Role enum definition (OWNER, MEMBER, VIEWER) with clear permissions  
3. Membership state enum (PENDING\_INVITE, JOINED, LEFT, REMOVED)  
4. RLS policies (draft, documented, ready for Phase 2 enforcement)  
5. Support for future invites table (schema designed but not created in V1)  
6. Documentation of membership model and permission hierarchy  
7. Support tools to view and manage workspace memberships

**Core deliverables** (Phase 2 implementation):

1. Invites table (email, token, workspace\_id, role, expires\_at)  
2. Invite generation and email sending  
3. Accept invite flow (sign-up/sign-in \+ join workspace)  
4. Workspace members management UI (view, remove, change role)  
5. Invite resend (if expired)  
6. Role-based permission enforcement (RLS active)

**Success criteria** (V1): Data model is correct and scalable; single-teacher experience is unaffected. (Phase 2): Invites work reliably, membership is clear and auditable, role-based permissions are enforced, school collaboration is enabled.

---

**Stage**: Authentication and Workspace Setup (Stage 2\) **Timeline**: V1 data model (baseline); Phase 2 for UI and invite flow **Dependencies**: Workspace model (06), user table, database schema **Owned by**: Marking.ai Product team with database design review  

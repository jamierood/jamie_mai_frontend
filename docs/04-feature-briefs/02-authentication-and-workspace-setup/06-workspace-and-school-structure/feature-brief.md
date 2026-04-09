# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Workspace and School Structure |
| Parent stage | Stage 2: Authentication and Workspace Setup |
| Sub-stage | 06-workspace-and-school-structure |
| Status | Draft |
| Priority | Medium |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The data model and foundational structure for organising users into workspaces. This covers:

- **Workspace definition** (container for assessments, submissions, members)
- **Personal workspace** (created automatically for each user in V1)
- **School/organisation workspace** (structure ready for Phase 2, not built in V1)
- **Workspace roles and permissions** (OWNER, MEMBER, VIEWER roles defined, basic enforcement)
- **Workspace settings** (workspace name, description, member management)
- **Workspace switching** (if user has multiple workspaces in future)
- **Data isolation** (assessments and submissions are workspace-scoped)

### Why are we building it?

Marking.ai must work for:

1. **Single teacher** (V1): Uses personal workspace, may create multiple assessments for different classes
2. **Multiple teachers in school** (Phase 2): Share assessments, collaborate on marking, see shared student lists
3. **Districts with multiple schools** (Phase 3): Workspace hierarchy, role-based access

Building the right data model in V1 means Phase 2 and 3 can build without major refactoring. If V1 hard-codes single-user assumptions, future scaling becomes difficult.

### Primary user

Teachers (using personal workspace in V1, preparing for school workspaces in Phase 2).

### Secondary users

- School administrators (managing school workspace, permissions) (Phase 2)
- System (enforcing data isolation, permissions) (all phases)

## 3. Problem to solve

### User problem

- Single teacher needs simple, clear workspace (personal space for their assessments)
- Future: Multiple teachers in school need shared workspace (collaborate safely)
- Future: Teachers need to see only data they have access to (privacy)
- Product must not hard-code single-user assumptions (future scaling)

### User outcome

- Single teacher has clear personal workspace (no clutter, all their assessments)
- All features assume workspace context (assessments are in workspace, members are in workspace, etc.)
- Future: Teachers can easily switch between workspaces if they have access to multiple
- Future: School admins can manage members and permissions
- Data isolation is automatic (you cannot see another teacher's assessments unless shared)

### Business / product outcome

- Single-teacher V1 works smoothly without complexity
- Architecture is ready for school/multi-teacher phase without major refactoring
- Permissions model is clear and scalable (OWNER, MEMBER, VIEWER; more roles can be added)
- Data isolation is enforced consistently (reduces security risk)

## 4. Product context

### Where this sits in the workflow

Workspace is foundational to the entire app:

- **Every assessment belongs to a workspace** (user cannot create assessment without workspace)
- **Every submission belongs to assessment, which belongs to workspace**
- **User permissions are workspace-based** (user is OWNER, MEMBER, VIEWER of workspace)
- **Feature access is workspace-scoped** (user sees only assessments they have access to)

### Dependencies

- **User and profile setup**: User has personal workspace created during profile setup
- **Database schema**: Workspace table, workspace members table, assessments and submissions linked to workspace
- **Authentication**: Session must track current workspace context

### Related product areas

- **User profile bootstrap**: Personal workspace created here
- **Assessment creation**: Assessment is created within workspace context
- **Submission handling**: Submission is within assessment, within workspace
- **Permissions**: Workspace membership determines access to assessments and submissions
- **Sharing**: Shared assessments/submissions cross workspace boundaries (Phase 2+)

## 5. Scope

### In scope

- **Workspace data model**: Definition of workspace entity (name, type, owner, created_at)
- **Personal workspace**: Each user gets one personal workspace (created during profile setup)
- **Workspace membership**: Users can be OWNER, MEMBER, or VIEWER of workspace
- **Workspace settings**: Basic settings (name, description) editable by owner
- **Member management UI** (future, not V1): Placeholder in data model for Phase 2
- **Workspace isolation**: Assessments/submissions are scoped to workspace (RLS enforced)
- **Data model for school/organisation workspace**: Structure ready, but no school workspace creation UI in V1
- **Workspace type enum**: PERSONAL, SCHOOL, DISTRICT (ready for future phases)

### Out of scope

- **School workspace creation** (not available in V1; no UI to create school workspaces)
- **Admin role or permissions management UI** (no workspace admin features in V1)
- **Workspace hierarchy** (parent/child workspaces defer to Phase 3)
- **Workspace switching UI** (single workspace per user in V1, no switcher needed)
- **Custom roles** (only OWNER, MEMBER, VIEWER; custom roles defer to Phase 2+)
- **Workspace quota or limits** (no storage or assessment limits per workspace in V1)
- **Audit logging of workspace changes** (optional, can add later)
- **Workspace archival or deletion** (not supported in V1)

### V1 product decisions

- Every user gets one personal workspace, created automatically during profile setup
- User is OWNER of their personal workspace (can change settings, manage members)
- Workspace is required context (no feature works outside of workspace)
- Assessments/submissions inherit workspace context (enforced at database level via RLS)
- No school workspace creation in V1 (only personal workspaces available)
- Workspace name defaults to "{user_name}'s Workspace" (user can change later if desired)
- Roles: OWNER (full access, can manage members), MEMBER (can create assessments, mark submissions), VIEWER (read-only)
- In V1, single teacher has one personal workspace (no multi-workspace switching)
- Future school workspaces are defined in schema but no creation/management UI

## 6. User stories

- As a new teacher, a personal workspace is created automatically when I set up my profile
- As a teacher, my assessments are stored in my workspace (all in one place)
- As a teacher, I can see the workspace name (e.g., "Sarah Johnson's Workspace") in the app header
- As a teacher, I can change my workspace name in settings if I want to
- As a future school teacher, I will be able to be a member of multiple workspaces (school + personal)
- As a school admin (future), I will be able to create school workspaces and manage members
- As the system, I enforce data isolation (user can only see assessments in workspaces they belong to)
- As support, I can view which workspaces a user belongs to for debugging

## 7. Functional requirements

### Core behaviour

- **Personal workspace creation**: During profile setup (step 08-user-profile-bootstrap), personal workspace is created automatically:
  - workspace_name = "{user_name}'s Workspace" (e.g., "Sarah Johnson's Workspace")
  - workspace_type = PERSONAL
  - owner_id = user_id
  - created_at = now
- **Workspace membership**: User is added to their personal workspace with role = OWNER
  - workspace_members record created: user_id, workspace_id, role = OWNER, joined_at = now
- **Workspace context in session**: User's session includes current_workspace_id (their personal workspace in V1)
- **Workspace in app header**: App header shows current workspace name (allows user to see which workspace they're in)
- **Assessment creation**: When user creates assessment, assessment.workspace_id is set to current_workspace_id
- **Submission handling**: All submissions are scoped to their assessment's workspace
- **Permissions enforcement**: User can only view/edit assessments if they are member of workspace (enforced via RLS)
- **Workspace settings**: User (OWNER) can access workspace settings to:
  - View workspace name
  - Edit workspace name (optional in V1, can defer)
  - View workspace members (only in V1 for personal workspace = just themselves)
  - Future: Invite members, manage permissions (Phase 2)

### Rules and constraints

- Each user has exactly one personal workspace (enforced by unique (user_id, workspace_type) constraint)
- User cannot delete personal workspace (only school workspaces can be deleted in future)
- Workspace name is required (minimum 2 characters, maximum 200)
- Workspace type is enum: PERSONAL, SCHOOL, DISTRICT (only PERSONAL in V1)
- User role in workspace is one of: OWNER, MEMBER, VIEWER
  - OWNER: Can modify workspace, invite members, remove members, delete workspace (Phase 2)
  - MEMBER: Can create assessments, mark submissions, upload files
  - VIEWER: Can view assessments and marks (read-only) (Phase 2)
- In V1, single teacher has OWNER role in their personal workspace
- Workspace data is isolated at database level (RLS policies enforce)

### Status / lifecycle behaviour

- **Workspace creation**:
  - AUTO_CREATED (during profile setup) → ACTIVE (user can use immediately)
- **Workspace state**:
  - ACTIVE (user can create assessments, mark submissions) → ARCHIVED (future, disabled) → DELETED (future, soft delete)
- **Membership**:
  - JOINED (user added to workspace) → MEMBER or OWNER (role assigned) → REMOVED (future, if member removed from school workspace)

## 8. Data and system implications

### Core entities involved

| Entity | Purpose |
|--------|---------|
| `workspaces` | workspace_id, workspace_name, workspace_type (PERSONAL/SCHOOL/DISTRICT), owner_id, created_at, updated_at |
| `workspace_members` | workspace_id, user_id, role (OWNER/MEMBER/VIEWER), joined_at |
| `assessments` | Include workspace_id to scope assessments to workspace |
| `submissions` | Include workspace_id (inherited from assessment) to scope submissions to workspace |

### Data inputs

- User profile (name, ID) during workspace creation
- Workspace name (from user input, optional in V1)
- User ID for membership

### Data outputs

- Workspace record created
- Workspace membership record created
- Session data updated (current_workspace_id)
- Workspace name shown in UI

### Schema / backend implications

- `workspaces` table: workspace_id (UUID, primary key), workspace_name (varchar 200, not null), workspace_type (enum: PERSONAL, SCHOOL, DISTRICT, default PERSONAL), owner_id (UUID, foreign key to users, not null), created_at (timestamp), updated_at (timestamp)
- `workspace_members` table: workspace_id (UUID, foreign key), user_id (UUID, foreign key), role (enum: OWNER, MEMBER, VIEWER), joined_at (timestamp), primary key (workspace_id, user_id)
- Unique constraint: (owner_id, workspace_type = PERSONAL) to enforce one personal workspace per user
- Indexes on: owner_id, workspace_type, user_id
- RLS policies: Users can only see workspaces they are members of; Users can only see assessments/submissions in workspaces they belong to
- `assessments.workspace_id` (foreign key to workspaces)
- `submissions.workspace_id` (inherited from assessment for query efficiency, optional)

### Permissions / access rules

- **User (OWNER of personal workspace)**: Can view and edit workspace settings, create assessments, upload submissions, mark submissions
- **User (MEMBER of workspace)**: Can create assessments, upload submissions, mark submissions
- **User (VIEWER of workspace)**: Can view assessments and marks (read-only)
- **Admin**: Can view all workspaces and members (for support)
- **System (RLS)**: Enforces that user can only access data in workspaces they are members of

### Privacy / security considerations

- Workspace data is isolated (one user cannot see another's workspace or assessments)
- Workspace membership is enforced at database level (RLS policies)
- User role determines what operations are allowed (enforced in API and database)
- School workspace data (future) is isolated from personal workspace
- Workspace ID is never exposed in URLs (only used internally for routing and queries)

## 9. Edge cases and failure modes

- **Workspace creation fails during profile setup**: User profile is created, but workspace is not; support tool to manually create workspace
- **User tries to create assessment without workspace**: Should not happen (workspace created during profile); if it does, show error and create workspace
- **Workspace name contains special characters**: Accept valid characters (no URLs, phone numbers); reject dangerous characters
- **User's name is very long** (100+ chars): Workspace name is truncated to 200 chars
- **Multiple workspaces (Phase 2)**: User is member of personal and school workspace; current_workspace_id tracks which one they're using
- **User is removed from school workspace** (Phase 2): Membership record is deleted; user can no longer access that workspace's assessments
- **Workspace is archived or deleted** (Phase 2): Assessments are no longer accessible; user is notified

## 10. Screen impact

### New screens required

- **Workspace settings page** (in settings): Display workspace name, view members (V1 shows just self); future: add members, manage permissions (Phase 2)

### Existing screens impacted

- **App header**: Show current workspace name (e.g., "Sarah Johnson's Workspace")
- **Assessment list**: Filtered to show only assessments in current workspace
- **Submission list**: Filtered to show only submissions in assessments in current workspace
- **Settings page**: Add workspace settings section

### New UI states introduced

- Workspace name display in header
- Workspace settings panel
- Member list view (V1: single member = self)

### Screen briefs to create or update

- Screen brief: `03-onboarding-and-workspace-setup-screens/XX-workspace-settings.md`

## 11. Component implementation notes

Workspace is primarily data model and backend enforcement. Minimal UI in V1.

### Components

- `WorkspaceContext`: React context to track current workspace and user role
- `WorkspaceHeader`: Display workspace name in app header
- `WorkspaceSettings`: Workspace settings panel (name, members)
- `WorkspaceSwitcher`: (Phase 2) Component to switch between workspaces if user has multiple

### Utilities

- `lib/workspace/create-personal-workspace.ts`: Create personal workspace and membership during profile setup
- `lib/workspace/get-user-workspaces.ts`: Get all workspaces user belongs to
- `lib/workspace/get-workspace-members.ts`: Get members of workspace (Phase 2 for management)
- `lib/permissions/check-workspace-access.ts`: Verify user has access to workspace

### Hooks

- `useWorkspace`: Get current workspace and user's role in it
- `useUserWorkspaces`: Get all workspaces user belongs to (Phase 2)
- `useWorkspaceAccess`: Check if user has permission to perform action in workspace

### Likely reusable patterns

- **Context for scoped data**: Workspace context similar to how other nested contexts work (team, organisation)
- **Role-based access**: Reused across different resource types
- **Data isolation pattern**: Workspace isolation pattern reused for future multi-tenant features

## 12. Observability and supportability

### Logging / monitoring needs

- Workspace created (workspace_id, owner_id, workspace_type)
- User added to workspace (workspace_id, user_id, role)
- Workspace name updated (workspace_id, old name, new name)
- User's workspace context on each session (current_workspace_id)
- Assessment created with workspace_id

### Support / admin considerations

- Admin can view user's workspaces (name, type, role, members)
- Admin can view workspace members and their roles
- Support can manually create workspace if creation failed during profile setup
- Support can view which assessments are in which workspace (for debugging)

### Audit trail requirements

- Workspace creation logged (workspace_id, owner_id, timestamp)
- Workspace membership changes logged (user_id, workspace_id, role, timestamp)
- Workspace name changes logged (workspace_id, old name, new name, timestamp)

## 13. Acceptance criteria

1. During profile setup, a personal workspace is automatically created with user as OWNER; workspace name defaults to "{user_name}'s Workspace".

2. Workspace ID is stored in database and linked to all assessments/submissions created in that workspace.

3. User's session includes current_workspace_id; app header displays current workspace name.

4. RLS policies enforce that user can only see assessments and submissions in workspaces they are members of.

5. User (OWNER) can view workspace settings; can see workspace name and list of members (V1: just self).

6. Data model is structured to support school workspaces (Phase 2) and district workspaces (Phase 3) without major refactoring.

7. Workspace type enum (PERSONAL, SCHOOL, DISTRICT) is defined in schema; only PERSONAL is used in V1.

8. Role enum (OWNER, MEMBER, VIEWER) is defined; V1 only uses OWNER and MEMBER (VIEWER for Phase 2).

9. Workspace membership is enforced at database level; no queries can bypass workspace isolation (RLS).

10. Support and admin can view user's workspaces and members for debugging and support purposes.

## 14. QA scenarios

### Happy path

- New teacher completes profile setup
- Personal workspace "Sarah Johnson's Workspace" is created
- Teacher is OWNER of workspace
- Teacher signs in, sees workspace name in app header
- Teacher creates assessment; assessment is linked to personal workspace
- Teacher uploads submission; submission is linked to assessment (and indirectly to workspace)
- Teacher marks submission; all data is scoped to workspace
- Teacher accesses settings, sees workspace name and settings option

### Edge cases

- Teacher's name is very long (100+ chars): workspace name is truncated to 200 chars
- Teacher wants to change workspace name: Can edit in settings (if feature added in V1)
- Workspace creation fails during profile setup: User profile exists without workspace; support creates workspace manually
- Teacher tries to query another teacher's assessments: RLS policy blocks access; user sees empty list

### Permission / security checks

- User can only see assessments in workspaces they belong to
- User cannot see school workspace data (only personal in V1)
- OWNER role can change workspace settings
- MEMBER role can create assessments but not change workspace name

### Failure / recovery checks

- Workspace creation fails: error shown; user can retry or contact support
- RLS policy is misconfigured: queries fail; support alerts triggered; data isolation broken (critical bug)

## 15. Open questions

- **Workspace renaming in V1**: Should user be able to rename personal workspace, or is default name sufficient? Assuming default name is OK for V1; add renaming in Phase 2 if users request.
- **Workspace description**: Should workspace have description field (optional)? Assuming no in V1; can add in Phase 2.
- **Default workspace selection**: If user has multiple workspaces (Phase 2), which one should be default? Assuming user's last-used workspace; can make configurable later.
- **Workspace archival**: Should user be able to archive old workspace instead of deleting? Assuming no in V1; add if compliance or data retention requires.
- **Workspace invitations**: How should users be invited to school workspace (Phase 2)? Assuming email invite link; implementation details deferred.

## 16. Final implementation brief

**Objective**: Establish workspace data model and automatic personal workspace creation, enabling single-teacher V1 to work smoothly while keeping architecture ready for school/multi-workspace scaling.

**Core deliverables**:

1. Workspace data model (workspace table, workspace_members junction)
2. Personal workspace auto-creation during profile setup
3. Workspace membership tracking (role-based: OWNER, MEMBER, VIEWER)
4. Data isolation enforcement via RLS (users see only their workspace data)
5. Workspace context in session (current_workspace_id)
6. Workspace display in app header (shows user's current workspace)
7. Workspace settings page (view workspace details, members)
8. Support tools (view user's workspaces, manage workspace membership)
9. Data model ready for school/district workspaces (Phase 2+)
10. Documentation of workspace architecture and isolation

**Success criteria**: Personal workspace is created reliably, data isolation is enforced, workspace model is ready for future school/multi-workspace features, and single-teacher experience is seamless.

---

**Stage**: Authentication and Workspace Setup (Stage 2)
**Timeline**: Baseline for V3; foundational
**Dependencies**: User profile setup, database schema, RLS policies
**Owned by**: Marking.ai Product team with infrastructure and security review

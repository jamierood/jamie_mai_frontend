# Team & Workspace Billing Groundwork

## Metadata

| Item | Detail |
|------|--------|
| **Feature** | Data Model and Architecture for Future Team/Workspace Billing |
| **Priority** | Low |
| **Status** | Baseline (V1: Design only, no UI implementation) |
| **Owner** | Product, Engineering (Architecture) |
| **Affects** | Subscription Model, Data schema, Entitlement logic, Workspace architecture |
| **Dependencies** | Individual user billing (V1 complete first) |
| **Key Components** | Workspace table, Workspace subscriptions, Workspace roles, Billing aggregation |

---

## Overview

Marking.ai V3 is built for individual teachers in V1, but the architecture must be ready for **team/workspace billing** in V2+. A school or education trust should be able to:

- Create a workspace and invite multiple teachers.
- Manage a single subscription at the workspace level (e.g., "School Plan for 50 teachers").
- Track per-teacher usage against workspace-level limits.
- Assign roles (admin, teacher, viewer) with appropriate permissions.
- Centralize billing and invoicing.
- Granularly control feature access at the workspace level.

**V1 implementation scope** — Design the data model and permission logic; do not build the UI or workflow. V1 continues to use individual user subscriptions only.

**V2 scope** — Build the UI, workspace creation, teacher invitations, workspace admin dashboard, and billing aggregation.

---

## Product Principles

1. **Zero breaking changes from V1** — A teacher's individual billing should continue to work as-is. Workspace billing is additive, not a replacement.
2. **Workspace admin simplicity** — Managing a school workspace should be simpler than managing 100 individual subscriptions.
3. **Fair per-teacher limits** — Even within a workspace, per-teacher limits (e.g., per-teacher storage) should be trackable and enforceable.
4. **Gradual adoption** — Schools should be able to start with individual teacher subscriptions and migrate to workspace billing later.
5. **Audit and compliance** — Workspace billing should support per-teacher usage tracking, invoicing, and audit trails for educational compliance.

---

## Current State (V1)

### User Billing Model

Today, billing is **individual and user-centric**:

- One user = one subscription.
- One subscription = one plan (Free, Starter, Professional, School).
- Usage is tracked per user.
- Invoices are sent to the user (teacher's email).

**Tables involved**

```
users → (auth.users)
subscriptions → (user_id, plan_id, status, ...)
usage → (user_id, submissions_marked, ...)
```

### No Workspace or Organization Concept

- Teachers cannot invite other teachers.
- There is no multi-user account or shared workspace.
- All data (submissions, marking guides, marks, exports) is private to the user.

---

## Future State (V2+): Workspace Billing Model

### Workspace Concept

A **workspace** is a shared account for a school, education trust, department, or group of teachers:

- One workspace = multiple invited teachers (members).
- One workspace = one workspace-level subscription (e.g., "School Plan").
- Workspace members have roles: **owner** (admin), **manager**, **teacher**, or **viewer**.
- Usage is aggregated per workspace and enforced at the workspace level.
- Invoices are sent to the workspace owner or a designated billing contact.

### Data Model

#### Workspaces Table

```sql
CREATE TABLE workspaces (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,        -- e.g., "Newbury High School"
  slug VARCHAR(255) UNIQUE,          -- e.g., "newbury-high"

  -- Owner (the user who created the workspace)
  owner_id UUID NOT NULL REFERENCES auth.users(id),

  -- Billing contact (email for invoices; defaults to owner)
  billing_contact_email VARCHAR(255),

  -- Workspace settings
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Workspace Members Table

```sql
CREATE TABLE workspace_members (
  id UUID PRIMARY KEY,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Role
  role 'owner' | 'manager' | 'teacher' | 'viewer' NOT NULL,

  -- Invitation state
  status 'invited' | 'active' | 'removed' NOT NULL,
  invited_at TIMESTAMP DEFAULT NOW(),
  joined_at TIMESTAMP,
  removed_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  UNIQUE (workspace_id, user_id)
);
```

**Roles and permissions** (to be detailed in a future RBAC spec):

| Role | Invite members | Edit marks | View all marks | Manage billing | View invoices |
|------|---|---|---|---|---|
| Owner | ✓ | ✓ | ✓ | ✓ | ✓ |
| Manager | ✓ | ✓ | ✓ | — | ✓ |
| Teacher | — | ✓ | (own class) | — | — |
| Viewer | — | — | (own class) | — | — |

#### Workspace Subscriptions Table

```sql
CREATE TABLE workspace_subscriptions (
  id UUID PRIMARY KEY,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES plans(id),

  -- Stripe
  stripe_subscription_id VARCHAR(255) UNIQUE NOT NULL,
  stripe_customer_id VARCHAR(255) NOT NULL,

  -- Billing cycle
  billing_cycle 'monthly' | 'annual' NOT NULL,
  current_period_start DATE NOT NULL,
  current_period_end DATE NOT NULL,

  -- Status
  status 'active' | 'cancelled' | 'past_due' NOT NULL,
  cancelled_at TIMESTAMP,

  -- Number of seats (future feature: per-member pricing)
  seats_included INT DEFAULT 1,      -- how many members can mark?
  seats_used INT DEFAULT 0,          -- how many members are using marks?

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Note**: `seats` is reserved for future per-teacher pricing models; it is not used in V2 baseline.

#### Workspace Usage Table

```sql
CREATE TABLE workspace_usage (
  id UUID PRIMARY KEY,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  -- Billing period (aligned with workspace subscription)
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,

  -- Aggregated counts
  submissions_marked INT DEFAULT 0,           -- sum of all members' submissions
  storage_used_bytes BIGINT DEFAULT 0,        -- sum of all members' storage

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  UNIQUE (workspace_id, period_start, period_end)
);
```

#### Per-Member Usage Within Workspace

To support per-teacher limits (optional in V2; useful for later), a separate table tracks per-member usage:

```sql
CREATE TABLE workspace_member_usage (
  id UUID PRIMARY KEY,
  workspace_id UUID NOT NULL REFERENCES workspaces(id),
  user_id UUID NOT NULL REFERENCES auth.users(id),

  -- Billing period
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,

  -- Per-member counts
  submissions_marked INT DEFAULT 0,
  storage_used_bytes BIGINT DEFAULT 0,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  UNIQUE (workspace_id, user_id, period_start, period_end)
);
```

### Workspace User Context

When a user is logged in, they must specify or select an active workspace context:

- A user may belong to multiple workspaces (e.g., teach in two schools).
- When a teacher logs in, they select their active workspace.
- All subsequent actions (uploads, marks, views) are scoped to that workspace.
- A teacher can switch workspaces within the same session.

**Session/context model**

```typescript
interface UserContext {
  userId: UUID;
  workspaceId: UUID | null;  // null = personal workspace (V1 mode)
  role: 'owner' | 'manager' | 'teacher' | 'viewer';
}
```

---

## Entitlement and Usage in Workspace Context

### Submission Limits

In a workspace:

- Workspace-level limit: "This workspace has 500 submissions per month" (Professional plan).
- Per-teacher limit (optional): "Each teacher can mark up to 100 submissions per month."

**Enforcement logic**

```
if workspace_plan.shared_limit:
  can_mark = workspace_usage.submissions_marked < workspace_plan.submissions_per_month
else:
  can_mark = per_member_usage.submissions_marked < per_member_limit
```

### Storage Limits

Similarly:

- Workspace-level storage: "25 GB total."
- Per-member storage (optional): "Each teacher gets 2 GB; the team shares the remaining 15 GB."

### Feature Access

Features are gated at the workspace plan level:

- A workspace on Professional plan has access to analytics and batch marking.
- All teachers in the workspace inherit those features.
- A teacher in a Free workspace cannot access Professional-only features.

---

## Billing and Invoicing

### Workspace-Level Invoicing

Invoices are issued to the **workspace**, not individual members:

- Stripe Customer is created at the workspace level (not per-user).
- Invoices are sent to the billing contact email (owner by default).
- Invoice shows:
  - Workspace name.
  - Plan and limits.
  - Member count (if seat-based pricing in future).
  - Usage for the period (aggregate and per-member breakdown optional).

### Transition from Individual to Workspace Billing

When a school migrates from individual teacher billing to workspace billing:

1. **V1 state** — Teachers A, B, C each have their own Starter subscriptions.
2. **V2 migration** — Admin creates a workspace and invites Teachers A, B, C.
3. **Billing change** — The workspace is assigned a School plan. Individual subscriptions are cancelled (teachers are refunded pro-rata).
4. **New state** — Workspace has a single School subscription; all three teachers' usage is aggregated and enforced at the workspace level.

This is a **data migration and UX workflow**; it is not automated in V1. It requires explicit teacher consent and manual admin action.

---

## Backward Compatibility (V1 Stability)

### Personal Workspace

To avoid breaking V1 users, every user has an implicit **personal workspace**:

```sql
-- When a user signs up, auto-create a personal workspace
INSERT INTO workspaces (name, owner_id, slug)
VALUES ('{user_name}\'s workspace', {user_id}, {slug});

-- And add them as the owner
INSERT INTO workspace_members (workspace_id, user_id, role, status)
VALUES ({workspace_id}, {user_id}, 'owner', 'active');
```

- A user's personal workspace contains only them.
- Their subscription is stored in `workspace_subscriptions` (not a separate user-level table).
- All usage is aggregated in the workspace usage table.
- From the user's perspective, nothing changes; they see the same dashboard and billing page.

### Migration Path (V2+)

When workspace features are launched in V2:

- Existing V1 users' personal workspaces are automatically created (if they don't already exist).
- V1 user workflows (billing, usage, marks) are routed to their personal workspace context.
- New workspaces are created when teachers join a school workspace.
- Over time, individual subscriptions can optionally migrate to workspace subscriptions.

---

## Feature Expansion Points (V2+)

### Multi-Workspace Navigation

A user belongs to multiple workspaces (e.g., teaches at two schools). A workspace picker is added to the navigation:

```
Workspace: [Newbury High ▼]
  > Newbury High (5 teachers, Professional)
  > Riverside Primary (2 teachers, Starter)
  + Create new workspace
```

### Workspace Admin Dashboard

Workspace owners and managers see:

- Member list: names, roles, usage stats.
- Aggregate usage: submissions marked, storage used.
- Billing summary: current plan, renewal date, next invoice.
- Settings: workspace name, billing contact, member invitations.

### Per-Teacher Usage Limits

The workspace admin can set optional per-teacher limits:

- "Each teacher can mark up to 50 submissions per month."
- "Each teacher gets 1 GB of storage."

Enforcement prevents a single teacher from hoarding the workspace's resources.

### Seat-Based Pricing

A future pricing model charges per active teacher:

- Base fee: £50/month for the workspace.
- Per teacher: £5/month per active member.
- Total: 10 teachers = £50 + (10 × £5) = £100/month.

The `workspace_subscriptions.seats_included` and `seats_used` fields support this.

---

## V1 Implementation Requirements (Groundwork Only)

**What to do in V1**

1. Create the Workspace tables (workspaces, workspace_members, workspace_subscriptions, workspace_usage, workspace_member_usage).
2. Auto-create a personal workspace for each user on signup.
3. Migrate existing subscriptions to `workspace_subscriptions` (for new users; legacy users are unaffected).
4. Update the entitlement and usage logic to query `workspace_subscriptions` and `workspace_usage` instead of user-level subscriptions.
5. Update the Billing Settings page to display workspace subscription info (same UX as today; no visible change to the user).
6. Document the schema and migration path for V2.

**What NOT to do in V1**

- No workspace creation UI.
- No member invitations.
- No workspace picker or navigation.
- No per-member usage limits.
- No workspace admin dashboard.
- No seat-based pricing logic.

---

## Acceptance Criteria

1. **Schema is extensible** — The data model includes Workspace and WorkspaceMembers tables with roles and permissions. A single user can be a member of multiple workspaces. The model can be extended to support seat-based pricing and per-member limits without migration.

2. **Personal workspaces are auto-created** — When a user signs up, a personal workspace is automatically created. The user is the owner. All their data and subscriptions are scoped to that workspace.

3. **Entitlements query workspace context** — Entitlement logic checks `workspace_subscriptions` and `workspace_usage` instead of user-level subscriptions. A user's access is determined by their workspace plan, not their user record.

4. **Usage is workspace-scoped** — Usage counters are incremented at the workspace level and per-member level (if needed). Queries can aggregate usage by workspace or by member.

5. **Backward compatibility is maintained** — V1 users see no change to their workflow. Billing Settings, usage display, and subscription management are identical. Internally, all data is scoped to personal workspaces.

6. **Migration path is documented** — A clear guide exists for migrating a user's personal workspace to a team workspace in V2. The guide covers: workspace creation, member invitations, subscription transfer, pro-rata credit, and user communication.

---

## Non-goals (V1)

- Workspace creation workflow.
- Member invitation system.
- Workspace admin dashboard.
- Per-member limits or seat-based pricing.
- Workspace-level feature flags or customization.
- Team collaboration features (shared marks, comments, etc.).

---

## Notes

- Personal workspaces are a transparent implementation detail in V1; teachers never see or interact with the concept.
- All V1 Billing Settings pages are updated to read from `workspace_subscriptions` instead of a user-level subscriptions table, but the UI is unchanged.
- Stripe customers and subscriptions are created at the workspace level (not per-user) from the start, simplifying future workspace billing.
- Migration from personal to team workspace is a explicit, reversible action with clear confirmations and pro-rata credit calculations.
- The workspace concept is extensible: a "workspace" in V2+ can become an "organisation" with departments, teams, and hierarchy as needed.

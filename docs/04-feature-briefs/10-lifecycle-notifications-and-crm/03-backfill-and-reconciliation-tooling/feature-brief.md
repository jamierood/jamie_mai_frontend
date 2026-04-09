# Feature Brief: Backfill and Reconciliation Tooling

| Metadata | Details |
|----------|---------|
| Feature | Backfill and Reconciliation Tooling |
| Scope | Internal admin tooling for CRM data sync reconciliation |
| Priority | Low |
| Status | Baseline V3 |
| Owned by | Engineering / DevOps |
| Related docs | Event-triggered CRM sync, lifecycle stage framework |

---

## 1. Purpose and motivation

As Marking.ai evolves and CRM integrations mature, there will be situations requiring manual data reconciliation:

- **Initial CRM setup:** Backfilling historical user data from product to CRM when first integrating
- **Event delivery failures:** Recovering from periods when CRM sync was broken or the queue was down
- **Data discrepancies:** Fixing misaligned data between product and CRM (e.g., wrong lifecycle stage)
- **Payload schema changes:** Regenerating events when the CRM payload structure evolves
- **Testing and debugging:** Running reconciliation on staging or test accounts

This tooling must be safe to run repeatedly without creating duplicates, be transparent about what will change, and provide audit trails.

---

## 2. In scope

- Admin CLI or dashboard commands for backfill and resync operations
- Dry-run mode to preview changes before committing
- Safety checks to prevent accidental data deletion or duplication
- Resync of historical events based on filters (date range, event type, user)
- Reconciliation reporting (what diverged, what was fixed)
- Audit logging of all manual operations
- Ability to rollback or undo recent changes (within 24 hours)

---

## 3. Out of scope

- Bi-directional sync from CRM back to product (one-way only for V3)
- User-facing tooling (admin-only)
- Real-time replication; backfill is always done in batch
- Support for other platforms beyond the primary CRM (HubSpot, Customer.io)

---

## 4. Backfill scenarios

### Scenario 1: Initial setup

**Situation:** Marking.ai is integrating HubSpot for the first time. All current users need to be synced.

**Operation:**

```
backfill_crm(
  crm_provider: "hubspot",
  event_types: ["user.signed_up", "user.profile_created", "mark.first_completed"],
  user_filter: all users,
  date_range: (first user, today),
  dry_run: true
)
```

**Process:**
1. Query product database for all users
2. For each user, generate the missing events based on their current state and history
3. Check against CRM contact records to avoid re-syncing events already there
4. Show preview of what will be created

**Safety:**
- Dry run mandatory before execution
- Limit batch size (e.g., backfill 1000 users at a time)
- Require admin confirmation before starting

**Output:**
```
Dry run completed.
Users to sync: 1,542
New events to create: 4,287
Events already in CRM: 1,156
Estimated execution time: 2 minutes
Proceed with live backfill? [y/n]
```

### Scenario 2: Event delivery recovery

**Situation:** CRM sync service was down for 6 hours. Now restored, but some events were lost from the queue.

**Operation:**

```
resync_events(
  event_types: ["*"],
  date_range: ("2026-03-31 10:00 UTC", "2026-03-31 16:00 UTC"),
  status: "not_delivered",
  dry_run: true
)
```

**Process:**
1. Query event audit log for failed or undelivered events in date range
2. Deduplicate (check if event already in CRM)
3. Re-queue failed events for delivery
4. Show count and types of events to retry

**Safety:**
- Check deduplication table before resending
- Only resend events marked as "failed" or "pending"
- Alert if trying to resend very old events (e.g., > 7 days)

**Output:**
```
Events found: 342
Already in CRM: 15
Ready to resend: 327
Potential duplicates: 0
Proceed? [y/n]
```

### Scenario 3: Lifecycle stage reconciliation

**Situation:** Product database shows 50 users in "active" stage, but CRM shows only 30. Need to find and fix discrepancies.

**Operation:**

```
reconcile_field(
  crm_provider: "hubspot",
  product_field: "current_lifecycle_stage",
  crm_field: "Stage",
  user_filter: { current_lifecycle_stage: "active" },
  dry_run: true
)
```

**Process:**
1. Query all users matching filter (active stage users)
2. For each user, fetch their CRM contact record
3. Compare product stage vs. CRM stage
4. Generate update events for users where stages diverge
5. Show reconciliation report

**Safety:**
- Dry run mandatory
- Only update CRM if product state is newer (use timestamp)
- Do not overwrite CRM data if it appears more recent

**Output:**
```
Users checked: 50
Stage matches CRM: 45
Mismatches found: 5
  - 3 users: product="active", CRM="onboarded" -> will update CRM to "active"
  - 2 users: product="active", CRM="at_risk" -> will update CRM to "active"
Proceed? [y/n]
```

### Scenario 4: Bulk field update

**Situation:** Product captures new field (e.g., "class_count") for existing users. Need to backfill CRM with this new data.

**Operation:**

```
bulk_update_crm_field(
  crm_provider: "hubspot",
  field_name: "class_count",
  user_filter: { class_count: { is_not_null: true } },
  dry_run: true
)
```

**Process:**
1. Query users with the field populated
2. Generate update payload for each user
3. Batch send updates to CRM
4. Log all updates

**Safety:**
- Only update if source field is populated (not null)
- Limit batch size to avoid overwhelming CRM API
- Support gradual rollout (e.g., 10% of users per run)

**Output:**
```
Users to update: 1,200
Batch size: 100 (12 batches)
Estimated API calls: 12
Proceed? [y/n]
```

---

## 5. Tooling interface

### CLI commands (preferred for automation)

```bash
# Backfill all users to CRM (initial setup)
marking-ai backfill-crm \
  --provider hubspot \
  --user-filter all \
  --dry-run

# Resync failed events
marking-ai resync-events \
  --status failed \
  --since "2026-03-31T10:00:00Z" \
  --until "2026-03-31T16:00:00Z" \
  --dry-run

# Reconcile lifecycle stages
marking-ai reconcile \
  --field lifecycle_stage \
  --filter "stage=active" \
  --dry-run

# Undo recent changes
marking-ai rollback \
  --operation-id abc123 \
  --dry-run
```

### Admin dashboard (optional UI)

If a dashboard is built, include:
- Recent backfill/resync operations (status, count, timestamp)
- Reconciliation reports (mismatches found, fixed)
- Manual CRM field updates
- Audit log of all operations
- Rollback buttons

---

## 6. Data model and audit logging

### Operation log table

```
operation_id (PK, UUID)
operation_type: enum(backfill, resync, reconcile, bulk_update, rollback)
crm_provider: string
status: enum(pending, in_progress, completed, failed, rolled_back)
requested_by: string (admin email)
requested_at: timestamp
started_at: nullable timestamp
completed_at: nullable timestamp
total_records_processed: integer
successful_updates: integer
failed_updates: integer
dry_run: boolean
configuration: json (full command config)
result_summary: json
error_message: nullable string
```

### Event update log table

```
update_id (PK, UUID)
operation_id (FK)
event_id: uuid
user_id: uuid
user_email: string
action: enum(created, updated, skipped, failed)
old_value: json (what was in CRM before)
new_value: json (what was sent)
crm_response: json (CRM API response)
timestamp: timestamp
```

---

## 7. Safety mechanisms

### Dry run (mandatory for all operations)

- No changes committed to CRM
- Full preview of what will happen
- User must explicitly confirm before live run

### Deduplication

- Check event audit log before resending
- Check CRM for existing contact before creating
- Use idempotency_key to prevent duplicate queue entries

### Timestamps and ordering

- Never overwrite CRM data with older product data
- Use max(product.updated_at, crm.updated_at) to determine source of truth
- Log conflict resolutions

### Gradual rollout

- Support `--batch-size` and `--rate-limit` for large operations
- Example: backfill 100 users per run, 10 per minute
- Allows monitoring and early abort if issues appear

### Rollback capability

- Store original values before any update
- Provide `rollback` command to restore within 24 hours
- Rollback is itself logged and auditable

```
marking-ai rollback \
  --operation-id abc123 \
  --dry-run

Result: Will restore 1,542 CRM contacts to state before operation abc123.
Proceed? [y/n]
```

---

## 8. Integration with event-triggered CRM sync

### Before reconciliation

1. Stop the CRM sync service (to avoid conflicting updates during reconciliation)
2. Run dry run of reconciliation
3. Get approval

### During reconciliation

1. Pause consumer workers
2. Run reconciliation operation
3. Monitor CRM for issues

### After reconciliation

1. Resume CRM sync service
2. Run verification to ensure no queued events are now duplicates
3. Log completion

---

## 9. Monitoring and alerting

### Manual operations

- Alert DevOps/Engineering when backfill or resync is initiated
- Show progress (e.g., "Processing 1500 / 5000 users")
- Alert on failure with error details

### CRM API health during operations

- Monitor CRM API rate limits during batch operations
- Auto-throttle if rate limit approaching
- Retry with exponential backoff if CRM API temporarily down

### Verification after operation

Run automatic validation after large operations:

```
verify_operation(operation_id):
  - Check if new records exist in CRM
  - Sample 10 records and verify data matches product
  - Check for duplicates in CRM
  - Compare event counts before/after
```

---

## 10. User experience and product implications

No product-facing implications. This is internal tooling only.

---

## 11. Technical considerations

### Database efficiency

- Backfill operations use batch queries (not row-by-row iteration)
- Index on `user_id`, `email`, `created_at` for efficient lookups
- Consider pagination if dataset > 10,000 records

### CRM API efficiency

- Batch API calls where CRM platform supports it (HubSpot batch endpoint)
- Respect rate limits (HubSpot: 100 req/sec, but best practice: 10 req/sec for batch)
- Implement request queuing and throttling

### Data integrity

- Transactions where possible (rollback entire operation on any failure)
- If transactions not available, use idempotency to allow safe retries

---

## 12. Content and comms

No customer-facing content. Internal documentation for operations team.

---

## 13. Edge cases and error handling

### Partial failures

If 500 of 1000 updates succeed but 500 fail:
- Offer rollback of entire operation (restore all 500)
- Or provide list of failed records for manual review and retry
- Log which records failed and why

### Missing CRM contacts

If backfill attempts to update a user who doesn't exist in CRM:
- Check if CRM contact can be auto-created (depends on CRM platform)
- If not, skip and log as "contact not found"
- Provide manual intervention point (admin can create contact manually)

### Conflicting updates

If product data and CRM data both changed recently:
- Use timestamp to determine which is newer
- Prefer product (single source of truth) unless CRM is clearly newer
- Log the conflict and alert admin

### Timeout or slow CRM API

If CRM API is slow (> 10s per request):
- Set operation timeout (e.g., abort after 30 min)
- Resume from checkpoint (store progress)
- Provide manual resume capability

---

## 14. Testing and validation

### Unit tests

- Deduplication logic
- Timestamp comparison and conflict resolution
- Payload generation for events

### Integration tests

- Full backfill operation against staging CRM
- Resync operation with failure scenarios
- Reconciliation reporting

### Staging validation

- Dry run against staging Marking.ai and staging CRM
- Verify no data leakage to production
- Test rollback functionality

---

## 15. Accessibility and inclusivity

No accessibility concerns for internal admin tooling.

---

## 16. Success metrics

- **Backfill success rate:** 99%+ of users synced without errors
- **Reconciliation accuracy:** Manual audit shows reconciliation fixed all discrepancies
- **Safety:** Zero unintended duplicates or overwrites in production
- **Efficiency:** Backfill of 10,000 users completes in < 5 minutes
- **Auditability:** All operations logged with full transaction history and rollback capability

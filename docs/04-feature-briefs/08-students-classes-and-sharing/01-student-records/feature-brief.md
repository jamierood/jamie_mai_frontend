# Feature Brief: Student Records Management

## Metadata

| Aspect | Detail |
|--------|--------|
| **Feature Name** | Student Records Management |
| **Feature ID** | `student-records` |
| **Priority** | High |
| **Status** | Baseline V3 Brief |
| **Ownership** | Product, Engineering |
| **Related Features** | `student-assessment-relationships`, `class-group-structure`, `share-links` |
| **Data Sensitivity** | High - Student PII |
| **User Type** | Teachers |

---

## Overview

Teachers need to manage a roster of students within their workspace. Student records are the foundational reference for linking assessment results, sharing outcomes, and organising students into classes.

Students are **not user accounts**. They are records created and managed by teachers. Students do not log in. Student data is private and restricted to the teacher who created it.

---

## Product Rationale

### Why this matters
- Teachers must be able to build and maintain an accurate student roster.
- Student records are reusable across multiple assessments and marking workflows.
- Accurate student data is essential for generating student-facing share links and reports.
- Teachers frequently import student lists from existing systems (spreadsheets, SIS).

### Relationship to product goals
- Supports single-teacher-first design (full roster control).
- Future-ready for workspace sharing (records can belong to workspaces, not just individuals).
- Enables efficient bulk operations (class grouping, bulk sharing).
- Protects student privacy by keeping records teacher-owned.

---

## Scope: What's included

### Core domain model
A **Student Record** contains:
- `id` (UUID, auto-generated)
- `name` (required, text)
- `email` (optional, validated email)
- `studentId` (optional, e.g. student number or ID code)
- `notes` (optional, free text for teacher use)
- `workspaceId` (required, links to workspace or teacher context)
- `createdAt`, `updatedAt` (timestamps)
- `status` (optional - e.g. "active", "inactive")

### CRUD operations
- **Create**: Add individual student records via form, or bulk via CSV import.
- **Read**: View student roster (list, search, filter, sort).
- **Update**: Edit student name, email, student ID, notes.
- **Delete**: Remove a student record (hard or soft delete - see acceptance criteria).

### Duplicate detection
- System should detect potential duplicates (same name, similar email, matching student ID).
- Display warnings to teachers during import or manual entry.
- Suggest merge workflows when duplicates are detected.

### CSV import
- Teachers can upload a CSV file to bulk-import students.
- Expected columns: `name`, `email`, `studentId`, optionally `notes`.
- Flexible column mapping (teacher specifies which column is which).
- Preview and validation before import (show which rows will be created, which are invalid).
- Error reporting (e.g. invalid email formats, missing required fields).

### Student metadata
- Optional notes field for teacher use (e.g. "has accessibility accommodation").
- Status field to mark students as active or inactive (simplifies filtering, hiding archived students).

---

## Scope: What's explicitly NOT included

- Student login or authentication.
- Student profiles or user accounts.
- Student-initiated actions on their own records.
- Automatic synchronisation with external SIS systems.
- Advanced data governance or GDPR deletion workflows (handled separately).
- Permissions or role-based access to individual student records (all records in teacher's workspace are visible to that teacher).

---

## User journeys

### Journey 1: Manual entry
1. Teacher navigates to Students area.
2. Clicks "Add student".
3. Enters name, email, student ID.
4. Submits form.
5. Student appears in roster.

### Journey 2: CSV import
1. Teacher navigates to Students area.
2. Clicks "Import from CSV".
3. Uploads CSV file.
4. System shows preview with column mapping options.
5. Teacher confirms import.
6. System validates and imports records.
7. Success message shows count of imported students.
8. Duplicate warnings are displayed if applicable.

### Journey 3: View and search
1. Teacher navigates to Students area.
2. Sees paginated list of all students.
3. Can search by name, email, or student ID.
4. Can sort by name, date added, status.
5. Can filter by status (active/inactive).

### Journey 4: Edit student record
1. Teacher clicks on a student record or clicks "Edit".
2. Form pre-fills with current data.
3. Teacher modifies name, email, student ID, or notes.
4. Teacher clicks "Save".
5. Record updates and teacher returns to roster.

### Journey 5: Delete student record
1. Teacher navigates to student record.
2. Clicks "Delete" or delete icon.
3. Confirmation dialog appears (e.g. "Are you sure? This cannot be undone.").
4. Teacher confirms.
5. Record is deleted (or marked inactive, depending on deletion strategy).

---

## Key rules and constraints

### Data ownership
- Students belong to a workspace.
- Students are visible only to the teacher who created them (or workspace members, in future).
- No student can exist without an owning teacher/workspace.

### Name field
- Required, max 255 characters.
- Must not be empty after whitespace trimming.

### Email field
- Optional.
- If provided, must be a valid email address.
- Emails are not unique within a workspace (same student might be entered twice, or a teacher might have two students with the same email).

### Student ID field
- Optional.
- Max 50 characters (intended for external system IDs, school ID numbers, etc.).
- Not unique within a workspace.

### Duplicate detection rules
- If two student records have identical names **and** the same non-empty email, flag as likely duplicate.
- If two student records have identical names **and** the same non-empty student ID, flag as likely duplicate.
- If names are very similar (e.g. Levenshtein distance < 2) and other fields match, suggest review.
- Duplicate detection should occur during CSV import and manual entry.

### Soft vs hard delete
- Preferred approach: soft delete (mark `status` as "deleted" or similar, retain data for audit).
- Reason: Students linked to assessments and submissions should not be orphaned.
- Hard delete is not recommended in V3.

### Status field
- Possible values: "active", "inactive", "archived".
- Filtering by status helps teachers manage growing rosters without losing historical data.
- Default: "active" when created.

---

## Acceptance criteria

1. **Create single student**: Teacher can manually add a new student record via form. Form validates required fields (name) and optional fields (email format). Student appears in roster immediately.

2. **Edit student record**: Teacher can open an existing student record, edit any field, and save changes. Changes are persisted and visible in the roster list without page reload (or with auto-refresh).

3. **Delete student record**: Teacher can delete a student record. Deletion prompts for confirmation. After deletion (or status change), student is removed from active view. (Implementation note: confirm soft vs hard delete approach with product team.)

4. **CSV bulk import**: Teacher can upload a CSV file with student data. System supports flexible column mapping, previews the import, validates data, and imports records in bulk. Error report shows any invalid rows and reasons.

5. **Duplicate detection on import**: During CSV import, system detects potential duplicates (matching name + email or name + student ID) and alerts teacher before completing import. Teacher can review and choose to merge or proceed.

6. **Search and filter roster**: Teacher can search students by name, email, or student ID. Results update in real time. Teacher can sort by name or date added. Optional: filter by status (active/inactive).

7. **Handle edge cases in CSV**: System gracefully handles CSV edge cases: extra columns, missing optional fields, empty rows, encoding issues. Error messages are clear and actionable. Valid rows are still imported even if some rows fail.

8. **Student record privacy**: Student records are visible only within the teacher's workspace context. API endpoints enforce workspace ownership. No student data is exposed in cross-workspace or public views.

---

## Data model notes

```typescript
interface StudentRecord {
  id: string; // UUID
  workspaceId: string; // belongs to workspace
  name: string; // required
  email?: string; // optional, validated
  studentId?: string; // optional, external system ID
  notes?: string; // optional free text
  status: 'active' | 'inactive' | 'archived'; // default: active
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date; // for soft delete
}
```

---

## UI/UX notes

- **List view**: Show paginated table with name, email, student ID. Include actions (edit, delete, view details).
- **Form**: Use simple, validated form fields. Clear error messages for invalid email, missing name, etc.
- **Import preview**: Show table with columns mapped and data preview. Allow teacher to confirm or adjust column mapping before committing.
- **Confirmation dialogs**: Deletion should prompt for confirmation to prevent accidental loss.
- **Empty state**: When no students exist, show helpful onboarding message with "Add student" and "Import from CSV" buttons.
- **Accessibility**: Form fields should be properly labelled. Table should support keyboard navigation and screen readers.

---

## Implementation notes

- Student records should be stored in Supabase with appropriate indexes on `workspaceId`, `name`, `email`, `studentId` for fast filtering.
- CSV parsing should use a robust library (e.g. `papaparse`) with error handling.
- Duplicate detection logic should be efficient (avoid O(n²) comparison on large rosters).
- API endpoints should validate workspace ownership and enforce permissions.
- Consider adding an audit log for student record changes (future feature).

---

## Success metrics

- Teachers can import a roster of 100+ students in under 30 seconds.
- Duplicate detection catches 95%+ of obvious duplicates during import.
- Teachers can search/filter roster with < 2 second response time.
- Zero data loss on CSV import (all valid rows are imported).

---

## Open questions / assumptions

1. **Hard vs soft delete**: Should deleting a student record also delete linked submissions/assessments, or should the record be retained for audit? (Recommend soft delete.)
2. **Email uniqueness**: Should the system prevent duplicate emails in a single workspace? (Recommend: no, allow same email for multiple students, as this reflects real classrooms.)
3. **CSV import limits**: Is there a max file size or row count? Recommend: no hard limit, but provide feedback on large imports (> 500 rows).
4. **Student notes field**: Should notes be visible in student-facing views? (Recommend: no, notes are teacher-internal only.)

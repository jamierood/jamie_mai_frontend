# Feature Brief: Class and Group Structure

## Metadata

| Aspect | Detail |
|--------|--------|
| **Feature Name** | Class and Group Structure |
| **Feature ID** | `class-group-structure` |
| **Priority** | Medium |
| **Status** | Baseline V3 Brief |
| **Ownership** | Product, Engineering |
| **Related Features** | `student-records`, `bulk-actions-by-class-student-set`, `share-links` |
| **Data Sensitivity** | High - Student PII |
| **User Type** | Teachers |

---

## Overview

A **Class** (or **Group**) is a named collection of students. Teachers use classes to organise students by year, subject, ability, or any other grouping relevant to their teaching context.

Examples:
- "Year 10 English"
- "Advanced Mathematics - Period 2"
- "GCSE Biology Group A"
- "EAL Learners - Year 8"

Classes are reusable across multiple assessments. A single student can belong to multiple classes. Classes enable teachers to:
- Bulk upload assessments to all students in a class.
- Share results with an entire class at once.
- Filter and report on class-level performance.
- Organise and visualise student rosters.

---

## Product Rationale

### Why this matters
- Teachers manage students in cohorts, not as individuals.
- Bulk operations (upload, share, export) are most efficient when organised by class.
- Classes reduce repeated work (vs. manually selecting individual students each time).
- Classes support real teaching workflows (teachers teach classes, not random collections of students).

### Relationship to product goals
- Supports efficiency goal (bulk operations reduce repetitive UI work).
- Enables class-level reporting and insights.
- Foundation for future workspace and school models (classes are natural organisational units).
- Reduces friction in marking and sharing workflows.

---

## Scope: What's included

### Core domain model
A **Class** record contains:
- `id` (UUID, auto-generated)
- `name` (required, e.g. "Year 10 English")
- `description` (optional, e.g. "Advanced group, higher ability")
- `workspaceId` (required, belongs to workspace or teacher)
- `createdAt`, `updatedAt` (timestamps)
- `archiveAt` (optional, for archiving classes without deletion)

**Class membership** is a junction table:
- `classId`, `studentId` (composite key)
- `addedAt` (timestamp)

### CRUD operations for classes
- **Create**: Add a new class with name and optional description.
- **Read**: View list of all classes, with member counts. View details of a single class (members, etc.).
- **Update**: Edit class name, description.
- **Delete**: Archive or delete a class (see acceptance criteria for handling deletion).

### Class membership management
- **Add students**: Add individual students or bulk-add multiple students to a class.
- **Remove students**: Remove individual students from a class.
- **Bulk import**: Create a class and populate it with students from a CSV file in one workflow.
- **View members**: See all students in a class, sorted/filtered.

### Student access patterns
- A student can be listed in multiple classes.
- Removing a student from one class does not affect their presence in other classes.
- A student can exist in the system without belonging to any class.

### Class filtering and discovery
- Teachers can filter students by class.
- Teachers can filter assessment submissions by class.
- Classes appear in bulk-action workflows (share with "Year 10 English").

---

## Scope: What's explicitly NOT included

- Automatic creation of classes from external SIS systems (can be future feature).
- Class hierarchy or nested groups (e.g. "Year 10" → "English" → "Advanced").
- Role-based permissions per class (handled by workspace/role model, not here).
- Timetable integration or scheduling.
- Synchronisation with class rosters in other platforms.

---

## User journeys

### Journey 1: Create a class
1. Teacher navigates to Classes area.
2. Clicks "Create class".
3. Enters class name (e.g. "Year 10 English") and optional description.
4. Clicks "Create".
5. New class is created and teacher is shown the empty class page.
6. Teacher can now add students.

### Journey 2: Add students to a class
1. Teacher navigates to a class page.
2. Clicks "Add students".
3. Option A: Browse and select individual students from the roster, click "Add selected".
4. Option B: Bulk upload a CSV with student names/IDs, system matches to existing student records.
5. System shows confirmation: "3 students added to Year 10 English".
6. Class member list updates.

### Journey 3: Create class and import students together
1. Teacher navigates to Classes area.
2. Clicks "Create class".
3. Enters class name.
4. Chooses "Import students from CSV".
5. Uploads CSV with student data.
6. System creates class and imports students in one action.
7. Both new students and existing students are added to the class.

### Journey 4: View and manage class members
1. Teacher navigates to a class page.
2. Sees a table of all students in the class.
3. Can search by student name.
4. Can sort by name, date added.
5. Can select individual students and click "Remove from class".
6. Removed students still exist in the system, just not in this class.

### Journey 5: Edit class details
1. Teacher clicks on class name or "Edit class".
2. Form shows name and description.
3. Teacher edits and clicks "Save".
4. Class details update.

### Journey 6: Archive or delete a class
1. Teacher navigates to class page.
2. Clicks "Archive" or "Delete".
3. Confirmation dialog appears (e.g. "Archiving will hide this class but keep the data intact.").
4. Teacher confirms.
5. Class is archived (or deleted) and removed from main view.

---

## Key rules and constraints

### Class ownership
- A class belongs to a workspace (or teacher, in single-user context).
- Only workspace members can view and manage the class.

### Class name uniqueness
- Class names should be unique within a workspace (e.g. no two "Year 10 English" classes).
- If a duplicate name is entered, warn the teacher and suggest renaming.

### Student membership
- A student can belong to zero, one, or many classes simultaneously.
- Adding a student to a class is idempotent (adding the same student twice has no effect).
- Removing a student from a class does not delete the student record.

### Class deletion/archiving
- **Recommended approach**: Soft delete (archive) rather than hard delete.
- Reason: Classes may be referenced in historical assessment and marking data.
- Archived classes are hidden from main views but can be restored.
- Hard deletion is not recommended in V3.

### Bulk operations with classes
- When sharing results, teachers should be able to select "all students in Year 10 English".
- When exporting marks, teachers should be able to filter by class.
- When assigning an assessment to a cohort, teachers should be able to select "Year 10 English".

---

## Acceptance criteria

1. **Create class**: Teacher can create a new class with a name and optional description. Class name must be non-empty. Class appears in the class list immediately after creation.

2. **Add students to class**: Teacher can add existing student records to a class via form (select individual students) or CSV (bulk import). Students are added to the class without modification to their records. Adding a student who already belongs to the class has no effect.

3. **Remove students from class**: Teacher can remove individual students from a class. Removed students continue to exist in the system and remain in other classes. Bulk removal (select multiple, click "Remove") is supported.

4. **View class members**: Teacher can view a sortable/filterable list of all students in a class. List includes student name, email, student ID, and date added to class.

5. **Edit class details**: Teacher can edit class name and description. Changes are saved and visible immediately. Renaming a class does not affect member lists or historical data.

6. **Archive or delete class**: Teacher can archive or delete a class. Archived classes are hidden from primary view but can be viewed and restored. Deleting a class soft-deletes it (records are retained for audit). Students in deleted classes remain in the system.

7. **Bulk create class and import students**: Teacher can create a new class and import students from CSV in a single workflow. System creates class and imports students atomically. Error handling shows which rows succeeded and which failed.

8. **No orphaned data on class deletion**: If a class is deleted, student records and assessment submissions are not affected. Historical references to the class are preserved (for audit and reporting).

---

## Data model notes

```typescript
interface Class {
  id: string; // UUID
  workspaceId: string;
  name: string; // required, non-empty
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  archivedAt?: Date; // soft delete
}

interface ClassMembership {
  classId: string; // foreign key
  studentId: string; // foreign key
  addedAt: Date;
  // Composite primary key: (classId, studentId)
}
```

---

## UI/UX notes

- **Class list**: Show card or table layout with class name, member count, date created, and actions (edit, delete/archive, view members).
- **Class detail page**: Show class info (name, description), member count, and a table of members with actions.
- **Add students form**: Provide autocomplete search for student names. Show a "Select all" checkbox for bulk-adding existing students. Provide clear feedback on successful additions.
- **Bulk import**: Show CSV preview with column mapping before committing. Display summary of new vs. existing students being added.
- **Empty state**: If a class has no members, show a message with "Add students" button.
- **Responsive**: On mobile, simplify member table to show name and actions only (hide email, ID).
- **Accessibility**: Form fields should be labelled. Table should support keyboard navigation.

---

## Implementation notes

- Store ClassMembership as a junction table to efficiently support students in multiple classes.
- Index `(workspaceId)` on Class table for fast filtering.
- Index `(classId)` and `(studentId)` on ClassMembership for fast lookups.
- When retrieving classes, denormalise member count for performance (update count on add/remove, or cache).
- CSV import should validate student matches (exact name, email, or student ID match) and report non-matching rows.
- Bulk operations should support class-based filtering (e.g. "Share with all students in classes [Year 10, Year 11]").

---

## Success metrics

- Teachers can create a class and add 50 students in under 1 minute.
- Bulk import of 100 students into a class completes in under 10 seconds.
- Class filtering reduces bulk-operation selection time by 50% vs. manual student selection.

---

## Open questions / assumptions

1. **Class hierarchy**: Should classes support nesting (e.g. "Year 10" → "English")? (Recommend: not in V3; add in future if required.)
2. **Class templates**: Should teachers be able to create class templates for recurring groups (e.g. "save this class, copy for next year")? (Recommend: future feature.)
3. **Automatic synchronisation**: Should classes sync with an external SIS? (Recommend: out of scope for V3; handle via export/import.)
4. **Class archiving vs deletion**: Should archived classes be visible in a separate "Archive" view? (Recommend: yes, in an optional "Show archived" filter.)
5. **Student display order**: Should class member list support custom ordering (e.g. alphabetical, by date, by mark)? (Recommend: yes, sorting by name and date added.)

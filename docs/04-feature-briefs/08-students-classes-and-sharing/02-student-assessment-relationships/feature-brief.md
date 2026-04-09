# Feature Brief: Student–Assessment Relationships

## Metadata

| Aspect | Detail |
|--------|--------|
| **Feature Name** | Student–Assessment Relationships |
| **Feature ID** | `student-assessment-relationships` |
| **Priority** | Medium |
| **Status** | Baseline V3 Brief |
| **Ownership** | Product, Engineering |
| **Related Features** | `student-records`, `student-facing-experience`, `share-links` |
| **Data Sensitivity** | High - Student assessment results |
| **User Type** | Teachers, Students (read-only) |

---

## Overview

A **Student–Assessment Relationship** links a student record to an assessment, recording submissions, marks, and feedback. A single student can have submissions across multiple assessments. A single assessment can have submissions from multiple students.

This feature defines how student data, assessment definitions, and marking outputs are connected, and how teachers and students navigate between students, assessments, and results.

---

## Product Rationale

### Why this matters
- Teachers need to see all assessments a student has completed and view results at the student level.
- Teachers need to view all students in an assessment and compare results across the cohort.
- Students need to access their own results via a share link, which requires a clear relationship to an assessment and their submission.
- Bulk operations (sharing results, exporting data) depend on navigating these relationships efficiently.

### Relationship to product goals
- Supports student-first mental model (moving from student view to assessment view and back).
- Enables student-facing share links (students access their own results via link, rooted in this relationship).
- Builds foundation for class-level and school-level reporting.
- Allows auditable trail of which students received which assessments.

---

## Scope: What's included

### Core data model
The relationship between student and assessment is realised through **submissions**:

```
Student → Assessment: one-to-many (a student can submit to many assessments)
Assessment → Student: one-to-many (an assessment is taken by many students)
Student ↔ Assessment: many-to-many (via Submission)
```

**Submission** record contains:
- `id` (UUID)
- `studentId` (foreign key to Student)
- `assessmentId` (foreign key to Assessment)
- `submissionContent` (file path, extracted text, or reference to uploaded PDF)
- `marks` (object: question-level marks, total, percentage)
- `feedback` (object: question-level feedback, summary feedback, annotations)
- `status` (e.g. "submitted", "marked", "approved", "shared")
- `createdAt`, `updatedAt`

### Navigation patterns

#### Pattern 1: Student view
- Teacher navigates to a student record.
- Views all assessments the student has been marked in.
- Clicks on an assessment to see that student's submission and feedback.

#### Pattern 2: Assessment view
- Teacher navigates to an assessment.
- Sees list of all students enrolled (or marked).
- Can sort/filter by student name, mark, status.
- Clicks on a student to view that student's submission and feedback within the assessment.

#### Pattern 3: Submission view
- Teacher navigates to a submission (student + assessment).
- Sees all marking details, feedback, and annotations.
- Can edit, approve, or share submission result.

### Querying relationships

The system must support these common queries efficiently:
- **"Show me all assessments for student X"** (with marks, feedback summary, date marked).
- **"Show me all students for assessment Y"** (with marks, status, date marked).
- **"Show me all submissions for class Z across all assessments"** (for bulk reporting).
- **"Show me students who have not yet been marked in assessment Y"** (for progress tracking).

### Student-level aggregation
- **Student dashboard** (future): Shows roll-up of all assessments taken, total marks, trends, comparisons to class average (if permitted).
- **Student report** (future): Synthesises feedback and marks across multiple assessments.

---

## Scope: What's explicitly NOT included

- Historical tracking of mark changes (handled by audit log, separate feature).
- Advanced data slicing (e.g. cross-cohort comparison) in this brief (handled in reporting features).
- Conditional assessment assignment (e.g. "only show assessment Y to students in class Z") in this brief.
- API for external SIS synchronisation.

---

## User journeys

### Journey 1: View all assessments for a student
1. Teacher navigates to Students.
2. Clicks on a student name.
3. Sees a list of assessments the student has been marked in, sorted by date.
4. For each assessment: sees assessment name, mark (e.g. 15/20), date marked, feedback summary.
5. Clicks on an assessment to view detailed submission and feedback.

### Journey 2: View all students for an assessment
1. Teacher navigates to Assessments.
2. Clicks on an assessment.
3. Sees a list of all students marked in that assessment.
4. Can sort by student name, mark (ascending/descending), status.
5. Can filter by: status (marked, pending, approved), class, mark range.
6. Clicks on a student to view that student's submission.

### Journey 3: Navigate between submission views
1. Teacher views a submission (student X, assessment Y).
2. Sees "Previous student" and "Next student" navigation buttons.
3. Clicks "Next student" to jump to the next student's submission in the same assessment.
4. This maintains assessment context while moving through submissions.

### Journey 4: Bulk view - all submissions in a class for an assessment
1. Teacher selects an assessment and filters to a specific class.
2. Sees a grid or table showing all students in that class and their marks for that assessment.
3. Can identify students who haven't been marked yet, or who are at risk (low marks).

---

## Key rules and constraints

### Submission creation
- A submission is created when a student's work is uploaded to an assessment.
- A student can have only one submission per assessment (overwriting the previous one).
- Submission status must be tracked clearly (pending mark, marked, approved, shared).

### Mark and feedback consistency
- Marks and feedback linked to a submission are immutable once approved (or only mutable by the teacher who approved them).
- Mark history can be logged separately (audit feature).

### Visibility and permissions
- A student can only view their own submission (via share link or student account, if implemented).
- A teacher can view all submissions within their workspace.
- Workspace members (future) can view submissions based on their role and permissions.

### Status field
- `pending`: Submitted but not yet marked.
- `marked`: Marked by AI or teacher, but not yet approved.
- `approved`: Teacher has reviewed and approved the mark and feedback.
- `shared`: Link has been generated and result has been shared with the student.

### Querying performance
- Queries must be indexed on `studentId`, `assessmentId`, and `status` to support filtering and sorting.
- Bulk queries (all submissions for a class) must be optimised to avoid N+1 problems.

---

## Acceptance criteria

1. **Student assessment list**: Teacher can view a student record and see all assessments the student has been marked in, with marks, status, and date marked. List is sortable (name, date) and filterable (by status).

2. **Assessment student list**: Teacher can view an assessment and see all students who have been marked in it. List shows marks, status, date marked, and is sortable (name, mark) and filterable (status, class).

3. **Navigation between submissions**: While viewing a submission, teacher can navigate to the previous/next student's submission in the same assessment without returning to the assessment view.

4. **Submission detail view**: Teacher can view a complete submission showing all marking details, feedback, annotations, and marks linked to a specific student–assessment pair.

5. **Query performance**: Retrieving all assessments for a student (100+ assessments) or all students in an assessment (100+ students) completes in under 2 seconds.

6. **Status tracking**: Submission status is clearly displayed and updatable (marked → approved → shared) through the UI.

7. **No orphaned submissions**: If a student or assessment is deleted, related submissions are handled consistently (soft-deleted or cascaded, never orphaned).

---

## Data model notes

```typescript
interface Submission {
  id: string; // UUID
  studentId: string; // foreign key
  assessmentId: string; // foreign key
  workspaceId: string; // denormalised for fast filtering
  submissionContent: {
    originalFile?: string; // path to uploaded PDF/image
    extractedText?: string; // extracted content
    uploadedAt: Date;
  };
  marks: {
    byQuestion?: Record<string, number>; // e.g. { "q1": 5, "q2": 3 }
    total: number;
    maxTotal: number;
    percentage?: number;
  };
  feedback: {
    byQuestion?: Record<string, string>;
    summary?: string;
    annotations?: Annotation[]; // positioned annotations on submission
  };
  status: 'pending' | 'marked' | 'approved' | 'shared';
  markedBy?: string; // user ID of teacher who marked
  approvedBy?: string; // user ID of teacher who approved
  sharedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## UI/UX notes

- **Student assessment list**: Use card layout or table format. Include assessment name, mark (e.g. "15/20"), date marked, and quick-action buttons (view, share).
- **Assessment student list**: Use table format with sortable headers. Include student name, mark, percentage, status badge, and actions.
- **Submission navigation**: Add "< Previous" and "Next >" buttons in the submission header, or a "Students in this assessment" sidebar panel for quick jumping.
- **Filtering**: Provide clear filter controls (status, class, date range) with visual indicators when filters are active.
- **Empty states**: If a student has no assessments, show helpful message. If an assessment has no marked submissions, show progress indicator.
- **Responsive**: Ensure assessment student list works on mobile (may switch to card layout or simplify columns).

---

## Implementation notes

- Use database views or materialised views to efficiently aggregate student–assessment relationships.
- Denormalise `workspaceId` on Submission table for fast filtering by workspace.
- Use composite indexes on `(assessmentId, status)` and `(studentId, createdAt)` for fast sorting and filtering.
- Consider caching student assessment lists if the number of assessments per student grows large.
- Implement optimistic UI updates for status changes (mark → approved) to feel responsive.

---

## Success metrics

- Teachers can navigate from student view to assessment view to submission in < 3 clicks.
- Teachers can view all submissions for an assessment with 100 students in < 2 seconds.
- Teachers can navigate between submissions in an assessment smoothly (next/previous) without page reload.

---

## Open questions / assumptions

1. **Bulk submission upload**: Should multiple students' submissions be uploaded at once per assessment, or one at a time? (Recommend: both, but primary UX is bulk upload with name/email matching.)
2. **Pending vs marked**: Should the system distinguish "pending mark" (uploaded but not marked) from "marked but not approved" as separate states? (Recommend: yes, for clarity on marking progress.)
3. **Student deletion cascade**: If a student is deleted, what happens to their submissions? (Recommend: soft delete student, keep submissions for audit.)
4. **Assessment modification**: If an assessment's rubric or questions change, should existing submissions be re-marked? (Recommend: no automatic re-marking; teacher handles manually or creates new assessment version.)

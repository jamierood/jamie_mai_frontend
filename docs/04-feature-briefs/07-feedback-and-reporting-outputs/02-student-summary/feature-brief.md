# Student Summary

| Attribute | Value |
|-----------|-------|
| **Feature** | Student Summary |
| **Stage** | 07 - Feedback and Reporting Outputs |
| **Priority** | High |
| **Status** | Draft |
| **Owner** | Product |
| **Last Updated** | 2026-03-31 |

---

## Overview

The student summary is a consolidated report view for one student's performance on a single assessment. It combines marks, feedback, and insights into a clear, single-page view that serves two audiences: teachers (for review and verification) and students (for learning and understanding).

The summary is the primary artefact that teachers share with students to communicate results and next steps. It must be clear, actionable, fair, and professional.

---

## User stories

### As a teacher
- I want to see a complete view of a student's performance before sharing it
- I want to verify that the mark, feedback, and summary are accurate and fair
- I want to easily share this summary with the student
- I want to print or export this summary as a PDF for records
- I want to see a summary that emphasises both achievements and areas for development
- I want the summary to be visually clear and easy for a student to understand

### As a student
- I want to understand my overall performance on this assessment
- I want to see how I did on each question
- I want to understand what I did well and what I can improve
- I want feedback that feels fair and helpful
- I want a professional-looking document I can share with my parents

---

## Scope

### In scope

- **Summary layout and structure**: One-page or scrollable view combining: assessment title, student name, date, total mark, percentage, grade (if applicable), per-question breakdown, overall feedback, strengths summary, areas for improvement
- **Mark display**: Clear display of mark achieved vs. available mark for each question, with percentage if helpful
- **Per-question feedback**: AI-generated and teacher-edited feedback for each question displayed in context
- **Submission-level summary feedback**: Overall feedback synthesised from question-level feedback
- **Visual hierarchy**: Clear visual distinction between mark, feedback, and summary sections
- **Strengths and areas for improvement**: Auto-generated (from feedback) or teacher-customised highlights of what the student did well and where they can develop
- **Teacher preview and verification**: Summary view is available in the teacher interface before sharing
- **Student sharing**: Summary can be shared with a student via email, link, or export
- **Accessibility**: Summary is accessible (WCAG 2.1 AA) and readable on screen and in print

### Out of scope

- Comparative analytics (how this student compares to peers) — this is class summary scope
- Longitudinal tracking (performance over multiple assessments) — future feature
- Custom student comments outside of the feedback system
- Real-time collaborative summary editing
- Summary translations (future enhancement)

---

## Acceptance criteria

1. **Summary structure and completeness**: The summary displays: assessment title, student name, date, total mark/percentage, per-question marks and feedback, overall submission feedback, and a concise strengths/improvement section. All sections are present and visible without requiring navigation.

2. **Mark alignment with feedback**: Each question's feedback clearly connects to the mark awarded. If a student received full marks, feedback acknowledges this; if marks were deducted, feedback explains the gap between the answer and the criteria.

3. **Strengths and areas for improvement generation**: The system automatically extracts or synthesises key strengths and areas for improvement from the feedback. Teachers can override these with custom text if desired. The summary emphasises growth opportunity, not deficit.

4. **Teacher review and approval flow**: Before sharing a summary with a student, the teacher views the complete summary in the marking interface. The teacher can confirm all marks and feedback are correct, edit the summary if needed, and only then make it available for sharing. The summary is not visible to students until explicitly shared.

5. **Student-facing professionalism**: The summary is formatted and styled to look like a professional report. Branding (school/organisation name, logo if applicable) is optional but supported. The language is clear and student-appropriate; internal metadata or technical information is hidden.

6. **Sharing and export**: Teachers can share the summary with students via a secure link, email invitation, or download as a PDF. Exported PDFs are print-friendly and maintain all formatting. Students can view the summary in a read-only format.

7. **Performance visibility and transparency**: The summary makes the mark and performance transparent—no hidden calculations, no unclear percentages. If grade boundaries are applied, they are shown clearly. If there is uncertainty in marking (e.g. subjective criteria), the summary acknowledges this gracefully.

---

## Technical requirements

- Summary data is generated on-demand from stored marks, feedback, and submission metadata
- Summary rendering supports both web view and PDF export without data loss or layout breaks
- Summary is read-only for students; teachers control all content
- Summary generation does not require regeneration of marks or feedback (reuses existing data)
- Summary supports optional customisation at the organisation level (header/footer text, logo, tone)

---

## Design constraints

- Summary layout must fit on 1-2 pages when printed as PDF (web view can scroll)
- Font sizes and colours must meet WCAG 2.1 AA contrast and readability standards
- Summary design does not expose unnecessary metadata (e.g. no AI confidence scores, no internal IDs)
- Summary emphasises constructive messaging (language avoids punitive or dismissive tone)

---

## Success metrics

- Teachers share 80%+ of marked submissions as summaries with students
- Students report summaries are clear and help them understand their performance
- Summary view is completed in under 30 seconds (teachers can verify and share quickly)
- PDF exports are used for 30%+ of shared summaries (indicates value in physical/shareable format)
- 90%+ of exported PDFs print correctly without layout issues

---

## Dependencies

- Stage 1: Marking workflow (marks for all questions)
- 01-student-feedback-output: Feedback generation and review
- 05-output-configuration: Optional customisation of summary appearance
- PDF generation service: For export functionality

---

## Future enhancements

- Multi-language summary support
- Custom comments or sections added by teachers
- Parent-facing summary view (simplified version focused on progress)
- Linked learning resources based on areas for improvement
- Comparison against class average (optional, teacher-controlled)
- Student self-reflection section (students can add a response to feedback)

---

## Notes

The student summary is a high-trust surface. Teachers depend on it to communicate fairly and clearly with students and parents. The design must feel professional, unambiguous, and aligned with good pedagogical practice.

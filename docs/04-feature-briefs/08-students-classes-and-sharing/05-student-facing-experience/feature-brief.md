# Feature Brief: Student-Facing Results Experience

## Metadata

| Aspect | Detail |
|--------|--------|
| **Feature Name** | Student-Facing Results Experience |
| **Feature ID** | `student-facing-experience` |
| **Priority** | High |
| **Status** | Baseline V3 Brief |
| **Ownership** | Product, Engineering, Design |
| **Related Features** | `share-links`, `student-assessment-relationships` |
| **Data Sensitivity** | Critical - Student marks and feedback |
| **User Type** | Students (read-only access via share link) |

---

## Overview

When a student clicks a share link, they are taken to a **Results Page** that displays their assessment results in a clean, reassuring, mobile-friendly interface.

The Results Page shows:
- Assessment name and submission date
- Overall mark and percentage
- Question-by-question marks and feedback
- Teacher annotations and comments
- Optional: comparison to class average (if enabled by teacher)

The Results Page is **read-only**, **non-interactive** (no editing, no navigation to other students), and **student-focused** (simplified UI, no internal metadata or operational detail).

---

## Product Rationale

### Why this matters
- Students need to see their results clearly and understand their performance.
- Results page must feel trustworthy and professional (reflects on teacher and school).
- Mobile access is essential (students access results on phones).
- Simplified interface (no editing controls, no confusion about next steps).
- Page should be reassuring and constructive, not punitive or confusing.

### Relationship to product goals
- Supports teacher trust (results are presented professionally to students).
- Simplifies student experience (no login, no navigation, no options - just results).
- Enables asynchronous sharing (students access results on their own time).
- Protects privacy (students see only their own results).

---

## Scope: What's included

### Page content

#### Header section
- Assessment name (e.g. "Mid-term Algebra Test")
- Submission date or marking date (e.g. "Marked on 15 March 2026")
- Optional: class or cohort label (e.g. "Year 10 English")

#### Score summary
- Overall mark (e.g. "18 / 20")
- Percentage (e.g. "90%")
- Grade letter or band (optional, if teacher uses rubric-based grading)
- Optional: class average and student's position (e.g. "Average: 15/20, You: 18/20")
- Confidence indicator (optional, if available from AI marking)

#### Question breakdown
- For each question/answer:
  - Question text or identifier (e.g. "Question 1", "Part A")
  - Mark awarded (e.g. "5/5")
  - Feedback from teacher (e.g. "Great use of evidence")
  - Annotations or highlighted sections (if applicable)
  - Rubric criteria and scores (if rubric-based)

#### Summary feedback
- Overall comments from teacher
- Encouragement and actionable next steps (optional)
- Areas of strength and areas for improvement

#### Optional sections (teacher-configurable)
- Model answer or reference solution (with permission)
- Links to learning resources
- Re-submission instructions (if applicable)

---

## Scope: What's explicitly NOT included

- Student login or authentication.
- Ability for students to submit work or resubmit.
- Comments or dialogue between student and teacher (messaging feature, separate).
- Ability for students to download or print results (see UX notes for recommendation).
- Comparison with other students' results (privacy).
- Editing or contesting marks (handled by feedback, not this feature).
- Navigation to other assessments or other students' results.

---

## User journeys

### Journey 1: Student receives and accesses share link
1. Student receives share link in email or LMS (e.g. from bulk email feature).
2. Student clicks the link.
3. Page loads, showing results for their submission.
4. No login required, immediate access.

### Journey 2: Student reviews marks and feedback
1. Page loads with score summary at the top.
2. Student scrolls down to see question breakdown.
3. For each question, student sees mark and feedback.
4. Student reads teacher's comments and any annotations.
5. Optional: student sees overall summary feedback and encouragement.

### Journey 3: Student compares to class average (if enabled)
1. If teacher has enabled "show class average", results page displays:
   - "Your mark: 18/20 (90%)"
   - "Class average: 15/20 (75%)"
2. Student can see how they performed relative to peers (without seeing peers' names or individual marks).
3. No ranking or percentile data is shown (privacy-respecting).

### Journey 4: Student accesses via mobile device
1. Student opens share link on phone.
2. Page is responsive and readable on small screen.
3. Text is sized appropriately, buttons are touch-friendly.
4. Question breakdown may collapse into accordions for mobile (expandable).
5. Student can read all content without scrolling excessively.

---

## Key rules and constraints

### Privacy and scope
- Student sees **only** their own results.
- Student does not see other students' marks, names, or feedback.
- Student does not see class ranking or percentile information.
- Student does not see internal metadata (confidence scores, AI model name, processing notes).

### Read-only interface
- No editing buttons, no "Save" or "Submit" actions.
- No navigation to other students, assessments, or pages.
- No options for resubmission, appeals, or contesting marks (handled separately, if at all).

### Content visibility
- Teachers decide what information to display on the Results Page.
- Marks and feedback are always shown (core requirement).
- Teacher can optionally enable: class average, rubric details, model answer, next steps.

### Mobile responsiveness
- Page must be readable and usable on screens as small as 375px wide.
- Touch targets (buttons, links) must be at least 44px × 44px.
- Scrollable content should be smooth and performant.
- No heavy images or animations that slow down load time on mobile networks.

### Performance
- Page must load in < 2 seconds on a 4G mobile connection.
- Must work offline (cached) or show graceful error if link cannot be resolved.

### Accessibility
- Page must meet WCAG 2.1 AA standards.
- Heading hierarchy is correct (h1 for assessment name, h2 for sections).
- Color is not the only indicator of meaning (e.g. marks and feedback are not indicated by color alone).
- Content is readable in high contrast mode.
- Screen reader announces all marks, feedback, and annotations.

### Branding and tone
- Page should feel professional and part of the teacher's school or institution.
- Optional: allow teacher to add school logo or branding.
- Tone should be encouraging and constructive (not punitive or negative).
- Language should be simple and clear (British English).

---

## Acceptance criteria

1. **Share link access**: Student can click a valid share link and immediately view their results without login. Page loads in < 2 seconds. Invalid, revoked, or expired links show a clear error message.

2. **Score summary**: Results page displays overall mark (e.g. "18/20"), percentage (e.g. "90%"), and optional grade. Information is displayed clearly and prominently at the top of the page.

3. **Question breakdown**: For each question/answer, page shows question text/identifier, mark awarded, and teacher feedback. Questions are clearly separated (cards, sections, or lines).

4. **Annotations**: If teacher has added annotations (highlights, comments) to the submission, they are displayed in context (e.g. highlighted text with comment bubble).

5. **Summary feedback**: If teacher has added overall summary feedback, it is displayed clearly (separate section below question breakdown). Feedback is visible and easy to read.

6. **Mobile responsive**: Page is fully functional and readable on devices as small as 375px wide. Text is sized appropriately, buttons are touch-friendly, and scrolling is smooth.

7. **Read-only interface**: No editing controls, buttons, or options for student interaction are visible. Student cannot navigate to other assessments or students. Page is display-only.

8. **Privacy**: Student sees only their own results. Page does not display names, marks, or feedback for other students. Class average (if shown) is anonymised (no peer identification).

9. **Class average (optional)**: If teacher enables "show class average", page displays student's mark and class average side-by-side without revealing other students' individual marks or ranking.

10. **Accessibility**: Page meets WCAG 2.1 AA standards. Heading hierarchy is correct. Content is readable in high contrast. Screen reader announces all marks, feedback, and questions.

11. **Performance**: Page loads in < 2 seconds on 4G mobile networks. Assets are optimised for size and performance. No heavy images or blocking scripts.

---

## Content examples

### Example 1: Simple numeric marking
```
Assessment: Year 10 Algebra Test
Marked: 15 March 2026

Your Score: 18 / 20 (90%)

Question 1 (5 marks): 5 / 5 ✓
Excellent work. Your explanation was clear and thorough.

Question 2 (5 marks): 5 / 5 ✓
Strong understanding of the concept. Well done.

Question 3 (5 marks): 4 / 5
Good attempt. You made a small error in the final step.
Remember to double-check your arithmetic.

Question 4 (5 marks): 4 / 5
Good answer. Next time, include more working to show your reasoning.

Overall Feedback:
Well done on this assessment. You've demonstrated strong understanding
of algebraic manipulation. Focus on showing all your working steps to
make your reasoning clear. Keep up the good work!
```

### Example 2: Rubric-based marking
```
Assessment: Year 8 Essay: "The Industrial Revolution"
Marked: 14 March 2026

Your Score: 8 / 10 (Grade: A)

Content Knowledge
Your mark: 3 / 3
You demonstrated excellent subject knowledge with specific examples.

Analysis and Reasoning
Your mark: 3 / 3
Your analysis was thoughtful and well-supported. Strong work.

Structure and Clarity
Your mark: 2 / 2
Clear introduction and conclusion. Good paragraph organisation.

Grammar and Spelling
Your mark: 0 / 2
Several spelling errors and grammatical issues. Please proofread carefully next time.

Overall Feedback:
Excellent essay overall. Your understanding of the topic is clear,
and your examples are well-chosen. Next time, spend extra time
proofreading to catch spelling and grammar errors. Well done!
```

---

## Data model notes

The Results Page is derived from existing data structures:
- Assessment (name, subject, rubric definition if applicable)
- Submission (student ID, assessment ID, uploaded content)
- Marks (question-level marks, total mark, percentage)
- Feedback (question-level feedback, summary feedback, annotations)

No new database tables are required. The Results Page is a read-only view layer built on top of existing marking data.

---

## UI/UX notes

### Layout
- Single-column, vertical scrolling layout.
- Header: assessment name, submission date, score summary.
- Body: question breakdown with marks and feedback.
- Footer: summary feedback and optional next steps.
- Sufficient white space and clear visual hierarchy.

### Color and typography
- Use a clean, professional color palette.
- Body text: readable serif or sans-serif font, 16px minimum on mobile.
- Headings: clear hierarchy (h1, h2, h3).
- Marks and feedback should be in a slightly different color or style (but not color-only differentiation).
- Use checkmarks or badges to highlight achieved marks, but don't rely on green=good alone.

### Mobile design
- Stacked layout for mobile.
- Question breakdown may collapse into expandable cards or accordions (click to reveal feedback).
- Score summary is sticky at top for easy reference while scrolling.
- Buttons and links should have generous padding (touch-friendly).

### Print-friendly
- While print is out of scope, design should be print-friendly as a bonus (good CSS media query).
- Recommendation: add a "Print" button that opens browser print dialog.

### No navigation
- No menu, no sidebar, no "Back" button (student is in a read-only view).
- Page should feel like a final destination, not a starting point.

### Branding (optional)
- Teacher can optionally upload a school logo or branding colour.
- Logo appears at top of page (optional).
- Branding should be subtle and not distract from content.

---

## Implementation notes

- Results Page is a stateless, public-facing route (requires only valid share link token).
- Fetch submission, marks, feedback, and assessment data based on share link token.
- Render data into a clean HTML template.
- Use CSS for responsive design (mobile-first approach).
- Consider static HTML generation (pre-render common results pages) for performance.
- Implement error handling for invalid/revoked/expired links.
- Optional: cache results page HTML for performance (invalidate on marking update).

---

## Success metrics

- Students can access and read their results in < 5 seconds from clicking the link.
- Page is usable and readable on mobile devices (no zooming required, no horizontal scroll).
- 100% of results pages load successfully for valid share links.
- 99%+ of students can understand their marks and feedback (measured via student satisfaction survey).

---

## Open questions / assumptions

1. **Class average display**: Should class average be shown by default, or only if teacher enables it? (Recommend: off by default, teacher can enable in assessment settings.)
2. **Model answer visibility**: Should model answers be included by default, or only if teacher uploads them? (Recommend: only if teacher explicitly uploads and chooses to display.)
3. **Print functionality**: Should there be a "Print this page" button? (Recommend: yes, as a bonus feature for students who want a paper copy.)
4. **Re-submission link**: Should the results page include a link for students to resubmit work? (Recommend: only if teacher enables and configures a resubmission deadline.)
5. **Peer comparison**: Should the page show "You scored in the top 10%" or similar percentile data? (Recommend: no, privacy concern. Show class average only, not ranking.)
6. **Branding**: Should teachers be able to customise the page appearance (colors, logos, footer)? (Recommend: optional feature, start with sensible defaults.)

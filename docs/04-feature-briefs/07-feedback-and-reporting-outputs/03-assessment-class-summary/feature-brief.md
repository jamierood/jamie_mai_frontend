# Assessment Class Summary

| Attribute | Value |
|-----------|-------|
| **Feature** | Assessment Class Summary |
| **Stage** | 07 - Feedback and Reporting Outputs |
| **Priority** | Medium |
| **Status** | Draft |
| **Owner** | Product |
| **Last Updated** | 2026-03-31 |

---

## Overview

The assessment class summary provides teachers with a high-level view of class-wide performance on a single assessment. It synthesises data across all students to reveal patterns, strengths, and areas of concern at the class level.

Class summaries help teachers understand:
- How the class performed overall (average, distribution)
- Which questions or topics were challenging
- Common misconceptions or gaps
- Which students need additional support
- Where re-teaching or consolidation may be needed

This view supports reflection, lesson planning, and reporting to leadership.

---

## User stories

### As a teacher
- I want to see the overall class average and how marks are distributed
- I want to identify which questions the class struggled with most
- I want to see common strengths and common areas for improvement
- I want to spot students who are significantly below average and may need support
- I want to export this summary for reporting to parents or leadership
- I want insights that help me plan next steps for the class

### As a school leader (future)
- I want to see class performance summaries to understand pedagogical impact
- I want to compare performance across multiple assessments or classes
- I want to identify areas where additional resources or support are needed

---

## Scope

### In scope

- **Mark distribution and statistics**: Class average, median, mode, range, standard deviation; visual representation (histogram, distribution graph)
- **Per-question analysis**: Question-by-question breakdown showing class average performance on each question, question difficulty ranking
- **Question performance flagging**: System highlights questions where class average is significantly below expectations (e.g. below 60% or below target threshold)
- **Common strengths and weaknesses**: AI-derived or teacher-confirmed summary of what the class did well and where gaps exist
- **Student performance bands**: Visual or tabular display of how many students scored in different bands (e.g. 0-40%, 40-60%, 60-80%, 80-100%)
- **Outlier identification**: Flagging of students who scored significantly above or below class average
- **Feedback synthesis**: Option to view aggregated themes from student feedback (e.g. "10 students were marked down for not showing working")
- **Classroom-level insights**: Observations about the assessment itself (e.g. time pressure, clarity of questions)
- **Export and sharing**: Class summary can be exported as PDF or printed for records/reporting

### Out of scope

- Cross-assessment or longitudinal analysis (future feature)
- Student comparison or ranking (remains teacher-controlled; no public leaderboards)
- Automated remediation assignments (out of Marking.ai scope)
- Real-time class dashboards during marking (may add in future)
- Predictive analytics or trend forecasting

---

## Acceptance criteria

1. **Mark distribution and statistics**: The class summary displays class average (mean), median, and mark range. A visual representation (histogram or distribution graph) clearly shows how many students scored in each band (e.g. quartiles or standard bands). Statistics are calculated accurately across all marked students in the assessment.

2. **Per-question performance analysis**: For each question, the summary shows: question number/title, class average mark (as percentage and raw), number of students who achieved full marks, and flagging of questions where class average is significantly below expectation. Questions are ranked by difficulty (lowest average first).

3. **Flagging of concerning questions**: Questions where the class average is below a configurable threshold (default: 60%) or significantly below the expected mark are highlighted for teacher attention. This helps identify topics that need re-teaching or clarification.

4. **Strengths and weaknesses summary**: The system generates a brief narrative or bullet-pointed summary of class-wide strengths and areas for improvement, synthesised from feedback. Teachers can edit or customise this summary. The summary is constructive and focused on learning outcomes, not judgement.

5. **Student performance bands**: A clear visual or tabular display shows how students are distributed across performance bands (e.g. 0-40%, 40-60%, 60-80%, 80-100%). This helps the teacher quickly identify how many students are struggling, secure, or excelling.

6. **Outlier identification and support flags**: The system identifies and lists students who scored significantly above or below class average (e.g. more than 1.5 standard deviations). These students may need extension work or additional support; the summary flags them for teacher action.

7. **Professional export quality**: The class summary can be exported as a PDF or printed and is formatted professionally. The export includes all key statistics, charts, and narrative; it is suitable for sharing with school leaders or parents (with appropriate student anonymisation if needed).

---

## Technical requirements

- Class summary data is calculated on-demand from all marked submissions in an assessment
- Calculations are accurate and respect partial marking, zero-mark submissions, and late submissions
- Visual charts (histograms, graphs) are generated dynamically and render correctly in web and PDF formats
- Summary generation does not require re-marking or AI re-processing (reuses stored mark data)
- System gracefully handles edge cases (all students score the same, only 1 student marked, assessment not yet complete)

---

## Design constraints

- Visualisations must be readable on screen and in print
- Charts must include axis labels, legends, and data labels where appropriate
- Summary narrative must be concise (1-2 paragraphs) to encourage reading
- No student names or identifying information in the summary (unless teacher explicitly chooses to include a named performance list)

---

## Success metrics

- 70%+ of teachers view the class summary after completing marking
- Teachers report class summary informs their next lesson planning decisions
- Average time to review class summary is under 3 minutes
- 50%+ of class summaries are exported for records or reporting
- Teachers find class summary data accurate and actionable

---

## Dependencies

- Stage 1: Marking workflow (marks for all students and questions)
- 01-student-feedback-output: Feedback data for common theme synthesis
- 02-student-summary: Individual student data feeds into class aggregation
- Statistical/charting library: For distribution and performance visualisation

---

## Future enhancements

- Cross-assessment performance tracking (how this class performed across multiple assessments)
- Comparison against curriculum benchmarks or national data (where available)
- Trend analysis (performance improvement over time)
- Linked resources for re-teaching common weaknesses
- Optional peer comparison (class A vs. class B on same assessment, teacher-controlled)

---

## Notes

The class summary is a tool for reflection and improvement, not for public ranking or student comparison. Design must support constructive, data-informed teaching decisions. Data accuracy and appropriate interpretation are critical.

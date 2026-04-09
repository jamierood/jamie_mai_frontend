# Output Configuration

| Attribute | Value |
|-----------|-------|
| **Feature** | Output Configuration |
| **Stage** | 07 - Feedback and Reporting Outputs |
| **Priority** | Medium |
| **Status** | Draft |
| **Owner** | Product |
| **Last Updated** | 2026-03-31 |

---

## Overview

Output configuration enables teachers and organisations to control what appears in student summaries, reports, and exports. Teachers can customise tone, language, appearance, and content without requiring technical intervention. Sensible defaults reduce cognitive load; optional customisation serves diverse teaching contexts and preferences.

Configuration applies to both individual assessments (per-teacher choices) and organisation-wide defaults (future: workspace-level settings).

---

## User stories

### As a teacher
- I want feedback to sound encouraging rather than formal
- I want to add my school name and logo to exported reports
- I want to choose whether to show grades, percentages, or marks (or all three)
- I want to exclude certain questions from reports if I marked them separately
- I want to control whether feedback is visible in the student summary
- I want simple toggle options, not complex configuration menus

### As a school leader (future)
- I want to set school-wide defaults for how reports are formatted
- I want to ensure all exported reports include our school branding
- I want to control which data elements (grades, percentages) are visible to students

---

## Scope

### In scope

- **Feedback visibility and tone**: Option to include/exclude feedback from student summaries; tone guidance options (e.g. encouraging, formal, developmental) that influence feedback generation
- **Grade/mark display options**: Choice of how to display performance: marks only, percentage only, grade only, or combinations (e.g. "15/20 (75%)")
- **Content inclusion/exclusion**: Toggle to include/exclude: per-question breakdown, feedback, strengths/areas for improvement section, class comparison (if applicable)
- **School branding and headers**: Ability to upload school logo, add school name, customise footer text, select colour scheme (primary colour for branding)
- **Language and regional settings**: Selection of British English, other regional variants, date format (DD/MM/YYYY vs. others), decimal separator (full stop vs. comma)
- **Assessment-level configuration**: Per-assessment customisation (e.g. this assessment uses formative feedback, no grades)
- **Question visibility**: Option to mark certain questions as "not included in final report" (e.g. practice questions, withdrawn questions)
- **Summary tone and formality**: Control over how feedback and summary language is pitched (student age group, formality level)
- **Student-facing vs. teacher-facing configuration**: Different settings for what students see vs. what teachers see in their review interface

### Out of scope

- Deep customisation of report layout or design (future: template builder)
- Custom CSS or HTML editing by teachers
- Configuration at the individual submission level (settings are assessment-level or organisation-level)
- Multi-language feedback generation (only English/French in this phase; translation future feature)
- Custom grading scales or non-standard grade formats (future enhancement)

---

## Acceptance criteria

1. **Feedback configuration**: Teachers can choose to include or exclude feedback in student summaries. If included, teachers can select tone guidance (encouraging, formal, developmental) that influences how feedback is generated. The choice is saved per assessment and applied to all student summaries from that assessment.

2. **Grade/mark display options**: Teachers can select how marks are displayed in summaries and exports: marks only (e.g. "15/20"), percentage only (e.g. "75%"), grade only (e.g. "A"), or combined (e.g. "15/20 (75%, A)"). The selection is applied consistently across all student summaries and exports for that assessment.

3. **Branding and header customisation**: Teachers (or admins, future) can upload a school logo and enter school name. These appear on all exported PDFs and print-friendly views. Footer text (e.g. "For more information, contact...") is customisable. Branding choices are stored and reused across assessments.

4. **Question inclusion/exclusion**: Teachers can mark questions as "exclude from summary" (e.g. for practice or withdrawn questions). Excluded questions do not appear in student summaries, class summaries, or exports, but marks are preserved in internal records. Inclusion/exclusion is noted in the assessment configuration.

5. **Language and formatting settings**: Teachers can select British English spelling and grammar. Date format defaults to DD/MM/YYYY. These settings are applied consistently across all summaries and exports for that assessment (future: organisation-wide defaults).

6. **Student-facing content control**: Teachers can toggle visibility of specific summary sections for students: per-question marks (yes/no), per-question feedback (yes/no), class comparison data (yes/no), strengths/areas for improvement (yes/no). This allows teachers to share summaries customised to their pedagogical approach.

7. **Assessment-level configuration ease**: Configuration is completed in a simple, scannable interface (not a long form). Teachers can make choices via toggles, dropdowns, and text input. Configuration is optional; defaults are sensible and work for most assessments. Changes to configuration apply to all future summaries for that assessment (historical summaries are not retroactively changed).

---

## Technical requirements

- Configuration is stored per assessment (metadata in assessment record)
- Configuration includes: tone, grade display format, included questions, branding details, student-visible sections, language settings
- Defaults are set at the system level and can be overridden at the assessment level
- Future: organisation-level defaults override system defaults for users in that organisation
- Configuration changes do not affect already-generated summaries (new summaries pick up updated config)
- UI uses standard form controls (toggles, dropdowns, text inputs); no custom configuration language

---

## Design constraints

- Configuration UI must be concise and scannable (max 5-7 options visible at once)
- Defaults should be appropriate for most use cases; optional customisation available via "advanced" or expandable sections
- Help text explains each option briefly (1-2 sentences)
- Configuration interface is available in the assessment setup workflow and via assessment settings

---

## Success metrics

- 60%+ of teachers customise at least one output setting per assessment
- Teachers spend less than 2 minutes on output configuration per assessment
- Branding upload is used by 40%+ of organisations (future workspaces)
- Customised settings are understood correctly by teachers (feedback/surveys confirm)
- Configuration errors (e.g. excluding all questions accidentally) are prevented by UI validation

---

## Dependencies

- Stage 1: Assessment creation workflow (configuration is part of assessment setup)
- 01-student-feedback-output: Tone setting influences feedback generation
- 02-student-summary: Configuration options apply to summary generation
- 03-assessment-class-summary: Configuration affects class summary visibility
- 04-export-formats: Configuration applies to all exports

---

## Future enhancements

- Organisation-wide default settings (workspace feature)
- Report template builder (teachers design custom layouts)
- Conditional configuration (e.g. "if question X is marked, show this feedback section")
- Configuration presets (e.g. "formative assessment", "summative assessment", "practice questions")
- Student-level preferences (e.g. allow students to choose how they see their feedback)

---

## Notes

Simplicity is key. Too many configuration options create decision fatigue and cognitive overload. Defaults should work for 80% of cases; advanced options should be discoverable but not forced. Configuration is a enabler of personalisation, not a barrier to use.

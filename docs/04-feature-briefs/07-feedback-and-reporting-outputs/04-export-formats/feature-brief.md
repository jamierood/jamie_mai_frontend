# Export Formats

| Attribute | Value |
|-----------|-------|
| **Feature** | Export Formats |
| **Stage** | 07 - Feedback and Reporting Outputs |
| **Priority** | High |
| **Status** | Draft |
| **Owner** | Product |
| **Last Updated** | 2026-03-31 |

---

## Overview

Export formats enable teachers to move marks, feedback, and summaries out of Marking.ai into other tools (gradebooks, parent portals, student learning platforms) and into printable, shareable documents. Exports are high-trust outputs that represent the product to parents, students, and school leadership—they must be professional, accurate, and reliable.

Supported formats include: PDF (per-student report, class summary), CSV/Excel (marks spreadsheet for gradebook import), and print-friendly web views.

---

## User stories

### As a teacher
- I want to export student summaries as PDFs to share with students and parents
- I want to export marks in CSV or Excel format to import into my school's gradebook
- I want to export a class summary as a PDF for reporting
- I want to print student reports directly from the browser
- I want exported files to look professional and be immediately usable
- I want bulk export (all students in one go) for time efficiency
- I want to customise what's included in exports (e.g. exclude certain questions, add school header)

### As a parent
- I want to receive a clear, professional PDF report of my child's performance
- I want the report to be easy to understand and print-friendly

### As a school administrator
- I want marks exported to our student information system in a format our system can import
- I want class summaries for reporting to governors or external bodies

---

## Scope

### In scope

- **PDF export – student summary**: Export an individual student's summary (marks, feedback, strengths/areas for improvement) as a professional, print-friendly PDF
- **PDF export – class summary**: Export the class-wide summary as a PDF for teacher records and reporting
- **CSV/Excel export – marks spreadsheet**: Export all student marks for an assessment in CSV or Excel format suitable for gradebook import. Includes student identifier, per-question marks, total mark, percentage, grade (if applicable)
- **Bulk PDF export**: Export summaries for all students in an assessment as a batch operation. Returns a ZIP file containing individual PDFs or a combined PDF with one section per student
- **Print-friendly web view**: Render student summaries and class summaries in a print-friendly stylesheet so teachers can print directly from the browser
- **Export customisation**: Teachers can choose to include/exclude sections (feedback, strengths, class data), add school branding (logo, header, footer text), select date format, choose language (future)
- **Export quality and consistency**: All exports maintain the same professional styling, readable fonts, correct colours, proper pagination, and metadata
- **Export filename and metadata**: Exported files have meaningful names (e.g. "StudentName_AssessmentTitle_Marks.pdf") and include embedded metadata (export date, student name, assessment title, class name)

### Out of scope

- Exports to third-party platforms via API (future integration feature)
- Automated scheduled exports
- Real-time export progress tracking for single files (bulk exports do show progress)
- Exporting in formats other than PDF, CSV, Excel
- Embedded video or interactive elements in PDF exports

---

## Acceptance criteria

1. **PDF export – student summary quality**: Student summaries export as professional, single-document PDFs that fit on 1-2 pages. All marks, feedback, and summary information are included and formatted clearly. PDFs are readable on screen and print correctly without layout breaks. Exported PDFs include the student name, assessment title, and date.

2. **CSV/Excel export – gradebook compatibility**: Marks are exported in CSV or Excel format with one row per student and one column per question (plus student identifier, total, percentage, grade if applicable). Column headers are clear and meaningful. The export is compatible with common school gradebook systems (Google Sheets, Excel, school SIS). Character encoding is correct (UTF-8); no data corruption or special-character issues.

3. **Bulk PDF export – efficiency and usability**: Teachers can export summaries for all students at once. The system generates and packages PDFs as a downloadable ZIP file or combined PDF. The operation is queued and asynchronous (does not block the interface). Teachers receive progress feedback and a download link when ready. File naming within the archive is consistent and meaningful.

4. **Customisation and branding options**: Teachers can choose to include or exclude feedback sections, customise header/footer text (school name, date, custom message), select page orientation, and control whether student names are included in exports. Branding options (logo, school colour, font) are applied consistently.

5. **Print-friendly web rendering**: Student and class summaries are optimisable for printing via browser. When printed, they produce output equivalent in quality to PDF exports. Page breaks are handled correctly; no content is cut off. Print stylesheets are properly defined.

6. **Export metadata and traceability**: All exported files include embedded metadata (export date, exported by username, assessment details, student identifiers). This metadata is visible in file properties and helps with record-keeping and audit trails.

7. **Error handling and retry**: If an export fails (e.g. PDF generation error), the user is informed clearly and offered options to retry or try an alternative format. Partial exports are not silently delivered; the system ensures completeness before delivering files.

---

## Technical requirements

- PDF generation uses a reliable backend service (e.g. Puppeteer, wkhtmltopdf, or similar) capable of rendering complex layouts
- CSV/Excel export uses a library like `csv-writer` or `xlsx` with proper encoding and validation
- Bulk exports are handled as background jobs (see 06-report-generation-jobs) with progress tracking
- Exports do not include sensitive internal data (no AI confidence scores, no internal UUIDs, no system metadata)
- All file operations respect file size limits and storage quotas
- Exported files are stored temporarily and available for download for a reasonable period (e.g. 7 days)

---

## Design constraints

- PDF layout must be responsive to variable content length (short feedback vs. long feedback)
- No reliance on external web resources (images, fonts) that could break downloads in offline scenarios
- Font choices must be suitable for screen and print (prefer web-safe fonts or embedded fonts)
- Page margins and font sizes must be readable (minimum 10pt body text, 14pt headings)
- Colours must be accessible (WCAG AA) and print correctly in greyscale if printed in B&W

---

## Success metrics

- 70%+ of marked assessments have at least one export generated
- Average time from request to download is under 2 minutes (for bulk exports)
- 95%+ of exported files are error-free and immediately usable
- Teachers report exports look professional and require no reformatting
- Bulk exports for 30-student classes complete within 5 minutes
- CSV exports are successfully imported into gradebooks 90%+ of the time

---

## Dependencies

- Stage 1: Marking workflow (marks data)
- 01-student-feedback-output: Feedback data for PDF exports
- 02-student-summary: Summary generation (reused for PDF export)
- 03-assessment-class-summary: Class summary data for export
- 05-output-configuration: Customisation options
- 06-report-generation-jobs: Job orchestration for bulk exports
- PDF generation service/library (backend)
- CSV/Excel library

---

## Future enhancements

- Export to Google Classroom, Canvas, Blackboard (via API integration)
- Scheduled automatic exports (e.g. export marks every Friday)
- Export templates (teachers can create custom layouts)
- Embedded student photos in PDFs (if student image data available)
- Multi-language exports
- Zipped exports with supporting materials (rubric, answer key, marking guide)

---

## Notes

Exports represent the product to parents, students, and administrators. Quality, professionalism, and reliability are non-negotiable. All exports must be thoroughly tested across browsers, devices, and printers. Failed exports must never be silently delivered; completeness and accuracy are more important than speed.

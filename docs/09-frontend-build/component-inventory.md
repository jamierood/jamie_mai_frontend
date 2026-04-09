# Component Inventory

Practical inventory of components expected for the MVP. Divided into shared UI primitives and Marking.ai-specific components.

Use this as a build checklist and reference when deciding where a component lives.

---

## Shared UI (`/src/components/ui`)

These are generic, reusable across any product.

| Component | Purpose | Key variants/states |
|---|---|---|
| Button | Primary action trigger | primary, secondary, ghost, destructive; sizes sm/md/lg; loading state |
| IconButton | Compact icon-only action | sizes sm/md; tooltip support |
| Badge | Status/value indicator | colours: neutral, success, warning, error, info; sizes sm/md |
| Modal | Overlay dialog | sizes sm/md/lg; closeable; prevents outside click optionally |
| Input | Text input | default, error, disabled; with optional label and helper text |
| Combobox | Searchable select | single select; search filtering; empty state |
| Select | Dropdown select | single select; option groups |
| FileUpload | Drag-and-drop + button upload | idle, dragging, uploading, complete, error states |
| Table | Data table | sortable columns, row click handler, medium density |
| TableRow | Single table row | default, hover, selected states |
| Tabs | Tab navigation | horizontal; active indicator |
| Chip | Inline label/tag | colours: neutral, success, warning, error |
| Tooltip | Hover/focus reveal | positioning: top, bottom, left, right |
| Avatar | User avatar | initials fallback; sizes sm/md/lg |
| Dropdown | Menu overlay | positioned; item groups; dividers |
| Breadcrumb | Navigation trail | clickable segments; truncation |
| Pagination | Page navigation | previous/next; page numbers; light treatment |
| Sidebar | Collapsible nav rail | wide/thin states; expand/collapse control |
| TopBar | Page-level top bar | flexible slot layout |
| EmptyState | Zero-content placeholder | icon, copy, CTA |
| Skeleton | Loading placeholder | line, block, table row variants |
| Collapsible | Expand/collapse section | controlled open/closed; animated |
| ProgressIndicator | Step/stage display | linear stages; current/complete/pending states |

---

## Marking.ai-specific (`/src/components/marking-ai`)

These encode product logic and data shapes specific to Marking.ai.

| Component | Purpose | Notes |
|---|---|---|
| SubmissionRow | Single row in submissions table | Composes Badge, Chip; handles status-specific rendering |
| SubmissionMiniTable | Compact recent submissions (Home) | 3-row max; "View all" link |
| UploadModal | Full upload workflow modal | Composes Modal, Combobox, FileUpload; step flow |
| MarkSummaryHeader | Top-of-page mark overview | Total mark, percentage, assessment, student, confidence |
| SectionBlock | Collapsible question section | Section title, section mark, confidence; wraps QuestionBlocks |
| QuestionBlock | Single question with all content | Question text, answer area, mark, feedback, rationale, confidence |
| StudentAnswerArea | Text/PDF toggle answer view | Text view + PDF framed viewer; toggle control |
| FeedbackBlock | Strengths + Improvements display | Two-column or stacked; list format |
| RationaleBlock | AI rationale/evidence display | Expandable if long; visible by default |
| ConfidenceBadge | Subtle confidence indicator | high/medium/low; hover explanation |
| MarkBadge | Mark fraction display | "3/5" format; badge styling |
| RightRail | Collapsible side rail | Collapsed stub; expanded state; sticky behaviour |
| RailConfidenceSummary | Confidence overview in rail | Aggregated confidence; review cues |
| RailSectionNavigator | In-page section nav | Section links; reflects open/closed state; sticky |
| RailAssistantArea | Assistant prompts in rail | Suggested prompts; text input |
| AssistantModal | Command-style assistant overlay | Greeting, prompts, input; page-aware |
| AvatarMenu | User menu dropdown | Profile, Settings, Logout stubs |
| FailedRowInfo | Failure reason + suggestion | Inline in table row or expandable |
| NavItem | Sidebar navigation item | Icon + label (wide) / icon only (thin); active state |
| BrandMark | Logo / wordmark | Full logo (wide nav) / icon only (thin nav) |

---

## Build order suggestion

A practical order for implementation:

1. **Shell first**: Sidebar, TopBar, layout shells
2. **Shared primitives**: Button, Badge, Modal, Table, Input, Tabs
3. **Home page**: EmptyState, SubmissionMiniTable, welcome layout
4. **Upload modal**: UploadModal with Combobox and FileUpload
5. **Submissions page**: SubmissionRow, tabs, filters, pagination
6. **Mark Details**: MarkSummaryHeader, SectionBlock, QuestionBlock, StudentAnswerArea, FeedbackBlock
7. **Right rail**: RightRail, RailSectionNavigator, RailConfidenceSummary, RailAssistantArea
8. **Assistant**: AssistantModal

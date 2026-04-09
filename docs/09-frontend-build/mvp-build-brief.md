# MVP Build Brief

## Scope

This brief covers the first frontend workflow of Marking.ai V3:

- Home page
- Submissions page
- Upload modal
- Mark Details page (with right-hand rail)

Frontend only. Mock data only. No backend integration.

## Product direction

Use **Balanced Workspace** as the base design direction. Layer in subtle trust cues from **Trust & Review First** — confidence indicators, review-supportive language, and light verification affordances. The result should feel like a calm, structured teacher workspace with built-in trust, not a chatbot or AI toy.

---

## Overall shell and navigation

### Sidebar navigation

The sidebar supports two states: **wide** and **thin**.

- Wide state: icon + label (no descriptions or subtext)
- Thin state: icons only
- Mark Details uses thin nav by default
- Nav can be collapsed and expanded manually
- Collapse/expand control sits at the top of the sidebar
- Wide nav shows the full Marking.ai logo/wordmark
- Thin nav shows an icon-only brand treatment

### Nav items

- Home
- Submissions

### Sidebar blocks

Below the nav items, the sidebar includes:

- **Monthly usage block**: shows usage bar and "X of Y submissions used" (e.g., "18 of 30 submissions used"). Visible in wide state; hidden in thin state.
- **Profile block**: shows user avatar/initials, name, and email. Visible in wide state; condensed to avatar only in thin state.

### Start marking button

"Start marking" is a prominent button in the sidebar, not a nav item. It opens the Upload modal. Styled as a primary CTA button, visually distinct from nav items. Visible in both wide (full button with label) and thin (icon-only button) states.

### Active state

Subtle background highlight + small active rail indicator on the left edge.

### Icon style

Use Untitled UI icons consistently throughout.

---

## Top bar

- No global search
- Assistant trigger in the top bar (opens command-style modal overlay)
- Avatar menu stub (Profile, Settings, Logout — placeholder items)

### Home top bar

Page title/context area, assistant trigger, avatar area.

### Mark Details top bar

Breadcrumb/context area, submission title, quick actions.

---

## Home page

- Page title: "Home"
- Welcome copy: "Welcome back, {Name}"
- Subline: "Review marking results or start a new submission."
- Primary CTA: "Start marking" button (opens Upload modal)
- Home is a minimal launchpad, not a dashboard
- No recent submissions table on Home — the sidebar "Start marking" button and the Submissions page handle these flows

### Empty state

When no submissions exist:

- Light icon or illustration
- Explanatory copy
- Helper steps/guidance
- "Start marking" CTA

---

## Upload modal

Triggered from: Home CTA ("Start marking") and sidebar "Start marking" button.

### Flow

1. Select an existing assessment (searchable combobox) **or** upload a new assessment
2. Upload a submission file
3. Click "Get marked"

### Behaviour

- Existing assessment selection uses a searchable combobox
- Include light helper copy: uploaded assessments can be reused later
- Upload supports drag-and-drop and standard file picker buttons
- Clicking outside the modal closes it, unless an upload is already in progress
- After "Get marked": modal shows upload/creation progress, then routes to Submissions page

---

## Submissions page

### Tabs

Above the table:

- All
- Processing
- Complete
- Failed

### Assessment filter

Dropdown select to filter by assessment.

### Table columns

| Column | Notes |
|---|---|
| Student | Student name |
| Assessment | Assessment title |
| Created | Timestamp |
| Mark | Badge + fraction for completed; dash for processing/failed |
| Progress | Progress bar with percentage for processing rows; "Ready to review" text for completed rows; "Failed" for failed rows |
| Status | Current status |
| Actions | Context-sensitive primary action + overflow/kebab menu |

### Table density

Medium.

### Progress stages (teacher-friendly language)

- Uploading
- Preparing
- Marking
- Ready to review

### Status states

- Completed state language: **Ready to review**
- Failed rows: show short failure reason + suggested next step
- Processing rows: show current progress stage

### Row behaviour

- Row click opens Mark Details
- Clicking action controls does not trigger row navigation
- Completed rows: mark shown as chip (badge + percentage)
- Processing rows: dash in Mark column
- Failed rows: dash in Mark column

### Actions column

- Context-sensitive primary actions (e.g., "Review" for completed, "Retry" for failed)
- Overflow/kebab menu for secondary actions

### Pagination

Include light pagination treatment even with small mock data.

---

## Mark Details

Mark Details is the primary academic review surface.

### Page structure

1. **Mark summary** at the top — slightly more prominent treatment, but no extra teacher-friendly sentence. Shows overall mark, percentage, assessment title, student name.
2. **Section structure**: Question 1, then Question 1.1, 1.2, etc.
3. All sections expanded by default
4. Sections can be collapsed/hidden
5. Section headers show: section title + section mark summary

### Layout

Two-column layout within the main content area:

- **Left column**: question list/navigator. Shows all questions with their number, truncated question text, and mark (e.g., "Question A1 — 1/1"). Clicking a question scrolls/navigates to that question in the main content area. The active question should be visually indicated. This navigator is sticky and scrolls independently.
- **Right column (main content)**: the full question-by-question review content, scrollable.

The overall canvas should be wider with more constrained content blocks inside it. The content should breathe but not sprawl.

### Question-level content

Each question block shows:

- **Question text**
- **Student answer** (toggleable between Text and PDF view)
- **Mark** (badge + fraction, e.g., "3/5")
- **Feedback**: split into Strengths and Improvements
- **Rationale/evidence**: visible by default
- **Confidence badge**: subtle badge label (e.g., "High confidence", "Review suggested"). No tooltip or hover explanation needed.
- **Edit button**: exists but no edit mode yet

### Student answer area

- Toggle between **Text** and **PDF** view
- PDF: framed viewer-style area
- Text: lightly formatted document-style block
- Should feel like reviewable document content, not raw data

### Question metadata

Stronger metadata label row on each question block — clear visual separation between question text, answer, and AI-generated content.

### Confidence

- Shown subtly at both section and question level
- Style: subtle badge label only (e.g., "High confidence", "Review suggested"). No tooltip or hover explanation.

### Top-right actions

- Back to submissions
- Edit (visual only)
- Export (visual only)
- Retry processing (visual only for failed submissions)

---

## Right-hand rail (Mark Details)

### Structure

The right-hand rail sits alongside the main Mark Details content.

- **Collapsible**: when collapsed, a thin stub remains with icons to reopen
- **Default width**: medium — enough to be useful, not so wide it crowds the main content
- **Expandable**: can grow wider to become a meaningful second workspace
- Layout must ensure main content remains readable at all rail widths

### Content model (hybrid)

Near the top:

- Confidence summary
- Light review cues
- Very light rubric/mark scheme snippets

Below:

- Assistant prompts/help area
- Suggested prompts (page-aware)

### Section navigator

- In-page section navigator within the rail
- Helps jump between sections
- Lightly reflects open/closed section state
- Uses sticky behaviour thoughtfully

### Sticky behaviour

The right rail and/or navigator can be sticky. Main section/question content below the fold must still scroll practically.

---

## Assistant

### Top-bar modal (primary)

The assistant's main UI is a large command-style modal overlay triggered from the top bar.

- Restrained, not chatbot-like
- Greeting
- Page-aware suggested prompts
- Text input
- Optional light fake conversational feel

### Suggested prompts (page-aware)

Examples:

- "Explain this mark"
- "Show issues with this submission"
- "Help me prepare feedback"

### Right-rail assistant area

The assistant also appears in a lighter form within the right-hand rail on Mark Details — suggested prompts and a text input, not a full chat window.

---

## Avatar menu

Placeholder items:

- Profile
- Settings
- Logout

---

## States and realism

### Mock data

- Subject context: GCSE Geography
- 4 submissions total: 1 processing, 1 failed, 2 completed
- Full mark details payload for one completed submission

### Failed state

- Short failure reason + suggested next step
- Retry action is visual only (does not change row state in this MVP)

### Empty state

- Icon or light illustration
- Explanation of what this page is for
- Helper steps/guidance
- "Start marking" CTA

---

## Scope exclusions

Do not build:

- Full Assessments workspace
- Review Queue
- Jobs workspace
- Insights/analytics dashboards
- Students & Classes
- Billing or Settings as real screens
- Onboarding flows
- Workspace management
- Internal admin tools
- Advanced assistant workflows
- Full edit/history systems
- Moderation workflows
- Speculative future-state controls
- Broad empty future navigation areas

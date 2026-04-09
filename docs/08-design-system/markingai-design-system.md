# Marking.ai Design System
## 1. Purpose
This document is the source of truth for how Marking.ai should look, feel, and behave.
It exists to help humans and Claude Code build a product that is:
- teacher-friendly
- trustworthy
- modern
- premium
- clearly AI-native
- consistent across every surface
This is not a loose moodboard. It is a practical working spec. Claude Code should follow the rules in this document unless a specific product requirement justifies an exception.
This document should be used alongside:
- stage documents
- feature briefs
- screen briefs
- Figma references
- the component layer in the repo
Feature briefs define **what the product must do**.
Screen briefs define **what the user must see and interact with**.
This design system defines **how the product should feel, behave visually, and express those decisions consistently**.
---
## 2. Product Intent
### Core promise
Marking.ai gives teachers accurate marks and feedback back in seconds, ready to review and share with students.
### Emotional outcome
After using the product, a teacher should feel:
- a weight off their shoulders
- impressed by the speed
- confident in the output
- in control of the final result
- excited to use it again
### Product character
Marking.ai should feel:
- calm
- intelligent
- credible
- efficient
- polished
- supportive
- quietly confident
Marking.ai should not feel:
- generic SaaS
- corporate enterprise software
- old-fashioned school admin software
- gimmicky AI demo ware
- cluttered or hyperactive
---
## 3. Primary Users
### Primary ICP
Individual high-school teachers.
### Also supported
- primary school teachers
- lecturers
- training centres
- tutors
- students in read-only mode
- school or organisation workspaces
- internal Marking.ai employees/admins
The system must support single-teacher use from day one, while being designed with school and team workspaces baked in early.
---
## 4. Product Architecture Principles
The product should support these workspace models:
- single teacher workspace
- school or organisation workspace
- student read-only access via share link
- internal admin/operator views
Role-aware patterns must be anticipated from the start.
### Initial roles
- teacher
- student
- admin
- Marking.ai employee
---
## 5. Design Principles
### 5.1 AI is the product
AI is not a hidden implementation detail. Marking.ai should feel AI-native and agent-powered.
Users should understand that intelligent agents are working on their behalf, while the interface keeps them informed and in control.
### 5.2 Trust over cleverness
When the product must choose between looking impressive and being trustworthy, choose trustworthy.
### 5.3 Speed should feel visible
Users must feel that work is happening. Async actions should expose progress, stages, and outcomes wherever possible.
### 5.4 Simplicity first, detail on demand
Default surfaces should feel light, soft, and clear. Dense information should appear progressively where the user needs it.
### 5.5 Human review is part of the workflow
The product must encourage human review at key trust points rather than pretending the machine is always right.
### 5.6 Consistency compounds confidence
The more often users see familiar patterns for reviewing, editing, exporting, sharing, and resolving issues, the faster they will trust the system.
### 5.7 Friendly and credible wins
The product should feel positive and human without becoming casual, childish, or fluffy.
---
## 6. Priority Workflows
Design decisions should optimise for these workflows in this order:
1. Marking submissions
2. Uploading submissions and marking guides
3. Viewing marks and feedback
4. Agent-based actions
5. Editing feedback
6. Editing marking guides
7. Remarking
8. Exporting reports and summaries
9. Sharing with students
10. Purchasing a plan
11. Viewing billing history and usage
When in doubt, optimise for the first three.
---
## 7. Core Interaction Model
### Primary AI pattern
The main interaction model is:
- one primary Marking.ai assistant
- agents running visible marking jobs
- embedded AI actions across the interface
- optional assistant surfaces where useful
### Primary review model
The default review mode is:
- submission by submission
The secondary review mode is:
- question by question
The UI should support switching between these views with a simple, obvious control such as a segmented toggle or compact view switcher.
### Editing model
The primary editing experience should be:
- structured review surfaces with inline block editing
The system may later support richer document-comment style workflows, but the design system should optimise first for:
- speed
- clarity
- consistency
- easy QA
- straightforward export/share behaviour
---
## 8. Mandatory Review Moments
The design system must strongly support review at these moments:
- verifying the marking guide is correct and thorough
- reviewing marking outputs before final use
- reviewing extracted page splits in batch uploads
- reviewing outputs that have been flagged for attention
These moments should feel deliberate, not buried.
---
## 9. Information Density Model
### Default density guidance
- Dashboard / home: low to medium
- Submission review: medium
- Question-level review: medium to high
- Insights / analytics: medium
- Billing / settings: low
Rule: do not make a dense page dense everywhere. Concentrate detail in the part of the interface where the user is actively working.
---
## 10. Layout System
### Standard layout patterns
The app should mainly use:
- collapsible sidebar + workspace
- dashboard cards where applicable
- document-style review screens
- modals where appropriate
- tables for structured lists and bulk actions
### Hard rules
- Do not use double side panels.
- Do not open a side panel over another side panel.
- Do not open a modal over another modal unless there is no viable alternative.
- Avoid multiple competing primary CTAs on the same surface.
- Use submenus, overflow menus, or secondary surfaces for lower-priority actions.
### Preferred structure
Each screen should have a clear hierarchy:
- screen purpose
- main action or status
- primary work surface
- secondary actions
- supporting details
---
## 11. Navigation
### Global navigation
Use a left sidebar as the primary app navigation.
The sidebar should support:
- collapse / expand
- clear active state
- predictable section grouping
- room for workspace switching later
### Suggested primary nav areas
- Assessments
- Marks and submissions
- Students
- Insights
- Billing / Usage
- Settings
### Navigation behaviour
- Keep top-level navigation stable.
- Avoid changing global nav structure based on page context unless role permissions require it.
- Do not hide important workflows behind mystery navigation.
---
## 12. Visual Direction
### Overall style
The visual system should feel:
- soft and minimal
- premium and restrained
- modern and clean
- friendly without being childish
### Current UI direction
The existing product already has a useful base:
- soft blue-accented interface
- clean left-nav + workspace pattern
- lightly data-dense tables
- modern SaaS structure
The new system should evolve this into a more distinctive AI-native product.
### Stylistic cues
- generous spacing
- subtle layering
- rounded corners
- calm surfaces
- clean typography
- restrained shadows
- controlled use of accent colour
- strong contrast for important data and actions
### Inspiration references
Use these products as directional references, not templates:
- Claude desktop
- Linear
- Shopify / Polaris
- Untitled UI
Interpretation:
- Claude desktop → calm intelligence and AI-native confidence
- Linear → precision, restraint, strong interaction quality
- Shopify / Polaris → practical UX judgement, especially for density and operational clarity
- Untitled UI → polished modern SaaS foundation, consistency, and high-quality UI patterns
---
## 13. Colour System
### Colour strategy
Use a semantic token system first, not arbitrary colour usage.
Assume a palette direction based on:
- current Marking.ai blue-led brand cues
- a polished, modern palette in the spirit of Untitled UI
### Token groups
Define at minimum:
- brand / accent
- background
- surface
- surface-muted
- text-primary
- text-secondary
- border
- success
- warning
- danger
- info
- focus
- overlay
### Colour rules
- Never use raw hex values directly in implementation unless defining tokens.
- Brand colour should guide the experience, not flood it.
- Status colours must be clear but not neon.
- Confidence and review states must feel informative rather than alarming by default.
### Review/risk states
Prefer calm labels and gentle signalling such as:
- Review recommended
- Needs review
- Low confidence
- Rubric mismatch
- Low evidence
Do not overuse risk badges across the UI.
---
## 14. Typography
### Tone of typography
Typography should feel clean, readable, modern, and serious enough for educational work.
### Principles
- prioritise legibility over personality
- support long-form feedback comfortably
- support dense table views without feeling cramped
- use clear scale differences between headings, labels, metadata, and body copy
### Guidance
- Headings should be clear and purposeful, not oversized for drama.
- Body text should remain highly readable in long feedback sections.
- Metadata should be quieter but still legible.
- Use tabular numerals where mark values, scores, or percentages need alignment.
---
## 15. Spacing, Radius, Elevation, and Tokens
The design system should define a full token foundation, including:
- spacing scale
- radius scale
- typography scale
- shadow scale
- icon sizing rules
- chart colour rules
- z-index layering rules
- motion tokens
### Style direction
- spacing: generous but not wasteful
- radius: soft and modern
- elevation: subtle, mostly for separation rather than drama
- borders: light and clean
---
## 16. Motion and Delight
### Motion style
Use soft premium motion.
Motion should feel:
- smooth
- purposeful
- polished
- reassuring
Avoid motion that feels bouncy, toy-like, or distracting.
### Best uses of motion
- job progress transitions
- upload progress
- state changes after agent completion
- reveal of successful results
- subtle emphasis on newly available outputs
- lightweight hover and focus behaviour
### Reduced motion
All motion must degrade gracefully for users who prefer reduced motion.
---
## 17. Copy and Content Style
### Voice
Copy should be:
- friendly
- credible
- positive
- plainspoken
- slightly witty only where there is room
### Language rules
- Use British English.
- Be clear and concise.
- Prefer plain language over technical jargon.
- Never sound robotic or overhyped.
- Avoid making the AI sound magical or infallible.
### Examples of good tone
- "Marking in progress"
- "Review recommended"
- "Your feedback is ready"
- "We spotted a few places worth checking"
### Examples to avoid
- "Your results have been flawlessly generated"
- "Sit back while our revolutionary AI handles everything"
- overly corporate or empty microcopy
---
## 18. AI Job and Agent Design Patterns
AI progress is a first-class design primitive.
The system must define reusable patterns for:
- marking jobs
- upload processing jobs
- extraction jobs
- retry states
- completed states
- warning / flagged states
- interrupted / failed states
### Each job surface should support
- title
- current state
- current step
- overall progress
- timestamps where useful
- expandable detail
- flags / warnings
- next recommended action
### Suggested job states
- Queued
- Preparing
- Uploading
- Extracting
- Reviewing splits
- Matching rubric
- Marking answers
- Generating feedback
- Finalising
- Complete
- Review recommended
- Failed
- Retrying
### Hard rules
- Always show a visible processing state for meaningful async AI actions.
- Never leave users staring at a spinner with no context for long-running jobs.
- Prefer named stages over generic loading indicators.
- Show progress in real time where technically possible.
---
## 19. Component Priorities
The design system must define high-quality reusable patterns for:
- tables
- review cards
- status badges
- progress steppers
- job cards
- upload flows
- filters
- segmented toggles
- modals and drawers
- bulk action bars
- inline editors
- annotations
- export actions
- share actions
### 19.1 Tables
Tables are a critical product component.
Tables should support:
- clear hierarchy
- bulk selection
- sorting
- filtering
- row actions
- status visibility
- responsive degradation
Rules:
- Keep row actions tidy.
- Do not overload cells with too many badges or controls.
- Preserve scanability.
- Important values such as marks, progress, and status should stand out.
### 19.2 Status badges
Status badges must be calm, readable, and consistent.
Status badges should visually distinguish:
- progress state
- success state
- warning / review state
- failure state
### 19.3 Progress steppers
Use progress steppers for multi-stage AI jobs, onboarding, and upload flows.
### 19.4 Inline editing
Inline editing should feel fast and low-friction.
Rules:
- preserve surrounding context
- make save state obvious
- provide undo/cancel where possible
- avoid jumping users into unnecessary modal editors
### 19.5 Filters
Filters should be powerful but unobtrusive.
Use progressive disclosure for advanced filters.
---
## 20. Upload Experience Rules
Upload is one of the most important trust surfaces in the product.
The design system must support:
- single submission upload
- batch submission upload
- assessment + mark scheme upload
- PDF upload
- Word document upload
- review of extracted page splits before processing
### Upload principles
- make supported file types obvious
- provide immediate confirmation when files are recognised
- expose progress clearly
- show where the user is in the flow
- surface extraction issues early
- make retry paths obvious
### Batch upload rules
For batch upload, the review of extracted pages / splits must feel deliberate and trustworthy.
Use:
- page thumbnails or structured previews where possible
- obvious split boundaries
- clear edit controls
- warnings when page ranges look suspicious
---
## 21. Review Workspaces
The system should define two first-class review surfaces:
### A. Submission review workspace
Primary mode.
Optimised for:
- reviewing one student submission end to end
- seeing marks and feedback in context
- editing outputs quickly
- remarking when needed
- exporting or sharing
### B. Question-level review workspace
Secondary mode.
Optimised for:
- reviewing one question across multiple submissions
- identifying patterns or outliers
- adjusting consistency
- resolving flagged answers
These should be linked by a simple toggle, not treated as separate products.
---
## 22. Student View and Sharing
Student-facing pages should be:
- read-only
- clean
- reassuring
- mobile friendly
- visually aligned to the teacher product
### Sharing model
The primary share model is:
- share-link based
The product must also support:
- bulk email to students
- bulk copy/share actions where relevant
### Student page rules
- resemble the teacher review view, but simplified
- remove editing controls entirely
- keep marks and feedback easy to scan
- support mobile use well
- do not expose internal confidence or operational tooling unless intentionally designed for that audience
---
## 23. Export and PDF Design
Exports are part of the design system, not an afterthought.
The design system must define rules for:
- printable layouts
- PDF report styling
- summary exports
- student-facing export formatting
### Export principles
- preserve hierarchy clearly
- avoid cramped layouts
- ensure marks and feedback remain readable in print/export form
- keep branding subtle and premium
- make exported artifacts feel deliberate and polished
---
## 24. Onboarding and Conversion
Onboarding is a high-priority conversion surface.
### Goal
Users should reach an "aha" moment quickly.
### Strong candidate wow moments
- watching the agent mark work in real time or through meaningful live updates
- viewing the first completed mark and feedback output
### Rules
- reduce setup friction
- guide users toward successful first value fast
- keep onboarding visually encouraging
- explain progress clearly during the first AI job
- make the free submission allowance visible without making the interface feel pushy
The current commercial model should support a free allowance, such as 20 free submissions, before upgrade.
---
## 25. Billing and Usage
Billing surfaces should feel simple, calm, and trustworthy.
Show:
- plan name
- usage
- remaining allowance / credits where relevant
- billing history
- upgrade paths
### Rules
- avoid aggressive upsell patterns
- make value clear
- keep purchase flows polished and low-friction
---
## 26. Responsive Behaviour
### Device strategy
Desktop first.
But the system must remain mobile friendly for:
- uploads where practical
- viewing feedback
- student share pages
- basic review tasks
### Responsive rules
- desktop is the full-featured experience
- mobile should not feel broken or forgotten
- tables must degrade thoughtfully on smaller screens
- important actions must remain reachable without clutter
- student pages should work especially well on mobile
---
## 27. Accessibility
The design system should explicitly target:
- WCAG AA as default
- keyboard-friendly core flows
- reduced motion support
- screen-reader compatibility for key surfaces
### Minimum requirements
- sufficient colour contrast
- visible focus states
- semantic structure
- accessible labels for important controls
- no colour-only meaning for critical statuses
---
## 28. Technical Defaults for Claude Code
### Default implementation assumptions
- Next.js
- TypeScript
- Tailwind CSS
- Untitled UI React as the primary UI/design-system foundation
- Figma MCP as the visual/layout reference layer
- shadcn/ui available as a supporting component source where useful
- TanStack Query for server-state patterns
- Supabase for auth, database, storage, and realtime where relevant
- Vercel as default hosting for the app layer
- background workers/services for AI jobs and long-running orchestration
### Architecture guidance
The web app should not be treated as the place where long-running AI work actually happens.
Preferred separation:
- web app for product UI and request initiation
- worker/orchestration layer for parsing, marking jobs, retries, and long-running AI operations
- realtime or near-realtime job updates back into the app
### Component implementation hierarchy
When building UI, Claude Code should follow this order:
1. Reuse existing base UI components from `components/ui/`
2. Reuse existing composed app components from `components/shared/`
3. Create product-specific components in `components/features/` where needed
4. Avoid one-off UI patterns if an existing component can be adapted cleanly
### Relationship to feature briefs and screen briefs
- Feature briefs define product behaviour, rules, and acceptance criteria
- Screen briefs define what the user sees, which actions exist, what data appears, and which states must be handled
- Figma MCP provides the visual/layout reference
- Untitled UI React provides the coded UI baseline
- This design system defines the principles and interaction standards that should guide implementation across all of them
### Implementation rules
- use design tokens, not raw values
- use semantic colour classes/tokens
- prefer reusable components over one-off page-specific UI
- expose async state clearly
- keep role-aware patterns in mind
- preserve consistent layout logic across screens
---
## 29. Hard Rules for Claude Code
- Use design tokens. Do not hardcode raw styling values unless defining tokens.
- Prioritise a soft, premium, AI-native feel.
- Use British English in UI copy.
- Always expose meaningful async processing state for AI actions.
- Do not stack side panels over side panels.
- Do not stack modals over modals unless unavoidable.
- Avoid multiple competing primary CTAs on the same surface.
- Prefer inline editing over nested dialogs for review workflows.
- Design for submission review first, question review second.
- Keep student views read-only and simplified.
- Treat upload, review, and first-result moments as premium trust surfaces.
- Build with consistency across app, student share pages, and exports.
- Default to calm clarity over visual noise.
- Do not hide critical statuses or flags.
- Make agent progress a visible, reusable pattern across the product.
---
## 30. Guidance Where Judgement Is Needed
When this document does not specify an exact answer:
- favour clarity over novelty
- favour trust over flair
- favour progressive disclosure over clutter
- favour consistency over local optimisation
- favour practical UX judgement in the spirit of Shopify Polaris
When choosing between two valid patterns, ask:
- Will a teacher understand this immediately?
- Does this increase trust in the marking process?
- Does this reduce friction in the core workflow?
- Will this scale across more surfaces later?
If the answer is not clearly yes, choose the simpler pattern.
---
## 31. Future Extensions
This design system should be able to extend to:
- school workspaces
- richer admin/operator tooling
- enhanced annotation experiences
- more advanced analytics and insight surfaces
- additional exports and reports
- future marketing/help-centre alignment if needed
The core app should remain the priority.
---
## 32. Summary
Marking.ai should feel like a premium AI marking workspace for teachers.
It should be:
- warm but serious
- modern but not generic
- intelligent but not mysterious
- efficient but still human
- detailed where needed, calm by default
The product must visibly show intelligent work happening, while keeping teachers in control of the outcomes that matter most.

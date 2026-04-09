# Screen Brief
## 1. Screen metadata
### Screen name
[Populate]
### Category
[Populate]
### Related feature brief(s)
- [Link or reference the relevant feature brief(s)]
### Status
[Draft / In review / Approved / In build / Complete]
### Primary user
[Populate]
---
## 2. Purpose
### What is this screen for?
[Explain the purpose of the screen in plain English]
### Why does it exist?
[What job is the user trying to complete here?]
### Where does it sit in the journey?
[What happens before and after this screen?]
---
## 3. Design and reference inputs
### Figma / design reference
[Reference the Figma frame / flow / section]
### Visual/layout guidance
- Figma is the visual and layout reference
- Do not copy placeholder content literally from design assets
- Product-specific content and behaviour in this brief take precedence over placeholder design copy
### Related UI patterns
- [Populate if relevant]
---
## 4. Entry points
### How does the user get here?
- [Populate]
### Navigation source(s)
- [Populate]
### Preconditions
- [Populate]
---
## 5. Layout zones
Break the screen into its main visible regions.
### Zone 1
**Name:** [Populate]
**Purpose:** [Populate]
### Zone 2
**Name:** [Populate]
**Purpose:** [Populate]
### Zone 3
**Name:** [Populate]
**Purpose:** [Populate]
[Add as needed]
---
## 6. Components on screen
List the major components that appear on the screen.
- [Component name]
- [Component name]
- [Component name]
For each major component, define the details below.
---
## 7. Data shown in each component
### Component: [Name]
**Purpose**
[Populate]
**User-facing label/title**
[Populate]
**Data shown**
- [Populate]
- [Populate]
- [Populate]
**Data source**
[Table / API / derived value / static copy / computed state]
**Logic / calculation**
[Explain how the value is determined]
**Empty/fallback behaviour**
[What appears if data is missing or zero]
---
### Component: [Name]
**Purpose**
[Populate]
**User-facing label/title**
[Populate]
**Data shown**
- [Populate]
**Data source**
[Populate]
**Logic / calculation**
[Populate]
**Empty/fallback behaviour**
[Populate]
[Repeat as needed]
---
## 8. Actions available
### Primary actions
- [Populate]
### Secondary actions
- [Populate]
### Row / contextual actions
- [Populate]
For each action, specify:
- action label
- who can perform it
- what it does
- where it leads / what it updates
- success behaviour
- error behaviour
---
## 9. Filters, sorting, and search
### Search
- What fields are searchable?
- What is the intended behaviour?
### Filters
- [Populate]
### Sorting
- [Populate]
### Persistence
- [Should these controls persist or reset?]
---
## 10. States
### Loading state
[Describe what the user sees]
### Empty state
[Describe what the user sees]
### Success state
[Describe confirmation behaviour]
### Error state
[Describe what the user sees and can do]
### Partial/incomplete state
[If relevant]
### No permission / restricted state
[If relevant]
---
## 11. Permissions and visibility
### Who can see this screen?
[Populate]
### Who can act on it?
[Populate]
### Hidden or disabled elements by role/state
- [Populate]
### Sensitive/private information rules
- [Populate]
---
## 12. Backend / data mapping
Map visible UI elements to backend structures.
### UI element → data mapping
- [UI element] → [source table/entity/field/derived logic]
- [UI element] → [source table/entity/field/derived logic]
- [UI element] → [source table/entity/field/derived logic]
### Write actions
- [Action] → [what record/entity it creates or updates]
### Data fetching notes
- [What should be fetched upfront vs lazily]
---
## 13. Component references
This section is where the Untitled UI React layer should be referenced more directly.
### Reuse guidance
- Prefer base primitives from `components/ui/`
- Prefer shared compositions from `components/shared/`
- Place product-specific composed UI in `components/features/`
- Do not recreate common UI patterns from scratch if a suitable existing component exists
- If a new reusable pattern is needed, create it in the correct layer rather than embedding it only in the page
### Likely reused patterns
- [Populate, e.g. page header, data table, tabs, modal, badge, filter bar, dropdown menu]
### New components likely needed
- [Populate if relevant]
---
## 14. Responsive behaviour
### Desktop behaviour
[Populate]
### Tablet behaviour
[Populate]
### Mobile behaviour
[Populate]
### Important responsive constraints
[Populate]
---
## 15. Acceptance criteria
1. [Clear, testable screen-level requirement]
2. [Clear, testable screen-level requirement]
3. [Clear, testable screen-level requirement]
4. [Clear, testable screen-level requirement]
5. [Clear, testable screen-level requirement]
---
## 16. QA scenarios
### Happy path
- [Populate]
### Edge cases
- [Populate]
### Permission checks
- [Populate]
### Responsive checks
- [Populate]
### Failure checks
- [Populate]
---
## 17. Open questions
- [Populate]
- [Populate]
- [Populate]
---
## 18. Final screen summary
[Write a concise summary of what the screen should show, what the user can do on it, what data drives it, and what done looks like]

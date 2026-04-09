# UI Rules

Code-facing rules for building and organising UI in this repo.

## Folder ownership

| Folder | Contains | Rule |
|---|---|---|
| `/src/components/ui` | Shared UI primitives | Generic, reusable, no product logic |
| `/src/components/marking-ai` | Product-specific components | Marking.ai workflows, layouts, data shapes |
| `/src/layouts` | Page layout shells | App shell, sidebar, top bar, rail layouts |
| `/src/pages` | Page-level composition | Thin files that compose layouts + components |

## Reuse before rebuild

Before creating a new component, check if an existing primitive in `/src/components/ui` covers the need. Extend existing components through props or variants rather than duplicating.

If two or more pages use the same pattern, extract it. Don't leave reusable patterns trapped inside page files.

## No duplicate primitives

There should be exactly one Button, one Badge, one Modal, one Table, etc. in `/src/components/ui`. Product-specific variations are built by composing or wrapping these primitives in `/src/components/marking-ai`, not by creating parallel versions.

## Icons

Use the Untitled UI icon family exclusively. Do not mix icon libraries. Store icon components or references in `/src/assets/icons/untitled-ui`.

Reference `/design-system/icon-reference.md` for the expected set.

## Spacing and radius

Use one consistent spacing scale (e.g., 4px base). Use one consistent radius logic (e.g., small/medium/large tokens). Do not mix arbitrary values across components.

## Colour

Use semantic colour tokens for status, confidence, and actions. The palette should be restrained — mostly neutrals, typography, and spacing doing the heavy lifting. Accent and semantic colours used purposefully, not decoratively.

Confidence states use a consistent colour mapping: high = green/positive, medium = amber/neutral, low = red/attention.

## Component API principles

- Components accept data via props
- Keep prop APIs simple — don't over-configure before it's needed
- One component per file as default
- Co-locate tightly coupled helper components only

## Avoid premature abstraction

Don't build a generic `<DataDisplay>` wrapper when you only have one use case. But equally, don't hardcode submission-specific logic into a table component that should be generic.

The test: if a component makes sense outside Marking.ai, it belongs in `/src/components/ui`. If it requires knowledge of marks, submissions, or assessments, it belongs in `/src/components/marking-ai`.

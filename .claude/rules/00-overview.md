# Project Overview

Outwin is a Next.js 15 (App Router) site (React 19, Tailwind CSS v4 and Styled Components both
present as styling deps) backed by Sanity CMS, mid-refactor (see `specs/001-frontend-refactor/`)
to separate routes, reusable UI, and domain features.

## Refactor Governance

The refactor is governed by `.specify/memory/constitution.md` (v1.0.0) — read it before making
structural changes:

- **Preserve existing design** (colors/typography/layout/UX) unless explicitly asked to change
  it — violating this is a **breaking change requiring explicit user approval**.
- Refactor incrementally, not a rewrite.
- Sanity remains the content source of truth for the marketing site.
- Code quality: TypeScript best practices, reusable components, keep files small.
- Performance first: optimize images, reduce bundle size, prefer Server Components.
- Testing: don't reduce existing coverage; add tests for new business logic.
- When trade-offs conflict, priority order is: Business continuity > Existing UX > Brand
  consistency > Maintainability > Performance > Developer convenience.

## Refactor Status

`specs/001-frontend-refactor/` has `spec.md`, `plan.md`, `tasks.md`, and `data-model.md`.
Per `tasks.md`, the refactor is **not yet complete** — CMS visual-regression verification,
UI/features visual verification, dead-code removal, a full test-suite re-run, and a
post-refactor Lighthouse audit are all still unchecked.

The working tree is also mid-way through an **uncommitted route-group rename** (marketing →
`(main)`, studio-admin → `(dashboard)/studio`, plus a new `(auth)` group).

## Additional Context

For technologies, project structure, shell commands, and other details, read the current plan:
`specs/001-frontend-refactor/plan.md`

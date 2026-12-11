# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]

**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Refactor the Outwin frontend architecture to separate pages, reusable UI components, and business features. We will use Playwright for visual regression testing to guarantee a 0% difference and divide large components based on a strict separation of data-fetching and UI rendering. Sanity CMS remains the source of truth for all content.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript 5, React 19

**Primary Dependencies**: Next.js 15, Tailwind CSS, Styled Components, Sanity CMS

**Storage**: Sanity CMS

**Testing**: Jest + React Testing Library (Unit), Playwright (Visual Regression)

**Target Platform**: Web (Next.js server-side / client-side)

**Project Type**: Web application

**Performance Goals**: Stable or improved LCP, FID, CLS. 0% visual regression.

**Constraints**: Do not rewrite. Divide large components.

**Scale/Scope**: Frontend architecture refactoring of existing marketing pages.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Design**: Does the plan preserve existing colors, typography, layouts, and UX?
- [x] **Methodology**: Is this an incremental improvement/refactor rather than a rewrite?
- [x] **Performance**: Does the plan prioritize performance (image optimization, bundle size, Server Components)?
- [x] **Content**: Is content driven by Sanity rather than hardcoded?
- [x] **Testing**: Does the plan maintain or improve existing test coverage?
- [x] **Architecture**: Does the plan move towards a clear folder structure with reusable components and separation of UI/business logic?

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)
```text
src/
├── app/
├── components/
│   ├── ui/
│   └── layouts/
├── features/
│   ├── [domain_1]/
│   └── [domain_2]/
├── hooks/
├── lib/
├── types/
└── providers/

tests/
├── unit/
└── visual/
```

**Structure Decision**: Refactoring the existing Next.js 15 structure to separate pages from UI components and business features, per the architectural goals.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |

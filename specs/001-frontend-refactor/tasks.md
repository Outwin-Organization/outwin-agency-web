---
description: "Task list for Frontend Architecture Refactoring"
---

# Tasks: Frontend Architecture Refactoring

**Input**: Design documents from `specs/001-frontend-refactor/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 [P] Create target directory structure (`src/app`, `src/components/ui`, `src/components/layouts`, `src/features`, `src/hooks`, `src/lib`, `src/types`, `src/providers`)
- [x] T002 Configure path aliases in `tsconfig.json` to support the new modular structure (e.g., `@/components`, `@/features`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Install Playwright dependencies for visual regression testing
- [x] T004 Configure Playwright in `playwright.config.ts`
- [x] T005 Write baseline visual regression tests for existing marketing routes in `tests/visual/`
- [x] T006 Run Playwright to capture pre-refactor visual snapshots (`npx playwright test --update-snapshots`)
- [x] T007 Run a baseline Lighthouse performance audit on the key marketing routes and record scores

**Checkpoint**: Foundation ready - visual safety net is established.

---

## Phase 3: User Story 1 - Maintain Site Navigation and Experience (Priority: P1) 🎯 MVP

**Goal**: Ensure all routes and the overall site navigation remain functionally and visually identical.

**Independent Test**: Can be fully tested by running visual regression tests on the main routes.

### Implementation for User Story 1

- [x] T008 [US1] Move existing Next.js pages into the clean `src/app/` structure (if not already properly contained)
- [x] T009 [US1] Extract generic layout wrappers (Header, Footer, Navigation) into `src/components/layouts/`
- [x] T010 [US1] Update imports in `src/app/layout.tsx` to reference the new layout component paths
- [x] T011 [US1] Run visual regression tests to verify navigation and layouts are intact

**Checkpoint**: At this point, routing and layouts are decoupled but fully functional.

---

## Phase 4: User Story 2 - Maintain Content Rendering from CMS (Priority: P1)

**Goal**: Keep the Sanity CMS integration fully functional for all content without hardcoding.

**Independent Test**: Verify that content fetches correctly from Sanity and visual snapshots match.

### Implementation for User Story 2

- [x] T012 [P] [US2] Move all Sanity client configurations and generic fetchers to `src/lib/sanity/`
- [x] T013 [P] [US2] Move all Sanity types and schemas (if applicable) to `src/types/sanity/`
- [x] T014 [US2] Refactor data-fetching Server Components in `src/app/` to use the unified `src/lib/sanity/` utilities
- [ ] T015 [US2] Run visual regression tests to verify CMS content renders identically

**Checkpoint**: At this point, the CMS integration is centralized and decoupled from UI.

---

## Phase 5: User Story 3 - Isolate Reusable UI Components (Priority: P2)

**Goal**: Separate user interface components from business logic and page-specific layouts.

**Independent Test**: Generic UI elements reside in a shared library and contain no page-specific logic or data fetching.

### Implementation for User Story 3

- [x] T016 [P] [US3] Identify large monolithic components and split them, explicitly separating data-fetching/state logic from complex UI rendering
- [x] T017 [P] [US3] Move the newly isolated purely presentational components (e.g., buttons, typography, basic cards) to `src/components/ui/`
- [x] T018 [P] [US3] Move domain-specific business components (data/state layers) to `src/features/[domain]/` (e.g., `features/marketing/`)
- [x] T019 [US3] Update all imports across `src/app/` and `src/features/` to point to the new UI component locations
- [ ] T020 [US3] Run visual regression tests to verify UI and features are visually identical

**Checkpoint**: All user stories should now be independently functional and the codebase fully modularized.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T021 [P] Remove unused files, empty legacy directories, and dead code
- [x] T022 Run `npm run lint` and fix any import or TypeScript errors introduced during refactoring
- [ ] T023 Run full test suite (unit + visual) to confirm final baseline match
- [ ] T024 Run a post-refactor Lighthouse performance audit to confirm LCP, FID, and CLS scores are stable or improved
- [x] T025 Update `README.md` with the new architectural patterns and folder structure

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - Proceed sequentially in priority order (P1 → P1 → P2) or parallelize across different developers by domain route.
- **Polish (Final Phase)**: Depends on all user stories being complete

### Parallel Opportunities

- Creating directories and updating `tsconfig.json` can be done alongside Playwright setup.
- Once Playwright baseline is established, moving UI components (T017) and Sanity lib (T012) can be done in parallel before final assembly.

---

## Implementation Strategy

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready (Visual snapshots captured).
2. Add User Story 1 → Test independently → Deploy/Demo (Routing structure verified).
3. Add User Story 2 → Test independently → Deploy/Demo (CMS integration verified).
4. Add User Story 3 → Test independently → Deploy/Demo (UI modularity verified).
5. Each refactor step adds architectural value without breaking the visual baseline.

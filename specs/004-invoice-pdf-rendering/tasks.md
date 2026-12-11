# Tasks: Invoice PDF Rendering

**Input**: Design documents from `/specs/004-invoice-pdf-rendering/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Included because the specification requires focused validation and static checks for invoice rendering behavior.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify the existing project and identify the active invoice rendering files before implementation.

- [X] T001 Verify repository ignore/config setup for the existing Next.js/TypeScript project in .gitignore and eslint.config.mjs
- [X] T002 [P] Inspect the canonical invoice preview and PDF rendering entry points in src/app/invoices/[id]/preview/ and src/features/studio-admin/components/invoice-pdf.ts
- [X] T003 [P] Inspect existing invoice tests in __tests__/invoice-preview-contract.test.tsx and __tests__/invoice-whatsapp-actions.test.tsx

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the shared rendering rules that all invoice PDF stories depend on.

**CRITICAL**: No user story work can begin until this phase is complete.

- [X] T004 Add or update static contract coverage that forbids manual Arabic word/line/token reversal in __tests__/invoice-preview-contract.test.tsx
- [X] T005 Identify and remove obsolete RTL/string-reordering utilities from src/features/studio-admin/components/invoice-pdf.ts without changing invoice layout or business data flow
- [X] T006 Confirm invoice company identity and reusable PDF assets remain centralized in the existing invoice company configuration and invoice PDF asset path

**Checkpoint**: Foundation ready - text rendering changes can proceed without duplicate invoice logic.

---

## Phase 3: User Story 1 - Readable Bilingual Invoice PDF (Priority: P1) MVP

**Goal**: Arabic, English, mixed text, punctuation, and numbers render naturally without mojibake or reversed word order.

**Independent Test**: Generate or inspect an invoice containing Arabic clauses, English phrases, numbers, percentages, URLs, email addresses, and invoice numbers.

### Tests for User Story 1

- [X] T007 [P] [US1] Add mixed Arabic/English static assertions for Terms & Conditions and text helpers in __tests__/invoice-preview-contract.test.tsx

### Implementation for User Story 1

- [X] T008 [US1] Render Terms & Conditions from authored logical strings in src/features/studio-admin/components/invoice-pdf.ts
- [X] T009 [US1] Ensure invoice PDF text helpers in src/features/studio-admin/components/invoice-pdf.ts do not reverse Arabic, English, numbers, punctuation, or arrays
- [X] T010 [US1] Preserve Arabic-capable font usage for all invoice text in src/features/studio-admin/components/invoice-pdf.ts

**Checkpoint**: User Story 1 is fully functional and independently testable.

---

## Phase 4: User Story 2 - Stable Two-Page Official Layout (Priority: P1)

**Goal**: Preserve the current official invoice design while keeping page 1 for invoice details and page 2 for Terms & Conditions/stamp/signature/footer.

**Independent Test**: Compare preview, downloaded PDF, and print output for the same invoice.

### Tests for User Story 2

- [X] T011 [P] [US2] Add or update page-structure assertions for the invoice PDF definition in __tests__/invoice-preview-contract.test.tsx

### Implementation for User Story 2

- [X] T012 [US2] Confirm page 1 invoice content and page 2 terms-only content are not duplicated in src/features/studio-admin/components/invoice-pdf.ts
- [X] T013 [US2] Preserve current table header, alternating row, border, spacing, and visual identity styles in src/features/studio-admin/components/invoice-pdf.ts

**Checkpoint**: User Story 2 is functional and independently testable.

---

## Phase 5: User Story 3 - Correct Payment Status Presentation (Priority: P2)

**Goal**: Show exactly one payment status signal and one large centered watermark with the correct state color.

**Independent Test**: Generate invoices for paid, partial, unpaid, and cancelled states.

### Tests for User Story 3

- [X] T014 [P] [US3] Add or update status/watermark assertions in __tests__/invoice-preview-contract.test.tsx

### Implementation for User Story 3

- [X] T015 [US3] Verify payment status mapping and watermark output in src/features/studio-admin/components/invoice-pdf.ts

**Checkpoint**: User Story 3 is functional and independently testable.

---

## Phase 6: User Story 4 - Fast Repeat Generation (Priority: P3)

**Goal**: Reuse font and image assets after initial load so repeat generation does not hang or repeatedly convert static resources.

**Independent Test**: Open one invoice to warm assets, then open or regenerate another invoice.

### Tests for User Story 4

- [X] T016 [P] [US4] Add or update asset-cache assertions in __tests__/invoice-preview-contract.test.tsx

### Implementation for User Story 4

- [X] T017 [US4] Verify font/logo/stamp/signature caching in src/features/studio-admin/components/invoice-pdf.ts

**Checkpoint**: User Story 4 is functional and independently testable.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Validate the complete feature and remove dead code.

- [X] T018 Search the codebase for obsolete manual RTL utilities and string reversal in invoice PDF rendering paths
- [X] T019 Run focused Jest invoice validation for __tests__/invoice-preview-contract.test.tsx and __tests__/invoice-whatsapp-actions.test.tsx
- [X] T020 Run TypeScript validation with npx tsc --noEmit --pretty false and document any unrelated pre-existing failures
- [X] T021 Review implementation against specs/004-invoice-pdf-rendering/quickstart.md and record any manual browser/PDF validation limitations

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - blocks all user stories
- **User Stories (Phase 3+)**: Depend on Foundational completion
- **Polish (Phase 7)**: Depends on all implemented user stories

### User Story Dependencies

- **User Story 1 (P1)**: Starts after Foundational and is the MVP
- **User Story 2 (P1)**: Starts after Foundational and can be validated independently
- **User Story 3 (P2)**: Starts after Foundational and can be validated independently
- **User Story 4 (P3)**: Starts after Foundational and can be validated independently

### Parallel Opportunities

- T002 and T003 can run in parallel during setup
- T007, T011, T014, and T016 touch the same test file and should be coordinated sequentially by a single implementer despite being logically isolated test concerns
- Story implementation tasks touch the same invoice PDF file and should be applied sequentially by a single implementer
- Manual browser checks can run after automated validation

---

## Parallel Example: User Story 1

```bash
Task: "Add mixed Arabic/English static assertions for Terms & Conditions and text helpers in __tests__/invoice-preview-contract.test.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2.
2. Complete User Story 1.
3. Run focused Jest and TypeScript validation.
4. Manually inspect one invoice preview/download for Arabic and mixed English text order.

### Incremental Delivery

1. Fix logical text rendering and obsolete RTL utilities.
2. Validate two-page layout preservation.
3. Validate status/watermark behavior.
4. Validate cached asset reuse and warm generation behavior.
5. Run complete focused validation.

### Notes

- `[P]` tasks indicate logical independence, but tasks touching the same file must still be coordinated.
- Each task includes a concrete file path.
- Do not introduce a duplicate invoice preview page, duplicate PDF generator, or duplicate invoice lifecycle.

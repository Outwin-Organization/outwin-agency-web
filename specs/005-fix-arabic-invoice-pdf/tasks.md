# Tasks: Fix Arabic Invoice PDF Rendering

**Input**: Design documents from `/specs/005-fix-arabic-invoice-pdf/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/invoice-pdf-output.md](contracts/invoice-pdf-output.md), [quickstart.md](quickstart.md)

**Tests**: Focused regression and validation tasks are included because the specification requires visual rendering, copy/paste, and workflow validation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel because it touches different files and has no dependency on incomplete tasks.
- **[Story]**: Maps to a user story from [spec.md](spec.md).
- Every task includes an exact file path.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish current-state evidence and protect the canonical invoice workflow before rendering changes.

- [X] T001 Capture the current invoice PDF dependency and script baseline in package.json
- [X] T002 [P] Confirm static invoice assets exist and record missing asset findings in specs/005-fix-arabic-invoice-pdf/quickstart.md
- [X] T003 [P] Confirm the canonical invoice preview route still imports createInvoicePdfBlob and downloadInvoicePdf in src/app/invoices/[id]/preview/page.tsx
- [X] T004 [P] Review existing invoice contract assertions and identify missing rendering checks in __tests__/invoice-preview-contract.test.tsx

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Centralize PDF text and fixture coverage so all user stories use the same rendering path.

**CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 Add or update a reusable Arabic/mixed invoice fixture for PDF tests in __tests__/invoice-preview-contract.test.tsx
- [X] T006 Add assertions that every invoice text node goes through the centralized PDF text wrapper in __tests__/invoice-preview-contract.test.tsx
- [X] T007 Verify the centralized PDF text wrapper sanitizes unsupported control characters without stripping valid Arabic text in src/features/studio-admin/components/invoice-pdf.tsx
- [X] T008 Verify invoice font registration keeps Arabic-capable text rendering and existing English brand font registration in src/features/studio-admin/components/invoice-pdf.tsx
- [X] T009 Ensure the invoice PDF generator exposes a browser-safe createInvoicePdfBlob path without adding a second generator in src/features/studio-admin/components/invoice-pdf.tsx

**Checkpoint**: Shared invoice PDF rendering path is isolated, test-covered, and ready for story-specific fixes.

---

## Phase 3: User Story 1 - Readable Arabic Invoice (Priority: P1) MVP

**Goal**: Arabic-only labels, values, notes, services, and terms render as readable connected Arabic text.

**Independent Test**: Generate an invoice containing Arabic-only labels, customer data, service names, notes, and terms, then inspect the preview and downloaded PDF for connected readable Arabic.

### Tests for User Story 1

- [X] T010 [P] [US1] Add Arabic-only static label and Terms & Conditions coverage in __tests__/invoice-preview-contract.test.tsx
- [X] T011 [P] [US1] Add Arabic dynamic customer/service/note coverage in __tests__/invoice-preview-contract.test.tsx

### Implementation for User Story 1

- [X] T012 [US1] Fix Arabic text rendering for static invoice labels and status text in src/features/studio-admin/components/invoice-pdf.tsx
- [X] T013 [US1] Fix Arabic text rendering for customer, booking, service, item description, and notes values in src/features/studio-admin/components/invoice-pdf.tsx
- [X] T014 [US1] Fix Arabic paragraph rendering for Terms & Conditions and footer legal text in src/features/studio-admin/components/invoice-pdf.tsx
- [X] T015 [US1] Generate a local PDF smoke result with Arabic-only invoice text and record validation notes in specs/005-fix-arabic-invoice-pdf/quickstart.md

**Checkpoint**: User Story 1 is complete when Arabic-only invoice text is readable in preview/download and the focused contract tests pass.

---

## Phase 4: User Story 2 - Correct Mixed Text Fields (Priority: P1)

**Goal**: Mixed Arabic with English, invoice numbers, dates, phone numbers, email addresses, percentages, punctuation, and currency values preserve the intended visual order.

**Independent Test**: Generate an invoice containing Arabic text alongside invoice numbers, dates, times, phone numbers, email addresses, percentages, currency amounts, and English phrases, then verify each value visually.

### Tests for User Story 2

- [X] T016 [P] [US2] Add mixed Arabic/English phrase assertions for Outwin Studio, Raw Files, Portfolio, Instapay, and Overtime in __tests__/invoice-preview-contract.test.tsx
- [X] T017 [P] [US2] Add numeric, date, phone, email, percentage, punctuation, and currency ordering assertions in __tests__/invoice-preview-contract.test.tsx

### Implementation for User Story 2

- [X] T018 [US2] Fix mixed Arabic/English rendering for invoice number, issue date, issue time, customer phone, and email fields in src/features/studio-admin/components/invoice-pdf.tsx
- [X] T019 [US2] Fix mixed Arabic/English rendering for payment methods, company contact details, and footer fields in src/features/studio-admin/components/invoice-pdf.tsx
- [X] T020 [US2] Fix mixed Arabic/English rendering for service rows, currency values, percentages, punctuation, and notes in src/features/studio-admin/components/invoice-pdf.tsx
- [X] T021 [US2] Generate a local PDF smoke result with mixed Arabic/English/numeric text and record validation notes in specs/005-fix-arabic-invoice-pdf/quickstart.md

**Checkpoint**: User Story 2 is complete when mixed fields preserve intended visual order and the focused contract tests pass.

---

## Phase 5: User Story 3 - Complete Invoice Content and Layout (Priority: P2)

**Goal**: All invoice sections keep the approved two-page layout while showing complete content with no blank data cells, duplicated sections, or overlap.

**Independent Test**: Generate a two-page invoice and compare preview, downloaded PDF, and printed view against the current approved invoice layout.

### Tests for User Story 3

- [X] T022 [P] [US3] Add contract assertions for page 1 invoice content and page 2 Terms/stamp/footer separation in __tests__/invoice-preview-contract.test.tsx
- [X] T023 [P] [US3] Add contract assertions for required nonblank invoice fields and source-data fallbacks in __tests__/invoice-preview-contract.test.tsx

### Implementation for User Story 3

- [X] T024 [US3] Fix any blank invoice info, customer, booking, line item, totals, notes, payment, stamp, or footer cells in src/features/studio-admin/components/invoice-pdf.tsx
- [X] T025 [US3] Preserve the approved page 1 and page 2 structure while preventing duplicated invoice tables in src/features/studio-admin/components/invoice-pdf.tsx
- [X] T026 [US3] Adjust only text wrapping constraints needed to prevent overlap in cards, tables, notes, Terms, stamp, and footer areas in src/features/studio-admin/components/invoice-pdf.tsx
- [X] T027 [US3] Verify browser preview still uses the same PDF blob URL and download action in src/app/invoices/[id]/preview/page.tsx

**Checkpoint**: User Story 3 is complete when preview, download, and print preserve the same two-page layout with complete visible content.

---

## Phase 6: User Story 4 - Reliable Text Selection (Priority: P2)

**Goal**: Copied text from representative PDF fields matches visible Arabic, English, numeric, and mixed-direction content.

**Independent Test**: Open the generated PDF, copy at least 20 representative fields into a plain text editor, and compare them to visible content.

### Tests for User Story 4

- [X] T028 [P] [US4] Add a copy/paste validation checklist section for 20 representative fields in specs/005-fix-arabic-invoice-pdf/quickstart.md
- [X] T029 [P] [US4] Add a PDF output contract assertion list for copied text expectations in specs/005-fix-arabic-invoice-pdf/contracts/invoice-pdf-output.md

### Implementation for User Story 4

- [ ] T030 [US4] Verify generated PDF text selection for Arabic labels, Arabic terms, customer name, service name, notes, invoice number, phone, email, amounts, percentages, and English phrases in specs/005-fix-arabic-invoice-pdf/quickstart.md
- [X] T031 [US4] Fix any text rendering path that produces copied text differing from visible content in src/features/studio-admin/components/invoice-pdf.tsx

**Checkpoint**: User Story 4 is complete when copied representative PDF text matches visible content closely enough for accounting, support, and customer communication.

---

## Final Phase: Polish & Cross-Cutting Concerns

**Purpose**: Validate the complete feature without changing unrelated booking or invoice behavior.

- [X] T032 [P] Run focused invoice regression tests and record results in specs/005-fix-arabic-invoice-pdf/quickstart.md
- [X] T033 [P] Run TypeScript validation and record unrelated pre-existing failures separately in specs/005-fix-arabic-invoice-pdf/quickstart.md
- [ ] T034 Run manual browser preview, download, print, copy/paste, and warm-generation validation from specs/005-fix-arabic-invoice-pdf/quickstart.md
- [X] T035 Remove obsolete invoice PDF rendering utilities, unused imports, and duplicate invoice rendering paths from src/features/studio-admin/components/invoice-pdf.tsx
- [X] T036 Confirm no unintended runtime workflow changes in src/app/invoices/[id]/preview/page.tsx

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately.
- **Foundational (Phase 2)**: Depends on Setup completion; blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational; MVP.
- **User Story 2 (Phase 4)**: Depends on Foundational and can be implemented alongside US1 after shared wrapper decisions are complete, but should validate after US1.
- **User Story 3 (Phase 5)**: Depends on Foundational and can proceed once PDF content rendering is stable enough to inspect layout.
- **User Story 4 (Phase 6)**: Depends on US1 and US2 because copied text must reflect final Arabic and mixed text behavior.
- **Polish**: Depends on all desired user stories being complete.

### User Story Dependencies

- **US1 Readable Arabic Invoice (P1)**: No dependency on other stories after Foundational.
- **US2 Correct Mixed Text Fields (P1)**: No dependency on layout work after Foundational, but shares the centralized rendering path with US1.
- **US3 Complete Invoice Content and Layout (P2)**: Can be validated independently once PDF generation is stable.
- **US4 Reliable Text Selection (P2)**: Depends on final text rendering from US1 and US2.

### Parallel Opportunities

- T002, T003, and T004 can run in parallel during Setup.
- T010 and T011 can run in parallel for US1 tests.
- T016 and T017 can run in parallel for US2 tests.
- T022 and T023 can run in parallel for US3 tests.
- T028 and T029 can run in parallel for US4 documentation/contract validation preparation.
- T032 and T033 can run in parallel during final validation.

---

## Parallel Example: User Story 1

```text
Task: "T010 [P] [US1] Add Arabic-only static label and Terms & Conditions coverage in __tests__/invoice-preview-contract.test.tsx"
Task: "T011 [P] [US1] Add Arabic dynamic customer/service/note coverage in __tests__/invoice-preview-contract.test.tsx"
```

## Parallel Example: User Story 2

```text
Task: "T016 [P] [US2] Add mixed Arabic/English phrase assertions for Outwin Studio, Raw Files, Portfolio, Instapay, and Overtime in __tests__/invoice-preview-contract.test.tsx"
Task: "T017 [P] [US2] Add numeric, date, phone, email, percentage, punctuation, and currency ordering assertions in __tests__/invoice-preview-contract.test.tsx"
```

## Parallel Example: User Story 3

```text
Task: "T022 [P] [US3] Add contract assertions for page 1 invoice content and page 2 Terms/stamp/footer separation in __tests__/invoice-preview-contract.test.tsx"
Task: "T023 [P] [US3] Add contract assertions for required nonblank invoice fields and source-data fallbacks in __tests__/invoice-preview-contract.test.tsx"
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2.
2. Complete US1 tasks T010 through T015.
3. Stop and validate Arabic-only invoice labels, values, services, notes, and terms.
4. Ship only if the canonical preview and download still work with no layout redesign.

### Incremental Delivery

1. Deliver US1 to make Arabic-only invoice text readable.
2. Deliver US2 to stabilize mixed Arabic/English/numeric fields.
3. Deliver US3 to verify complete content and layout parity.
4. Deliver US4 to confirm copied PDF text is usable.
5. Run the Final Phase before considering the feature complete.

### Validation Commands

```powershell
npx jest __tests__/invoice-preview-contract.test.tsx __tests__/invoice-whatsapp-actions.test.tsx --runInBand
npx tsc --noEmit --pretty false
```

## Notes

- Preserve the existing invoice design and invoice lifecycle throughout.
- Do not add a second invoice preview, PDF template, or download flow.
- Treat any unrelated TypeScript/test failures as separate findings, not part of this rendering feature.
- Keep all implementation tasks inside the current invoice PDF and canonical preview boundaries unless validation proves source data is missing before rendering.

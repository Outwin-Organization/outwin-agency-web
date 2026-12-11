# Tasks: Booking-Centric Order & Invoice Workflow

**Input**: Design documents from `/specs/002-booking-invoice-workflow/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Tests are included because the specification requires functional acceptance coverage for workflow mapping, one-booking-one-invoice identity, invoice preview consistency, availability revalidation, and expiry removal.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: User story label for traceability
- Every task includes a concrete file path

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish the current baseline and remove stale assumptions before implementation.

- [X] T001 Run Supabase MCP schema inspection for `bookings`, `invoices`, `invoice_items`, `payments`, `booking_statuses`, and `payment_statuses`, then update `specs/002-booking-invoice-workflow/implementation-audit.md`
- [X] T002 [P] Audit current invoice-generation source for duplicate, replacement, inactive, or `is_active` semantics in `src/features/studio-admin/hooks/useInvoices.ts`
- [X] T003 [P] Audit current invoice service source for duplicate, replacement, inactive, or `is_active` semantics in `src/lib/supabase/services/invoice/upsert-active-invoice.service.ts`
- [X] T004 [P] Audit current migration for duplicate, replacement, inactive, or `is_active` semantics in `supabase/migrations/20260728000000_booking_centric_order_invoice_workflow.sql`
- [X] T005 [P] Audit current invoice preview routes and stale redirects in `src/app/(dashboard)/studio/invoices/` and `src/app/invoices/[id]/preview/page.tsx`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Define shared invariants and data-access primitives required by all stories.

**CRITICAL**: No user story work should begin until these one-invoice lifecycle invariants are in place.

- [X] T006 Replace active-invoice terminology with one-invoice lifecycle terminology in `src/lib/supabase/services/invoice/upsert-active-invoice.service.ts`
- [X] T007 Rename or replace the invoice service with create-once/update-in-place behavior in `src/lib/supabase/services/invoice/upsert-booking-invoice.service.ts`
- [X] T008 Update invoice service exports/imports to use the booking-invoice lifecycle service in `src/features/studio-admin/hooks/useInvoices.ts`
- [X] T009 Update database type additions to represent one invoice per booking without active/inactive replacement semantics in `src/lib/supabase/database.types.ts`
- [X] T010 Update migration logic to stop adding or relying on `invoices.is_active` for new workflow identity in `supabase/migrations/20260728000000_booking_centric_order_invoice_workflow.sql`
- [X] T011 Add a safe one-invoice-per-booking invariant or documented preflight path for new workflow records in `supabase/migrations/20260728000000_booking_centric_order_invoice_workflow.sql`
- [X] T012 Update shared invoice query keys and invalidation strategy for booking invoice identity in `src/features/studio-admin/hooks/useInvoices.ts`

**Checkpoint**: Invoice identity foundation is ready; user story implementation can proceed.

---

## Phase 3: User Story 1 - Manage Booking Lifecycle from Booking Details (Priority: P1) MVP

**Goal**: Studio Admin can manage the booking lifecycle from the booking details modal without stale routes or obsolete direct actions.

**Independent Test**: Open a booking from `/studio/bookings`, manage lifecycle from the modal, edit allowed booking sections, and confirm no dedicated booking details page is required.

### Tests for User Story 1

- [X] T013 [P] [US1] Update booking modal contract tests for modal-only booking management in `__tests__/BookingDetailModal.test.tsx`
- [X] T014 [P] [US1] Update booking route cleanup regression tests in `__tests__/booking-workflow.test.ts`
- [X] T015 [P] [US1] Update booking page table/search smoke coverage in `tests/visual/studio-booking-workflow.spec.ts`

### Implementation for User Story 1

- [X] T016 [US1] Remove any remaining dedicated booking details route artifacts in `src/app/(dashboard)/studio/bookings/[id]/page.tsx`
- [X] T017 [US1] Ensure stale booking links open the booking table/modal flow instead of `/studio/bookings/[id]` in `src/components/studio/bookings/BookingCard.tsx`
- [X] T018 [US1] Ensure dashboard booking links open the booking table/modal flow instead of `/studio/bookings/[id]` in `src/components/studio/dashboard/RecentBookingsTable.tsx`
- [X] T019 [US1] Keep the bookings page table layout and in-page search as the only booking list interaction surface in `src/app/(dashboard)/studio/bookings/page.tsx`
- [X] T020 [US1] Remove direct Cancel Booking and Expire Booking buttons from booking bottom actions while keeping workflow selector access in `src/components/studio/bookings/BookingBottomBar.tsx`
- [X] T021 [US1] Restrict booking modal edit mode to session, production, pricing, and invoice information fields in `src/components/studio/bookings/BookingDetailModal.tsx`
- [X] T022 [US1] Remove additional-information edit inputs from booking modal edit mode in `src/components/studio/bookings/BookingDetailModal.tsx`
- [X] T023 [US1] Save allowed booking edits without overwriting customer-owned or unrelated additional fields in `src/components/studio/bookings/BookingDetailModal.tsx`

**Checkpoint**: User Story 1 is independently functional and testable.

---

## Phase 4: User Story 2 - Use One Unified Booking and Payment Workflow (Priority: P2)

**Goal**: Booking workflow status remains the only admin-selected lifecycle control, and payment status is derived consistently.

**Independent Test**: Select each workflow state from the booking modal and verify the mapped payment status is persisted without a separate payment selector.

### Tests for User Story 2

- [X] T024 [P] [US2] Update workflow mapping unit tests in `__tests__/booking-workflow.test.ts`
- [X] T025 [P] [US2] Update booking status modal integration tests in `__tests__/BookingStatusModal.test.tsx`
- [X] T026 [P] [US2] Update payment recording workflow tests in `__tests__/booking-workflow.integration.test.ts`

### Implementation for User Story 2

- [X] T027 [US2] Verify workflow-to-payment mappings remain centralized in `src/lib/studio-admin/booking-workflow.ts`
- [X] T028 [US2] Ensure BookingStatusModal persists booking status and derived payment status atomically in `src/components/studio/bookings/BookingStatusModal.tsx`
- [X] T029 [US2] Remove or hide independent payment status selection from booking UI in `src/components/studio/bookings/BookingPaymentStatusSelect.tsx`
- [X] T030 [US2] Ensure payment recording updates booking-owned amounts without independently exposing payment status selection in `src/features/studio-admin/hooks/useRecordPayment.ts`
- [X] T031 [US2] Ensure completed bookings keep their existing invoice ID and only change list/history visibility through status filtering in `src/features/studio-admin/hooks/useInvoices.ts`

**Checkpoint**: User Story 2 is independently functional and testable.

---

## Phase 5: User Story 3 - Generate and Preview Invoices from Booking Data (Priority: P3)

**Goal**: Studio Admin can generate, preview, print/download, and WhatsApp-send the one invoice record owned by a booking.

**Independent Test**: Generate an invoice for a booking, generate again after pricing/detail changes, complete the booking, and verify the same invoice ID is used from booking modal, invoice list, and completed/history views.

### Tests for User Story 3

- [X] T032 [P] [US3] Replace active-invoice tests with create-once/update-in-place invoice identity tests in `__tests__/invoice-generation-workflow.test.ts`
- [X] T033 [P] [US3] Add regression tests that repeated generation never inserts a second invoice for the same booking in `__tests__/invoice-generation-workflow.test.ts`
- [X] T034 [P] [US3] Add regression tests that completed/history invoice access preserves the same invoice ID in `__tests__/invoice-preview-contract.test.tsx`
- [X] T035 [P] [US3] Update WhatsApp invoice action tests for booking-owned phone and same invoice ID in `__tests__/invoice-whatsapp-actions.test.tsx`

### Implementation for User Story 3

- [X] T036 [US3] Replace `upsertActiveInvoice` imports with the create-once/update-in-place booking invoice service in `src/features/studio-admin/hooks/useInvoices.ts`
- [X] T037 [US3] Implement invoice lookup by `booking_id` before insert and update the existing row in place in `src/lib/supabase/services/invoice/upsert-booking-invoice.service.ts`
- [X] T038 [US3] Ensure invoice generation waits for successful booking pricing update, invoice lookup/update, and invoice item update before navigation in `src/features/studio-admin/hooks/useInvoices.ts`
- [X] T039 [US3] Ensure BookingDetailModal navigates using the returned invoice `id` from the create-once/update-in-place service in `src/components/studio/bookings/BookingDetailModal.tsx`
- [X] T040 [US3] Remove CreateInvoiceModal references and stale success-modal behavior from `src/features/studio-admin/components/CreateInvoiceModal.tsx`
- [X] T041 [US3] Update invoice list queries to return the one invoice per booking without filtering by `is_active` in `src/features/studio-admin/hooks/useInvoices.ts`
- [X] T042 [US3] Update booking detail invoice metadata to resolve the booking invoice without `is_active` filtering in `src/lib/supabase/services/booking/get-booking-detail-by-id.service.ts`
- [X] T043 [US3] Update invoice preview lookup to query by invoice `id` and render live booking-owned data from the canonical source in `src/features/studio-admin/hooks/useInvoice.ts`
- [X] T044 [US3] Ensure all dashboard invoice preview routes redirect to canonical `/invoices/[id]/preview` in `src/app/(dashboard)/studio/invoices/preview/[id]/page.tsx`
- [X] T045 [US3] Ensure stale `/studio/invoices/[id]/preview` route redirects to canonical `/invoices/[id]/preview` in `src/app/(dashboard)/studio/invoices/[id]/preview/page.tsx`
- [X] T046 [US3] Update canonical invoice preview actions for print/download/WhatsApp using same invoice ID in `src/app/invoices/[id]/preview/page.tsx`
- [X] T047 [US3] Update invoice item handling so changed line items update the same invoice ID instead of creating a replacement invoice in `src/features/studio-admin/hooks/useInvoices.ts`
- [X] T048 [US3] Update WhatsApp send hook to log/send against the preserved invoice ID and booking-owned phone/pricing in `src/features/studio-admin/hooks/useSendInvoiceWhatsApp.ts`

**Checkpoint**: User Story 3 is independently functional and testable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verify the corrected lifecycle end to end and remove stale planning/implementation residue.

- [X] T049 [P] Remove stale active/inactive invoice terminology from production source comments and identifiers where it would mislead future work in `src/features/studio-admin/hooks/useInvoices.ts`
- [X] T050 [P] Remove stale active/inactive invoice terminology from invoice service comments and identifiers where it would mislead future work in `src/lib/supabase/services/invoice/upsert-booking-invoice.service.ts`
- [X] T051 [P] Update implementation notes for one invoice record per booking lifecycle in `specs/002-booking-invoice-workflow/quickstart.md`
- [X] T052 Run focused Jest validation for booking/invoice workflow tests listed in `specs/002-booking-invoice-workflow/quickstart.md`
- [X] T053 Run TypeScript validation and document unrelated blockers in `specs/002-booking-invoice-workflow/quickstart.md`
- [X] T054 Run Playwright smoke validation for booking table/modal and canonical invoice preview in `tests/visual/studio-booking-workflow.spec.ts`
- [X] T055 Re-run Supabase MCP verification that new-generation bookings do not create duplicate invoices and record findings in `specs/002-booking-invoice-workflow/implementation-audit.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; start immediately.
- **Foundational (Phase 2)**: Depends on Setup; blocks all user stories.
- **US1 (Phase 3)**: Depends on Foundational.
- **US2 (Phase 4)**: Depends on Foundational; can run alongside US1 after shared workflow services are stable.
- **US3 (Phase 5)**: Depends on Foundational; benefits from US1 modal path and US2 completion semantics but remains independently testable through invoice generation and preview.
- **Polish (Phase 6)**: Depends on selected user stories being complete.

### User Story Dependencies

- **US1**: Foundation only.
- **US2**: Foundation only; integrates with modal from US1 when available.
- **US3**: Foundation only for invoice identity; uses modal entry point from US1 and completed/history semantics from US2.

### Within Each User Story

- Tests before implementation tasks.
- Service/data-access changes before hooks.
- Hooks before UI integration.
- Route cleanup before navigation validation.
- Story complete before moving to final polish.

## Parallel Opportunities

- Setup audits T002-T005 can run in parallel.
- US1 tests T013-T015 can run in parallel.
- US2 tests T024-T026 can run in parallel.
- US3 tests T032-T035 can run in parallel.
- Route redirect tasks T044-T045 can run in parallel after T043.
- Polish cleanup T049-T051 can run in parallel.

## Parallel Example: User Story 3

```text
Task: "T032 [P] [US3] Replace active-invoice tests with create-once/update-in-place invoice identity tests in __tests__/invoice-generation-workflow.test.ts"
Task: "T033 [P] [US3] Add regression tests that repeated generation never inserts a second invoice for the same booking in __tests__/invoice-generation-workflow.test.ts"
Task: "T034 [P] [US3] Add regression tests that completed/history invoice access preserves the same invoice ID in __tests__/invoice-preview-contract.test.tsx"
Task: "T035 [P] [US3] Update WhatsApp invoice action tests for booking-owned phone and same invoice ID in __tests__/invoice-whatsapp-actions.test.tsx"
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 setup audits.
2. Complete Phase 2 invoice identity foundation.
3. Complete Phase 3 booking modal/table workflow.
4. Stop and validate US1 independently from `/studio/bookings`.

### Incremental Delivery

1. Foundation establishes one booking -> one invoice invariant.
2. US1 restores the booking modal as the management surface.
3. US2 restores workflow/payment consistency and completed/history behavior.
4. US3 fixes invoice generation, preview, print/download, and WhatsApp around the preserved invoice ID.
5. Polish verifies live Supabase behavior, focused tests, TypeScript status, and browser smoke coverage.

### Parallel Team Strategy

1. One developer performs Supabase/migration audit while another updates route/UI tests.
2. After Foundation, one developer handles booking modal/table work, one handles workflow/payment state, and one handles invoice identity/preview.
3. Merge only after the same-invoice-ID tests and live Supabase verification pass.

## Notes

- `[P]` tasks touch different files or independent test contracts.
- Every story remains independently testable.
- Do not create replacement invoices, inactive superseded invoices, duplicate invoices, or invoice-version records.
- Existing historical duplicates may remain out of scope, but new generation must preserve one invoice ID per booking lifecycle.
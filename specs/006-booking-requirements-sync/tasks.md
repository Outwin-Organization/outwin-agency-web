# Tasks: Booking Requirements Sync

**Input**: Design documents from `/specs/006-booking-requirements-sync/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Include focused regression validation for new booking requirements business logic and invoice derivation paths.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (`US1`, `US2`, `US3`)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add feature scaffolding for canonical booking requirements and invoice provenance

- [X] T001 Create or reconcile Supabase migration coverage for booking requirements snapshot and invoice provenance fields in `supabase/migrations/20260826120000_booking_requirements_snapshot.sql` and `supabase/migrations/20260826133000_booking_requirements_snapshot_fixups.sql`
- [X] T002 [P] Extend generated database typing for booking requirements snapshot, review flags, and invoice provenance fields in `src/lib/supabase/database.types.ts`
- [X] T003 [P] Extend booking requirement schema/types for snapshot, version, and review metadata in `src/lib/schemas/booking.schema.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build the shared requirements source-of-truth, fallback rules, and billing semantics used by all stories

**⚠️ CRITICAL**: No user story work should start until this phase is complete

- [X] T004 Create shared booking requirements snapshot, summary, validation, and legacy fallback helpers in `src/lib/booking/requirements-snapshot.ts`
- [X] T005 [P] Extend setup catalog helpers to expose snapshot-safe display names and setup codes in `src/lib/booking/setup-catalog.ts`
- [X] T006 [P] Extend session catalog helpers to expose snapshot-safe package names and detail lines in `src/lib/booking/session-catalog.ts`
- [X] T007 [P] Add a shared booking-time package availability guard for selected services in `src/lib/booking/session-catalog.ts`
- [X] T008 Refactor invoice item derivation to accept snapshot-first normalized input, billable visibility rules, and legacy fallback in `src/lib/utils/functions/generate-invoice-items.ts`
- [X] T009 Update booking price preview calculation to use the shared snapshot-first derivation path in `src/lib/utils/functions/price-calculator.ts`
- [X] T010 Extend booking detail fetch typing to include requirements snapshot, version, and review flags in `src/lib/supabase/services/booking/get-booking-detail-by-id.service.ts`

**Checkpoint**: Shared business logic, validation rules, and storage primitives are ready for all user stories

---

## Phase 3: User Story 1 - Submit a booking with complete requirements (Priority: P1) 🎯 MVP

**Goal**: Persist a canonical booking requirements snapshot at submission time, block incomplete service selections with no valid package, and show the customer a success summary derived from what was actually saved.

**Independent Test**: Submit a public booking with service, package, setup, add-ons, and notes; confirm the booking stores `requirements_snapshot`, blocks submission when no valid package exists, and renders the saved success summary with booked estimated prices.

### Tests for User Story 1

- [X] T011 [P] [US1] Add regression coverage for snapshot persistence, package validation, and booked package pricing in `src/features/studio/actions/create-booking.actions.ts`
- [X] T012 [P] [US1] Add regression coverage for success summary payload mapping and package-unavailable UX in `src/features/studio/components/booking/BookingForm.tsx`

### Implementation for User Story 1

- [X] T013 [US1] Enforce package availability validation and persist `requirements_snapshot`, `requirements_version`, and review defaults during public booking creation in `src/features/studio/actions/create-booking.actions.ts`
- [X] T014 [P] [US1] Return a server-derived booking requirements summary payload from booking creation in `src/features/public-booking/hooks/useBooking.ts`
- [X] T015 [US1] Replace form-state-only success summary rendering with saved summary payload rendering and package-unavailable feedback in `src/features/studio/components/booking/BookingForm.tsx`
- [X] T016 [US1] Ensure booking mapper compatibility with snapshot fields and package validation outcomes for any local/admin create flows in `src/lib/studio/booking.mapper.ts`

**Checkpoint**: New bookings save one canonical requirements source, reject invalid service-without-package submissions, and show the customer the saved summary from that source

---

## Phase 4: User Story 2 - Review booking requirements in the booking modal (Priority: P2)

**Goal**: Let admin booking detail views read the same saved requirements source, including setup codes, non-billable operational selections, and compatibility fallback for legacy bookings.

**Independent Test**: Open a new booking and a legacy booking in the admin modal; confirm both render requirement meaning from the canonical summary shape, the new booking shows setup code, and non-billable operational requirements remain visible in the booking summary.

### Tests for User Story 2

- [X] T017 [P] [US2] Add regression coverage for snapshot-first booking detail mapping with legacy fallback in `src/lib/supabase/services/booking/get-booking-detail-by-id.service.ts`
- [X] T018 [P] [US2] Add regression coverage for booking modal display groups including setup codes and non-billable operational selections in `src/components/studio/bookings/BookingDetailModal.tsx`

### Implementation for User Story 2

- [X] T019 [US2] Extend booking detail query/action payloads to expose requirements snapshot, version, and review flags in `src/features/studio-admin/hooks/useBookingDetail.ts`
- [X] T020 [US2] Refactor booking detail modal field groups, confirmation text, and setup-code rendering to use the shared requirements summary helper in `src/components/studio/bookings/BookingDetailModal.tsx`
- [X] T021 [US2] Update admin booking edit action to rebuild `requirements_snapshot`, increment `requirements_version`, preserve scalar compatibility fields, and keep package validation rules intact in `src/features/studio-admin/actions/booking/update-booking.action.ts`
- [X] T022 [US2] Clear or preserve booking pricing review flags correctly after admin requirement edits in `src/features/studio-admin/actions/booking/update-booking.action.ts`

**Checkpoint**: Admin booking detail and edits both operate on the same canonical requirements source, keep operational context visible, and do not break legacy bookings

---

## Phase 5: User Story 3 - Generate an invoice from booking requirements (Priority: P3)

**Goal**: Generate and refresh invoice items from the same booking requirements source, with fixed package pricing, current add-on pricing, explicit billable visibility rules, provenance tracking, and missing-price review handling.

**Independent Test**: Create or refresh an invoice for a new booking, change an add-on price, refresh again, confirm package price stays fixed, add-on price updates, operationally visible non-billable requirements stay visible without billing, and missing active add-on prices trigger review state instead of auto-billing.

### Tests for User Story 3

- [X] T023 [P] [US3] Add regression coverage for package booked-price pinning, current add-on pricing, and billable visibility rules in `src/lib/utils/functions/generate-invoice-items.ts`
- [X] T024 [P] [US3] Add regression coverage for missing active add-on price review handling in `src/lib/supabase/services/invoices.service.ts`
- [X] T025 [P] [US3] Add regression coverage for invoice preview stale-version refresh behavior and non-billable context display in `src/app/(invoices)/invoices/[id]/preview/page.tsx`

### Implementation for User Story 3

- [X] T026 [US3] Extend invoice item generation to read booking requirements snapshot first, apply fulfillment-versus-billing visibility rules, and fall back to legacy scalar fields only when needed in `src/lib/utils/functions/generate-invoice-items.ts`
- [X] T027 [US3] Persist booking pricing review flags and `source_requirements_version` during invoice draft creation/refresh in `src/lib/supabase/services/invoices.service.ts`
- [X] T028 [US3] Extend invoice detail fetching to expose requirements provenance and review metadata in `src/app/(invoices)/actions/invoice-by-id-or-booking-id.tsx`
- [X] T029 [US3] Extend client invoice hook typing and hydration to carry snapshot-derived booking meaning in `src/features/studio-admin/hooks/useInvoice.ts`
- [X] T030 [US3] Update invoice preview stale-item regeneration logic and non-billable booking-context display to key off the canonical booking requirements source in `src/app/(invoices)/invoices/[id]/preview/page.tsx`
- [X] T031 [US3] Ensure booking detail modal invoice-open flow preserves latest requirements version semantics in `src/features/studio-admin/hooks/useInvoices.ts`

**Checkpoint**: Invoice generation, refresh, and preview use the same booking-owned requirements source and honor package pricing, current add-on pricing, and billable visibility rules

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final cleanup, compatibility validation, and end-to-end verification

- [X] T032 [P] Document the new booking snapshot, package validation, and invoice provenance rules for future maintainers in `specs/006-booking-requirements-sync/quickstart.md`
- [X] T033 Verify all new booking and invoice read paths preserve Arabic RTL display and existing UX conventions in `src/features/studio/components/booking/BookingForm.tsx`
- [X] T034 Verify all new booking and invoice read paths preserve Arabic RTL display and existing UX conventions in `src/components/studio/bookings/BookingDetailModal.tsx`
- [ ] T035 Run end-to-end validation scenarios from `specs/006-booking-requirements-sync/quickstart.md`
- [ ] T036 Run build verification for the booking and invoice flows with `npm run build`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Phase 1 and blocks all user stories
- **User Story 1 (Phase 3)**: Depends on Phase 2
- **User Story 2 (Phase 4)**: Depends on Phase 2 and consumes the shared summary helpers from Phase 2 and US1
- **User Story 3 (Phase 5)**: Depends on Phase 2 and benefits from US1/US2 snapshot adoption, but can be implemented once the foundational snapshot contract exists
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **US1**: First MVP increment; establishes canonical booking snapshot persistence, package validation, and customer summary payloads
- **US2**: Depends on canonical snapshot and summary helpers, but is independently testable once they exist
- **US3**: Depends on canonical snapshot and invoice derivation helpers, but is independently testable once they exist

### Within Each User Story

- Tests and regression checks first where practical
- Shared data contracts before UI consumption
- Server persistence before client rendering
- Compatibility fallback before replacing current UI display logic
- Billable visibility rules before invoice-facing UI replacement

### Parallel Opportunities

- T002 and T003 can run in parallel
- T005, T006, and T007 can run in parallel
- T011 and T012 can run in parallel
- T017 and T018 can run in parallel
- T023, T024, and T025 can run in parallel
- T033 and T034 can run in parallel

---

## Parallel Example: User Story 1

```bash
# Parallel regression coverage
Task: "T011 Add regression coverage for snapshot persistence, package validation, and booked package pricing in src/features/studio/actions/create-booking.actions.ts"
Task: "T012 Add regression coverage for success summary payload mapping and package-unavailable UX in src/features/studio/components/booking/BookingForm.tsx"

# Parallel wiring after booking action contract is stable
Task: "T014 Return a server-derived booking requirements summary payload from booking creation in src/features/public-booking/hooks/useBooking.ts"
Task: "T015 Replace form-state-only success summary rendering with saved summary payload rendering and package-unavailable feedback in src/features/studio/components/booking/BookingForm.tsx"
```

---

## Parallel Example: User Story 3

```bash
# Parallel regression coverage
Task: "T023 Add regression coverage for package booked-price pinning, current add-on pricing, and billable visibility rules in src/lib/utils/functions/generate-invoice-items.ts"
Task: "T024 Add regression coverage for missing active add-on price review handling in src/lib/supabase/services/invoices.service.ts"
Task: "T025 Add regression coverage for invoice preview stale-version refresh behavior and non-billable context display in src/app/(invoices)/invoices/[id]/preview/page.tsx"

# Parallel wiring after shared derivation is stable
Task: "T029 Extend client invoice hook typing and hydration to carry snapshot-derived booking meaning in src/features/studio-admin/hooks/useInvoice.ts"
Task: "T030 Update invoice preview stale-item regeneration logic and non-billable booking-context display to key off the canonical booking requirements source in src/app/(invoices)/invoices/[id]/preview/page.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Validate public booking creation, package-unavailable blocking, and saved-summary behavior

### Incremental Delivery

1. Add shared snapshot infrastructure and validation rules
2. Ship public booking persistence, package validation, and saved summary
3. Ship admin modal and edit flow alignment
4. Ship invoice derivation, provenance, and review handling
5. Run final compatibility and build verification

### Parallel Team Strategy

1. One developer handles migration/schema/foundational helpers
2. One developer handles public booking submit and success flow (US1)
3. One developer handles booking detail modal/admin edit flow (US2)
4. One developer handles invoice derivation/preview wiring (US3)

---

## Notes

- All tasks use exact repository paths
- All story-phase tasks include `[US1]`, `[US2]`, or `[US3]`
- Tasks are written so each story can be implemented and validated independently
- Legacy booking compatibility is treated as a first-class requirement, not a polish-only afterthought
- The package-unavailable submission guard and the fulfillment-versus-billing visibility rule are explicit implementation responsibilities, not implicit behavior


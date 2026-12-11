# Tasks: Booking Workflow Feature Audit and Completion

**Input**: Design documents from `/specs/003-feature-audit-completion/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Required for newly implemented or changed booking, invoice, workflow, validation, and UI behavior. Review existing tests first and avoid duplicate coverage.

**Organization**: Tasks are grouped by user story so each story can be implemented and validated independently after the foundational audit.

## Phase 1: Setup

**Purpose**: Prepare implementation context and protect existing work before audit.

- [X] T001 Run `git status --short` and document unrelated worktree changes in specs/003-feature-audit-completion/implementation-audit.md
- [X] T002 [P] Review current feature docs in specs/003-feature-audit-completion/spec.md, specs/003-feature-audit-completion/plan.md, specs/003-feature-audit-completion/data-model.md, specs/003-feature-audit-completion/contracts/admin-booking-workflow.md, specs/003-feature-audit-completion/contracts/customer-booking-flow.md, and specs/003-feature-audit-completion/contracts/audit-report.md
- [X] T003 [P] Review existing validation guide in specs/003-feature-audit-completion/quickstart.md and identify required focused validation commands in specs/003-feature-audit-completion/implementation-audit.md
- [X] T004 [P] Inventory existing test files under __tests__/ and tests/visual/ that cover booking, availability, invoices, payments, and admin workflows in specs/003-feature-audit-completion/implementation-audit.md

## Phase 2: Foundational Audit

**Purpose**: Complete the mandatory current-state audit before making code changes. These tasks block all user-story implementation.

- [X] T005 Trace the customer booking route, form components, submit action, schemas, availability calls, and persistence path from src/app/studio/booking/, src/features/studio/, src/lib/studio/, src/lib/schemas/, and src/lib/supabase/services/ into specs/003-feature-audit-completion/implementation-audit.md
- [X] T006 Trace admin booking dashboard visibility, booking detail modal, booking table actions, workflow modal, and customer contact paths from src/app/(dashboard)/studio/bookings/, src/components/studio/bookings/, and src/features/studio-admin/ into specs/003-feature-audit-completion/implementation-audit.md
- [X] T007 Trace invoice open/create-or-reuse, invoice preview, PDF/download, WhatsApp send, price update, payment update, and history paths from src/app/(dashboard)/studio/invoices/, src/app/invoices/[id]/preview/, src/features/studio-admin/hooks/, and src/lib/supabase/services/invoice/ into specs/003-feature-audit-completion/implementation-audit.md
- [X] T008 Trace booking workflow and payment derivation helpers from src/lib/studio-admin/ and related booking update services into specs/003-feature-audit-completion/implementation-audit.md
- [X] T009 Trace availability and booking-rule enforcement for Friday, working hours, daily resource limits, simultaneous bookings, and race conditions from src/lib/availability/ and booking creation services into specs/003-feature-audit-completion/implementation-audit.md
- [X] T010 Trace client, server, and database validation/error exposure paths for customer and admin booking/invoice actions into specs/003-feature-audit-completion/implementation-audit.md
- [X] T011 Trace customer booking form, success screen, booking summary, WhatsApp handoff, admin booking table, booking workflow modal, invoice preview, and responsive UI surfaces into specs/003-feature-audit-completion/implementation-audit.md
- [X] T012 Classify FR-001 through FR-046 as Already implemented, Partially implemented, Missing, Incorrect implementation, or UI improvement only with evidence in specs/003-feature-audit-completion/implementation-audit.md
- [X] T013 Document components, hooks, services, actions, queries, and routes that must be reused, modified, or intentionally left unchanged in specs/003-feature-audit-completion/implementation-audit.md
- [X] T014 Document whether current schema can enforce one invoice per booking under simultaneous admin actions and, if not, record migration rationale, data impact, and rollback strategy in specs/003-feature-audit-completion/implementation-audit.md

## Phase 3: User Story 1 - Complete Customer Booking Submission (Priority: P1)

**Goal**: Customer submits a valid booking once and immediately sees booking number, summary, and WhatsApp handoff.

**Independent Test**: Submit a valid booking form and verify success screen, booking number, booking summary, 12-hour time display, and WhatsApp message without using admin workflow.

### Tests for User Story 1

- [X] T015 [P] [US1] Review existing customer booking submission tests in __tests__/ and document reusable coverage in specs/003-feature-audit-completion/implementation-audit.md
- [X] T016 [P] [US1] Add or update focused tests for booking success summary and WhatsApp message content in __tests__/customer-booking-success.test.tsx only if audit proves missing coverage
- [X] T017 [P] [US1] Add or update focused tests for Friday, out-of-hours, invalid date, daily-hour cap, network failure, and double-submit handling in __tests__/availability-service.test.ts and related existing booking tests only if audit proves missing coverage

### Implementation for User Story 1

- [X] T018 [US1] Extend existing customer submit handling in src/features/studio/components/booking/BookingForm.jsx to prevent duplicate submits and preserve friendly Arabic failure messages when audit proves gaps
- [X] T019 [US1] Extend existing booking success UI in src/features/studio/components/booking/BookingForm.jsx or the audited success component to show booking number, booking summary, notes, and WhatsApp action without replacing the booking form architecture
- [X] T020 [US1] Extend existing WhatsApp booking message builder in src/features/studio/components/booking/BookingForm.jsx or audited helper to include booking number, customer name, requested services, date, 12-hour time, duration, and notes
- [X] T021 [US1] Extend existing booking validation paths in src/lib/availability/, src/lib/schemas/, and booking creation services so Friday, 8:00 AM through 12:00 AM, invalid dates, and independent 8-hour resource limits return friendly Arabic messages without exposing raw errors
- [X] T022 [US1] Verify customer booking refresh/back/page-close behavior does not create duplicate bookings or hide persisted bookings from admin workflows and document any intentionally unchanged limitation in specs/003-feature-audit-completion/implementation-audit.md

## Phase 4: User Story 2 - Admin Sees and Processes New Booking (Priority: P1)

**Goal**: Admin sees new bookings, contacts customers, opens the single booking-owned invoice, and accesses View/Download PDF/WhatsApp actions.

**Independent Test**: Create a booking, open admin dashboard, verify booking visibility, open invoice twice, confirm the same invoice is reused, and verify relevant invoice actions.

### Tests for User Story 2

- [X] T023 [P] [US2] Review existing admin booking visibility and invoice tests in __tests__/ and document reusable coverage in specs/003-feature-audit-completion/implementation-audit.md
- [X] T024 [P] [US2] Add or update focused tests for invoice open/create-or-reuse behavior in __tests__/invoice-generation-workflow.test.ts or the existing invoice test file only if audit proves missing coverage
- [X] T025 [P] [US2] Add or update focused tests for missing WhatsApp number and sanitized admin invoice errors in __tests__/invoice-whatsapp-actions.test.tsx or existing admin hook tests only if audit proves missing coverage

### Implementation for User Story 2

- [X] T026 [US2] Replace remaining visible Generate Invoice labels, dialogs, and routes with View Invoice, Download PDF, and WhatsApp actions in src/components/studio/bookings/, src/app/(dashboard)/studio/invoices/, and src/app/invoices/[id]/preview/ while preserving existing layout architecture
- [X] T027 [US2] Extend existing invoice open/upsert service in src/lib/supabase/services/invoice/ and src/features/studio-admin/hooks/ so opening an invoice creates only if missing and otherwise reuses the same invoice ID
- [X] T028 [US2] If T014 proves current schema cannot prevent simultaneous duplicate invoices, add the narrow migration under supabase/migrations/ with one-invoice-per-booking protection plus documented data impact and rollback in specs/003-feature-audit-completion/implementation-audit.md
- [X] T029 [US2] Ensure admin booking detail and invoice surfaces expose View Invoice, Download PDF, and Send via WhatsApp actions in src/components/studio/bookings/BookingDetailModal.tsx, src/components/studio/bookings/BookingBottomBar.tsx, src/app/(dashboard)/studio/invoices/page.tsx, and src/app/invoices/[id]/preview/page.tsx
- [X] T030 [US2] Remove unused legacy invoice workflow components, routes, or internal aliases only when audit proves they are no longer referenced, documenting each removal in specs/003-feature-audit-completion/implementation-audit.md
- [X] T031 [US2] Audit and sanitize admin booking/invoice action failures in src/features/studio-admin/hooks/, src/lib/supabase/services/, and relevant server actions so user-facing errors are friendly Arabic and technical details are logged only

## Phase 5: User Story 3 - Payment and Status Progress Through Lifecycle (Priority: P1)

**Goal**: Booking workflow drives payment state through deposit, direct full-payment completion, cancellation/refund, expired support, invoice updates, and completed history.

**Independent Test**: Advance bookings through deposit, direct completed/full-payment, cancellation before payment, cancellation after deposit, expired, and completed history while verifying the same invoice remains attached.

### Tests for User Story 3

- [X] T032 [P] [US3] Review existing booking workflow and payment status tests in __tests__/booking-workflow.test.ts and related files and document reusable coverage in specs/003-feature-audit-completion/implementation-audit.md
- [X] T033 [P] [US3] Add or update focused tests for cancellation before payment, cancellation after deposit to Refund, direct Completed with full payment, Expired support, and invalid transition feedback in __tests__/booking-workflow.test.ts only if audit proves missing coverage
- [X] T034 [P] [US3] Add or update focused tests for price edit after deposit and same-invoice history behavior in existing invoice/payment tests only if audit proves missing coverage

### Implementation for User Story 3

- [X] T035 [US3] Extend existing booking workflow state machine in src/lib/studio-admin/booking-workflow.ts so payment status is derived from booking workflow and supports cancellation before payment, cancellation after deposit to Refund, direct completion with full payment, and Expired
- [X] T036 [US3] Extend existing booking status update hooks/services in src/features/studio-admin/hooks/useBookingStatus.ts and src/lib/supabase/services/booking/ to prevent invalid transitions with clear Arabic feedback
- [X] T037 [US3] Remove or disable any remaining independent payment workflow UI that can desynchronize booking and payment state in src/components/studio/bookings/ while preserving payment display where needed
- [X] T038 [US3] Extend existing invoice/payment update paths in src/features/studio-admin/hooks/ and src/lib/supabase/services/invoice/ so deposit, price edit after deposit, cancellation/refund, and completion update the same invoice in place
- [X] T039 [US3] Verify completed booking history is a filtered completed-booking view using the same booking-owned invoice in src/app/(dashboard)/studio/bookings/ and src/app/(dashboard)/studio/invoices/ and fix only audited mismatches

## Phase 6: User Story 4 - Booking Form Usability Improvement (Priority: P2)

**Goal**: Improve the customer booking form usability while preserving Outwin branding, colors, typography, and visual identity.

**Independent Test**: Validate customer booking form on mobile and desktop with no hidden fields, overlapping content, unusable loading states, or missing validation messages.

### Tests for User Story 4

- [X] T040 [P] [US4] Review existing visual or Playwright coverage in tests/visual/ and document reusable booking-form coverage in specs/003-feature-audit-completion/implementation-audit.md
- [X] T041 [P] [US4] Add or update focused visual/browser validation for customer booking form responsiveness in tests/visual/ only if audit proves missing coverage

### Implementation for User Story 4

- [X] T042 [US4] Audit customer booking form spacing, hierarchy, responsiveness, accessibility, loading states, and validation clarity in src/features/studio/components/booking/BookingForm.jsx and document findings in specs/003-feature-audit-completion/implementation-audit.md
- [X] T043 [US4] Improve only the customer booking form UI in src/features/studio/components/booking/BookingForm.jsx, preserving existing Outwin branding, colors, typography, and visual identity
- [X] T044 [US4] Verify booking success screen, booking summary, WhatsApp handoff, and validation messages remain usable on mobile and desktop and document manual/browser evidence in specs/003-feature-audit-completion/implementation-audit.md

## Phase 7: User Story 5 - Audit and Complete Missing Workflow Gaps (Priority: P2)

**Goal**: Produce the final evidence report covering what was audited, implemented, reused, modified, left unchanged, validated, and recommended.

**Independent Test**: Review the final audit report and confirm every required section exists with evidence and no unjustified rewrite or architecture change.

### Tests for User Story 5

- [X] T045 [P] [US5] Review final focused test coverage against specs/003-feature-audit-completion/quickstart.md and document gaps in specs/003-feature-audit-completion/implementation-audit.md
- [X] T046 [P] [US5] Run focused tests for changed booking, availability, invoice, workflow, and WhatsApp behavior and record commands/results in specs/003-feature-audit-completion/implementation-audit.md

### Implementation for User Story 5

- [X] T047 [US5] Update specs/003-feature-audit-completion/implementation-audit.md with existing workflow discovered, audit findings, missing scenarios, validation issues, UI improvements, workflow improvements, components reused, components modified, components intentionally left unchanged, database changes if any, tests added, manual validation performed, and remaining recommendations
- [X] T048 [US5] Ensure every implemented change is tied to an audit finding and no unrelated rewrite is claimed in specs/003-feature-audit-completion/implementation-audit.md
- [X] T049 [US5] Confirm specs/003-feature-audit-completion/implementation-audit.md classifies FR-001 through FR-046 with evidence and no stale contradictory workflow language

## Final Phase: Polish & Cross-Cutting Concerns

**Purpose**: Validate consistency, remove obsolete naming only where proven safe, and finish with focused verification.

- [X] T050 [P] Scan src/ and specs/003-feature-audit-completion/ for stale visible Generate Invoice workflow wording, stale completion-before-deposit language, stale legacy-expired language, and stale cancellation-preserve-payment wording
- [X] T051 [P] Run TypeScript/build validation with npm run build or npx tsc --noEmit and record any baseline vs introduced failures in specs/003-feature-audit-completion/implementation-audit.md
- [X] T052 [P] Run browser/manual validation for customer booking form, success screen, admin booking table, workflow modal, invoice preview, PDF/download, WhatsApp actions, mobile, and desktop per specs/003-feature-audit-completion/quickstart.md
- [X] T053 Review changed production code for reuse, no duplicate workflow, no unrelated redesign, sanitized errors, and scoped architecture preservation
- [X] T054 Review changed tests for focused coverage, no duplication, and clear assertions tied to newly implemented behavior
- [X] T055 Produce final implementation summary referencing specs/003-feature-audit-completion/implementation-audit.md and listing validation commands/results

## Dependencies & Execution Order

### Phase Dependencies

- Phase 1 Setup can begin immediately.
- Phase 2 Foundational Audit depends on Phase 1 and blocks all implementation phases.
- US1, US2, US3, and US4 implementation depend on Phase 2 audit classification.
- US5 depends on implementation and validation evidence from US1-US4.
- Final Phase depends on all user-story phases.

### User Story Dependencies

- US1 has no dependency after foundational audit and is the MVP customer-facing slice.
- US2 depends on foundational audit and can run after or alongside US1 once booking persistence is understood.
- US3 depends on US2 invoice ownership findings for invoice/payment consistency.
- US4 depends on foundational UI audit and can run alongside US1 after customer form ownership is clear.
- US5 depends on all prior story evidence.

## Parallel Execution Examples

### US1

- T015, T016, and T017 can run in parallel after T005-T014.
- T019 and T020 can run together after T018 if they touch separate success/message helpers.

### US2

- T023, T024, and T025 can run in parallel after T005-T014.
- T026 and T029 can run in parallel if the audited UI files do not overlap.

### US3

- T032, T033, and T034 can run in parallel after T005-T014.
- T035 and T036 should be sequenced before T038.

### US4

- T040 and T041 can run in parallel after T011.
- T042 must precede T043.

### US5

- T045 and T046 can run in parallel after US1-US4 implementation.
- T047-T049 should be sequential to keep the final report coherent.

## Implementation Strategy

### MVP First

1. Complete Phase 1 and Phase 2 audit tasks.
2. Deliver US1 so customer booking submission, success summary, and WhatsApp handoff are independently correct.
3. Validate US1 with focused tests and manual booking flow.

### Incremental Delivery

1. Add US2 invoice open/create-or-reuse and admin action cleanup.
2. Add US3 workflow/payment lifecycle consistency.
3. Add US4 customer booking form usability polish.
4. Complete US5 final audit report and validation evidence.
5. Run Final Phase checks and summarize remaining non-blocking recommendations.

## Format Validation

All task checklist items use the required format: `- [ ] T### [P?] [US?] Description with file path`.
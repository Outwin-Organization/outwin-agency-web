# Phase 0 Research: Booking Workflow Feature Audit and Completion

## Decision: Begin with a current-state implementation audit

**Rationale**: The feature targets an existing booking workflow. Auditing first prevents duplicated logic, protects working behavior, and creates evidence for every later change.

**Alternatives considered**: Implement directly from the specification; rejected because it could replace working behavior or create parallel workflows.

## Decision: Inventory current implementation surfaces before code changes

**Rationale**: The audit must document the current booking lifecycle, invoice lifecycle, workflow states, validation behavior, UI components, server actions, hooks, and services. This makes reuse decisions explicit and prevents accidental replacement of working code.

**Alternatives considered**: Audit only user-visible behavior; rejected because implementation reuse depends on knowing which internal surfaces already exist.

## Decision: Classify every requirement before code changes

**Rationale**: Each requirement must be classified as Already implemented, Partially implemented, Missing, Incorrect implementation, or UI improvement only. This classification controls task scope, test additions, and whether any architecture or schema change is justified.

**Alternatives considered**: Classify only failing scenarios; rejected because undocumented working scenarios could be missed.

## Decision: Reuse existing booking, admin, invoice, availability, validation, and test surfaces

**Rationale**: The project already has customer booking form code, Studio Admin booking/invoice components, workflow/payment helpers, Supabase services, schemas, and tests. The implementation phase must extend, refactor, simplify, or fix those surfaces rather than introduce replacements.

**Alternatives considered**: Build a new workflow layer; rejected because the requirement explicitly forbids full rewrites and parallel workflows.

## Decision: Preserve scheduling logic and add only required booking-rule enforcement

**Rationale**: The specification limits scheduling changes to Friday unavailability, Saturday-through-Thursday working days, 8:00 AM through 12:00 AM working hours, 12-hour AM/PM display, and independent 8 booked-hour daily limits for Studio and Cyclorama.

**Alternatives considered**: Redesign availability; rejected because the existing availability algorithm must remain unless audit evidence shows it cannot enforce the required rules.

## Decision: Replace visible Generate Invoice UX with invoice open/create-or-reuse actions

**Rationale**: Admins should not enter a separate invoice-generation workflow. Opening an invoice creates it automatically if missing, reuses the same record when present, and exposes View Invoice, Download PDF, and WhatsApp actions.

**Alternatives considered**: Keep a Generate Invoice button with idempotent behavior; rejected because the clarified UX removes the generation workflow from the admin surface.

## Decision: Keep booking as source of truth and enforce exactly one invoice per booking

**Rationale**: One booking owns exactly one invoice. Repeated or simultaneous invoice open/update attempts, booking edits, price edits, status changes, and history views must update or reuse the same invoice instead of creating duplicates, versions, inactive copies, or replacements. If the audit proves application-level reuse cannot guarantee this under concurrency, a narrowly justified database-level uniqueness constraint or equivalent protection is required.

**Alternatives considered**: Application-only reuse regardless of race conditions; rejected because duplicate invoices are prohibited. Invoice versioning or historical invoice copies are also rejected by the invoice rules.

## Decision: Derive payment status from booking workflow status while supporting clarified lifecycle exceptions

**Rationale**: The workflow must not expose an independent payment workflow. Deposit transitions produce Partially Paid. Completion with full payment recorded produces Paid/Fully Paid and does not require a prior deposit step. Cancellation before payment stays Unpaid. Cancellation after deposit becomes Refund for manual admin refund tracking only, with no automatic refund processing.

**Alternatives considered**: Independent payment status selector; rejected because it can create inconsistent booking and invoice states. Blocking completion until deposit is rejected because walk-in/full-payment bookings must be supported.

## Decision: Keep Expired as a supported workflow status

**Rationale**: Expired remains part of the business workflow for current and historical use and must remain readable and supported in admin views and validation.

**Alternatives considered**: Treat expired as legacy-only; rejected by the latest clarification.

## Decision: Prefer zero database migrations but allow an audited concurrency migration

**Rationale**: The audit must prove that existing schema cannot support the required workflow before any migration is introduced. The exact-one-invoice concurrency guarantee is a valid reason if current schema cannot enforce it. Any migration must document rationale, existing data impact, and rollback strategy.

**Alternatives considered**: Preemptively add constraints or columns; rejected until audit evidence exists.

## Decision: Friendly Arabic validation with server-side technical detail retention

**Rationale**: Customer/admin-facing validation must never expose stack traces, Supabase/database/Zod/runtime/configuration errors. Server logs should retain technical details for debugging while user-facing responses remain sanitized.

**Alternatives considered**: Pass through service errors; rejected because it leaks implementation details and creates inconsistent UX.

## Decision: Add tests only for discovered gaps

**Rationale**: Existing tests must be reviewed first. New tests should cover newly discovered or changed behavior without duplicating existing coverage.

**Alternatives considered**: Add a broad new test suite up front; rejected because it risks duplicate tests and unnecessary maintenance.
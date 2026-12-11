# Quickstart: Booking Workflow Feature Audit and Completion

## Prerequisites

- Install dependencies with the project package manager if not already installed.
- Configure the existing local environment required by the Supabase-backed booking workflow.
- Review the active spec, plan, data model, and contracts before implementation.

## Required Audit Before Code Changes

1. Trace the customer booking flow from form open to submit, success state, and WhatsApp handoff.
2. Trace admin dashboard visibility, booking review, customer contact, invoice open/create-or-reuse/view/download/WhatsApp, deposit, direct full-payment completion, cancellation, refund tracking, expired status, and history.
3. Document current booking lifecycle, current invoice lifecycle, current workflow states, current validation behavior, existing UI components, existing server actions, existing hooks, and existing services.
4. Review client, server, and database validation paths.
5. Review existing tests before adding tests.
6. Produce the audit report defined in `contracts/audit-report.md`.
7. Classify every requirement before implementation.

## Validation Commands

Use focused commands first, then broaden as needed:

```powershell
npm test
npm run build
```

Use Playwright or browser validation for customer booking form responsiveness, WhatsApp handoff, admin booking table, workflow modal, invoice preview, PDF/download behavior, and admin lifecycle smoke coverage when those scenarios cannot be proven by unit/integration tests alone.

## Manual Validation Scenarios

### Customer booking success

Expected result: a valid booking is created once, the customer sees booking number and summary immediately, and WhatsApp opens with booking number, customer name, requested services, date, time, duration, and notes when present.

### Booking rule failures

Expected result: invalid date, Friday, out-of-hours, and resource daily-hour violations are blocked with friendly Arabic messages and no raw implementation errors. Technical details remain available in server logs where applicable.

### Duplicate and refresh behavior

Expected result: double submit, refresh after submit, browser back, and page close after booking do not create duplicate bookings or duplicate invoices.

### Admin invoice open/create-or-reuse

Expected result: opening invoice for a booking without an invoice creates one record; opening again reuses the same invoice ID; relevant admin/invoice surfaces expose View Invoice, Download PDF, and WhatsApp actions without a visible Generate Invoice workflow.

### Simultaneous invoice access

Expected result: simultaneous invoice open/update attempts for the same booking do not create duplicate invoices. If the current schema cannot guarantee this, the audit documents the required database-level uniqueness or equivalent protection, data impact, and rollback strategy.

### Deposit and price edit

Expected result: deposit transition sets payment status to Partially Paid; later price edits preserve the recorded deposit, update the same invoice, and recalculate the remaining balance.

### Direct completion and history

Expected result: a booking may be marked Completed directly when full payment is recorded, including walk-in/full-payment cases. Payment becomes Paid/Fully Paid and the completed booking appears in history with the same invoice.

### Cancellation before payment

Expected result: cancellation requires valid workflow handling, payment status remains Unpaid, and the same booking/invoice relationship remains consistent.

### Cancellation after deposit

Expected result: cancellation requires a reason, payment status becomes Refund, the same invoice remains attached, and refund handling is manual admin tracking only with no automatic refund processing.

### Expired status

Expected result: Expired remains visible/readable and supported as a booking workflow status for current and historical business use.

### Migration decision

Expected result: no migration is introduced unless the audit proves current schema cannot support a mandatory requirement. Any required migration documents rationale, existing data impact, and rollback strategy.

## Completion Evidence

Before the feature is considered complete, the final report must list existing workflow discovered, audit findings, missing scenarios, validation issues, UI improvements, workflow improvements, components reused, components modified, components intentionally left unchanged, database changes if any, tests added, manual validation performed, and remaining recommendations.
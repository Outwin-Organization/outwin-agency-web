# Data Model: Booking Workflow Feature Audit and Completion

## Booking

Source-of-truth lifecycle record for a customer booking.

**Key attributes**:
- Booking number and identity
- Customer identity and contact details
- Requested services/resource type
- Date, time, duration, and notes
- Workflow status
- Pricing and payment-relevant totals when already owned by booking data
- Relationship to exactly one invoice

**Validation rules**:
- User-facing time displays use 12-hour AM/PM format.
- Friday bookings are unavailable; valid working days are Saturday through Thursday.
- Valid working window is 8:00 AM through 12:00 AM.
- Studio and Cyclorama enforce independent 8 booked-hour daily limits.
- Double submit, refresh/back after submit, and simultaneous booking attempts must not duplicate bookings or violate resource limits.

**Lifecycle rules**:
- Pending, Under Review, Confirmed, Completed, Cancelled, and Expired remain supported booking workflow states when present in the existing implementation.
- Payment status is derived from booking workflow transitions and must not be controlled through an independent payment workflow.
- Completion may occur without a prior deposit step when full payment is recorded, such as walk-in bookings paid in full.
- Cancellation before payment sets payment status to Unpaid.
- Cancellation after deposit sets payment status to Refund, requires a cancellation reason, and keeps the same invoice attached.
- Expired remains readable and supported for current and historical business use.

## Invoice

The single booking-owned customer-facing financial record.

**Key attributes**:
- Invoice identity
- Owning booking identity
- Workflow/review state
- Payment status derived from booking workflow
- Current totals and balance
- Customer-facing summary used for preview, download/PDF, and WhatsApp send flows

**Validation rules**:
- Exactly one booking owns exactly one invoice, including under simultaneous admin actions.
- Opening an invoice creates it only if missing and reuses the same invoice record when present.
- No duplicate invoices, replacement invoices, inactive invoice copies, or invoice versions are created.
- If application-level reuse cannot guarantee uniqueness under concurrency, a narrowly justified database-level uniqueness constraint or equivalent protection is required.
- Price edits after invoice creation update the same invoice.
- Price edits after deposit preserve recorded deposit and recalculate remaining balance.
- Completed booking history is a filtered view using the same invoice.

## Payment Status

Derived payment state for the booking-owned invoice.

**States in workflow**:
- Unpaid: initial invoice state and cancelled-before-payment state.
- Partially Paid: after the 50% deposit workflow transition.
- Paid/Fully Paid: after valid booking completion with full payment recorded.
- Refund: after cancellation when a deposit/payment was already recorded; used for manual admin refund tracking only.

**Rules**:
- Payment status is derived from booking workflow status.
- There is no independent payment workflow.
- Invalid transitions are blocked with clear feedback.
- The system does not perform automatic refund processing.

## Customer

Person submitting the booking and receiving WhatsApp communication.

**Key attributes**:
- Name
- Phone/WhatsApp number
- Requested services
- Booking date, time, duration, and notes

**Rules**:
- Success and WhatsApp summaries include booking number, customer name, requested services, date, time, duration, and notes when present.
- Missing WhatsApp number is handled with clear feedback rather than a broken link.

## Admin User

Studio operator who reviews bookings and advances the lifecycle.

**Responsibilities**:
- Review new bookings in the dashboard.
- Contact customer.
- Open the booking invoice, creating it automatically only if missing.
- View invoice, download/PDF invoice, and send invoice through WhatsApp.
- Record deposit workflow transition.
- Complete, cancel, or expire bookings through valid transitions.
- Record manual refund handling outside automatic payment processing when cancellation follows deposit.

## Validation Error Exposure

Boundary between user-facing feedback and technical diagnostics.

**Rules**:
- Customer/admin-facing messages are friendly Arabic messages.
- User-facing messages never expose Supabase, PostgreSQL, Zod, runtime, stack trace, or environment/configuration details.
- Server logs retain technical detail needed for debugging.

## Database Migration Decision

Audit-controlled decision record used only if schema changes become unavoidable.

**Required fields if a migration is proposed**:
- Rationale proving current schema cannot satisfy a mandatory requirement
- Existing data impact
- Rollback strategy

**Allowed migration trigger**:
- The audit proves existing schema cannot enforce one invoice per booking under simultaneous admin actions.

## Booking Audit Report

Required implementation deliverable produced before architecture changes and completed at the end.

**Required sections**:
- Existing workflow discovered
- Audit findings
- Missing scenarios
- Validation issues
- UI improvements
- Workflow improvements
- Components reused
- Components modified
- Components intentionally left unchanged
- Database changes if any
- Tests added
- Manual validation performed
- Remaining recommendations

**Current-state inventory**:
- Current booking lifecycle
- Current invoice lifecycle
- Current workflow states
- Current validation behavior
- Existing UI components
- Existing server actions
- Existing hooks
- Existing services

**Requirement classification values**:
- Already implemented
- Partially implemented
- Missing
- Incorrect implementation
- UI improvement only
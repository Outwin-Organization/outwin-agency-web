# Contract: Admin Booking Workflow

## Scope

Admin lifecycle from newly submitted booking visibility through invoice handling, deposit, completion, cancellation, expired status support, and completed-history visibility.

## Required Sequence

1. New booking appears inside the Admin Dashboard.
2. Admin reviews booking.
3. Admin contacts customer using available contact details.
4. Admin opens the booking invoice.
5. If the invoice is missing, the system creates it automatically; if it exists, the system reuses the same invoice record.
6. Initial invoice workflow status is Under Review and payment status is Unpaid.
7. Admin can View Invoice, Download PDF, and Send via WhatsApp from relevant invoice surfaces.
8. Customer pays 50% deposit when the booking follows a deposit flow.
9. Admin changes booking workflow status for the deposit transition.
10. Payment status automatically becomes Partially Paid and the same invoice updates in place.
11. Session completes.
12. Admin may mark booking Completed when full payment is recorded, including direct full-payment/walk-in scenarios without a prior deposit step.
13. Payment status automatically becomes Paid/Fully Paid.
14. Same invoice remains attached and completed booking appears in history without a second invoice.

## State Machine Rules

- Payment status is derived from booking workflow status.
- There is no independent payment workflow.
- Every transition is audited before changes are made.
- Working transitions remain unchanged.
- Missing transitions are implemented.
- Incorrect transitions are corrected.
- Invalid transitions are prevented with clear feedback.
- Cancellation before payment sets payment status to Unpaid.
- Cancellation after deposit sets payment status to Refund, requires cancellation reason, keeps the same invoice attached, and leaves refund handling as manual admin tracking only.
- Expired remains a supported workflow status for current and historical business use.

## Invoice Rules

- Booking remains the single source of truth.
- Exactly one booking owns exactly one invoice, including under simultaneous admin actions.
- Opening an invoice is idempotent: create only if missing, otherwise reuse/update the same invoice.
- The same invoice ID is preserved.
- Invoice history is preserved by status, not duplication.
- No duplicate invoices, replacement invoices, inactive invoice copies, or invoice versions are created.
- Price edits after invoice creation update the same invoice.
- Price edits after deposit preserve recorded deposit and recalculate remaining balance.
- If audit evidence proves application-level reuse cannot guarantee uniqueness under concurrency, a narrowly justified database-level uniqueness constraint or equivalent protection is required.
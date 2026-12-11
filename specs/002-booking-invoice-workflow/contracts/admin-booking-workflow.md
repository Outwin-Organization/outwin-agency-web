# Contract: Admin Booking Workflow

## Purpose

Defines the UI and mutation contract for managing the full booking lifecycle from the booking details modal.

## Actors

- Studio Manager: can manage booking lifecycle, edit booking fields, generate invoices, record/send invoice actions, and manually cancel/expire bookings.
- Account Manager: can manage assigned bookings according to existing scoped permissions.
- Management: read-only or restricted according to existing role behavior.

## Booking Detail Modal Contract

### Required Display Data

The modal must dynamically render displayable fields from the booking model instead of maintaining a duplicated hardcoded field list. Current field groups include customer/contact details, resources, schedule, script, equipment, photographer/editing requirements, custom equipment, notes, workflow/payment state, cancellation reason, and booking-owned pricing/payment summary. Future displayable booking fields must appear automatically through the same model/metadata contract without requiring modal-specific UI changes.

All lookup-backed values must be rendered as human-readable labels. Internal IDs must not appear as the primary display value.

### Required Actions

- Contact Customer: opens WhatsApp for the booking phone number.
- Edit Booking: enables in-modal editing.
- Save Changes: visible only while editing.
- Generate Invoice: creates the booking invoice if missing, otherwise updates the same invoice ID.
- Workflow Selector: updates booking status and derived payment status.
- Cancel Booking: sets Cancelled and requires cancellation reason.
- Expire Booking: manually sets Expired.

## Workflow Update Contract

### Input

- `bookingId`
- `workflowStatus`
- `cancellationReason` when `workflowStatus = Cancelled`

### Derived Values

| workflowStatus | paymentStatus |
|----------------|---------------|
| pending | unpaid |
| under_review | unpaid |
| confirmed | partial |
| completed | paid |
| cancelled | refunded |
| expired | standalone |

### Rules

- The caller must not provide an independent payment status.
- The mutation must persist booking status and payment status together.
- Cancelled requires a cancellation reason.
- Expired is a manual admin mutation only.
- Related booking detail, booking list, calendar, invoice list, invoice preview, revenue, and search query caches must be invalidated or refreshed.

## Booking Edit Contract

### Editable Fields

Editable booking model fields, including customer/contact fields, selected space/service/setup, booking date/time/duration, attendees, script fields, equipment fields, photographer/editing fields, custom equipment, custom notes, and booking-owned pricing fields, must be driven from the shared booking model/edit metadata rather than a modal-only hardcoded field list.

### Availability Revalidation

When any of these fields change, save must revalidate availability before persistence:

- `booking_date`
- `time_slot_start`
- `time_slot_end`
- `hours_count`
- `space_type`
- `setup_type`

### Failure Behavior

- If schedule or resource selection conflicts with another active booking or blocked slot, save is blocked.
- The validation must exclude the booking being edited from its own conflict set.
- A human-readable error message must tell the administrator to choose another available slot or resource.

## Invoice Generation Contract

### Input

- `bookingId`
- Booking-owned pricing values: base price, discount, total, deposit required, amount paid, balance due.
- Optional invoice notes if retained by current UI.

### Behavior

- If the booking has no invoice, create one linked to the booking.
- If the booking already has an invoice, update that same invoice row in place and preserve its ID.
- Never create a replacement invoice, duplicate invoice, inactive superseded invoice, or invoice-version record for the same booking.
- Completed/history invoice lists must show the same invoice through filtering, not through copied or superseded invoice records.
- Set or preserve booking workflow as Under Review with payment Unpaid unless the booking is already in a later valid state.
- Open the unified invoice preview after generation.

### Failure Behavior

- Missing pricing blocks generation.
- Invalid booking ID blocks generation.
- Unauthorized role blocks mutation.
- Missing/invalid WhatsApp phone only blocks WhatsApp sending, not invoice creation.
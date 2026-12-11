# Contract: Invoice Preview

## Purpose

Defines the single invoice preview experience used from booking modal, invoice list, and completed/history invoice views.

## Canonical Route

Use one canonical preview route for every invoice entry point. Existing duplicate preview implementations must be consolidated so both entry points render the same template and data shape.

## Required Data

### Invoice-Owned Metadata

- Invoice ID, preserved for the booking lifecycle.
- Invoice number.
- Issue date.
- Due date when retained by current business flow.
- Send/download metadata when available.

### Booking-Owned Rendered Data

- Dynamically rendered displayable booking model fields, including current customer/contact details, resources, schedule, script, equipment, photographer/editing requirements, custom notes, workflow/payment state, and booking-owned pricing/payment summary.
- Future displayable booking fields exposed by the booking model/metadata contract without invoice-template-specific UI changes.

### Company Information

Company information must be loaded from the central editable invoice company configuration file, not Sanity.

- Outwin Studio name.
- Logo.
- Tax number.
- Commercial registration.
- Address.
- Contact information.
- Website, email, and WhatsApp.

## Rendering Rules

- Booking-owned data is always rendered live from the current booking.
- Booking detail sections are generated dynamically from the booking model/metadata contract rather than a hardcoded invoice field list.
- New invoice previews must not render stale customer, service, schedule, equipment, notes, pricing, or payment data from invoice-owned copies.
- Optional blank fields must be omitted or clearly marked as unavailable.
- Human-readable labels must be shown instead of internal IDs.
- The preview must support browser print/PDF download behavior from the same template.

## Entry Points

- Booking details modal after invoice generation.
- Invoice list preview action.
- Completed/history invoice list preview action.

All entry points must resolve to the same invoice ID, route, and template.

## WhatsApp Sending

The send action must:

- Use the customer's booking phone number when valid.
- Include enough invoice context for the customer to identify the invoice and deposit/remaining payment.
- Mark/log sent state using the existing messaging/invoice logging pattern where available.
- Be disabled with a clear message when the phone number is unavailable or invalid.

## Historical Scope

Historical booking or invoice backfill/migration is not required. Existing records may remain untouched; this contract governs newly created bookings and invoices under the booking-centric workflow, which must not create inactive superseded invoices.
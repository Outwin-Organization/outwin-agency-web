# Quickstart: Booking Requirements Sync Validation

## Goal

Validate that booking requirements are saved once and then displayed and billed consistently across the booking success summary, admin booking modal, and invoice flow.

## Prerequisites

- Local environment configured for the existing Outwin Supabase project
- Latest migration for booking requirements snapshot fields applied
- Active `price_config` rows exist for at least one package and the tested add-ons

## Core validation scenarios

### Scenario 1: Public booking submission stores canonical requirements

1. Submit a public booking with:
   - one service
   - one package/session
   - one setup
   - at least two add-ons
   - custom notes
2. Confirm the created booking row contains:
   - `requirements_snapshot`
   - `requirements_version = 1`
   - booked package price in the snapshot
3. Confirm the success summary shows the same selected requirements and booked estimated prices.

**Expected outcome**: The customer sees a summary derived from what was actually saved, not from transient form-only state.

### Scenario 1b: Service with no valid package cannot be submitted

1. Use a service state where no valid package/session is available for booking.
2. Attempt to continue and submit the booking.
3. Confirm no booking is created.
4. Confirm the customer sees a clear explanation that no selectable package is currently available.

**Expected outcome**: The booking flow blocks incomplete commercial submissions before any booking record is saved.

### Scenario 2: Booking detail modal reads the same source

1. Open the saved booking from the dashboard.
2. Confirm the modal shows:
   - same service/package/setup selections
   - setup code
   - add-ons
   - confirmation method
   - notes
3. Confirm displayed values match the stored snapshot.

**Expected outcome**: Admin booking detail meaning matches the public summary for the same booking.

### Scenario 3: Invoice uses booked package price and current add-on prices

1. Open or refresh an invoice for the booking.
2. Confirm the package line uses the booked package price from the booking snapshot.
3. Update one add-on price in `price_config`.
4. Refresh the invoice again.
5. Confirm the package line remains unchanged and the changed add-on line reflects the new current price.

**Expected outcome**: Package price is pinned; add-ons follow current active pricing.

### Scenario 4: Missing active add-on price raises review state

1. Deactivate or remove the active `price_config` entry for one saved add-on.
2. Refresh the invoice.
3. Confirm that add-on still appears on the invoice as a zero-priced line item for review.
4. Confirm review state is raised on the booking/invoice metadata.

**Expected outcome**: Invoice generation remains truthful, billing does not invent a missing price, and operations can see a review condition.

### Scenario 4b: Fulfillment-visible but non-billable requirement stays visible without billing

1. Create or edit a booking with a requirement that must stay visible operationally but is not billable.
2. Open the booking modal and confirm the requirement is visible in the booking summary.
3. Open or refresh the invoice.
4. Confirm the same requirement remains visible in invoice context notes or summary.
5. Confirm it does not create a billable invoice line item unless the billing rule explicitly marks it billable.

**Expected outcome**: Operational context remains visible without turning every visible requirement into a customer charge.

### Scenario 5: Admin edits update the canonical source

1. Edit a saved booking’s requirements from the admin modal.
2. Confirm `requirements_version` increments.
3. Confirm the modal reflects the saved changes.
4. Attempt to open or refresh the invoice before saving and confirm the action is blocked.
5. Save the booking changes.
6. Refresh the invoice.
7. Confirm invoice items are regenerated from the latest saved version.

**Expected outcome**: Unsaved admin edits never regenerate invoices; only the latest saved booking requirements version can do that.

### Scenario 6: Legacy booking fallback remains functional

1. Open a booking created before this feature with no snapshot.
2. Confirm the modal still renders requirement meaning.
3. Open the invoice for that booking.
4. Confirm invoice access still works and derives items from fallback normalization.

**Expected outcome**: No forced backfill is required for existing bookings.

## Suggested validation commands

- `npm run build`
- targeted manual browser validation of public booking, dashboard booking modal, and invoice preview flows

## Related artifacts

- [data-model.md](data-model.md)
- [contracts/booking-requirements-summary.md](contracts/booking-requirements-summary.md)
- [contracts/invoice-requirements-derivation.md](contracts/invoice-requirements-derivation.md)

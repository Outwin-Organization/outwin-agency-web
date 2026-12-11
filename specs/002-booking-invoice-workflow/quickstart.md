# Quickstart: Booking-Centric Order & Invoice Workflow

## Prerequisites

- Dependencies installed with `npm install`.
- Supabase local or target project configured with existing studio booking migrations.
- Supabase MCP available for pre-implementation schema inspection; if unavailable, pause implementation and connect it before schema changes.
- Central editable invoice company configuration file defined during implementation.
- A dashboard user with a role allowed to manage studio bookings.
- At least one submitted booking with customer, service, setup, schedule, and requirement fields.

## Setup

1. Inspect the current Supabase schema through Supabase MCP and record reused tables, relationships, columns, and any required migration changes in implementation-audit.md.

2. Review the feature plan and contracts:

   ```powershell
   Get-Content specs/002-booking-invoice-workflow/plan.md
   Get-Content specs/002-booking-invoice-workflow/contracts/admin-booking-workflow.md
   Get-Content specs/002-booking-invoice-workflow/contracts/invoice-preview.md
   ```

3. Run the focused automated checks after implementation:

   ```powershell
   npm test -- --runInBand
   ```

4. Run the app for manual validation:

   ```powershell
   npm run dev
   ```

## Validation Scenarios

### Scenario 1: Booking Modal Is the Management Surface

1. Open `/studio/bookings`.
2. Open a booking details modal.
3. Confirm the modal dynamically shows all displayable booking model fields, including customer information, contact information, space, service, setup, date, time, hours, attendees, script data, equipment selections, photographer/editing requirements, custom equipment, notes, and pricing when available.
4. Confirm lookup-backed values display readable labels rather than IDs.
5. Enable edit mode.
6. Confirm Save Changes appears only while editing.

Expected result: The administrator can review and edit booking-owned information from the modal without switching to an invoice-first workflow.

### Scenario 2: Unified Workflow Selector

1. In the booking modal, select each workflow state in turn on a test booking.
2. Verify the derived payment state follows the mapping in [data-model.md](data-model.md).
3. Attempt to change payment status independently.

Expected result: Independent payment status selection is unavailable, and every booking status update persists the mapped payment status.

### Scenario 3: Manual Cancellation and Expiration

1. Change a booking to Cancelled without a reason.
2. Enter a cancellation reason and save.
3. Change another booking to Expired manually.
4. Confirm no countdown or automatic expiration path changes a pending booking without admin action.

Expected result: Cancellation requires a reason, Expired is manual, and automatic expiration is absent.

### Scenario 4: Admin Edit Availability Revalidation

1. Open a booking in edit mode.
2. Change date/time/resource fields to overlap another active booking or blocked slot.
3. Try saving.
4. Change to an available slot and save.

Expected result: Conflicting schedule/resource edits are blocked; available edits save successfully.

### Scenario 5: One Invoice Record per Booking Lifecycle

1. Open a booking with no invoice.
2. Enter pricing and generate an invoice.
3. Generate again for the same booking with updated booking-owned pricing.
4. Open the invoice list.

Expected result: The booking has exactly one invoice record; repeated generation, pricing updates, payment changes, booking completion, and history-list access all preserve the same invoice ID.

### Scenario 6: Live Booking Data in Invoice Preview

1. Generate an invoice for a booking.
2. Open the preview from the booking modal.
3. Open the same invoice from the invoice list.
4. Edit booking-owned customer, schedule, requirement, or pricing data.
5. Reopen the invoice preview.

Expected result: Both entry points use the same preview and show current booking-owned data, including any displayable future booking fields exposed by the booking model/metadata contract.

### Scenario 7: WhatsApp and PDF/Print Actions

1. Open an invoice preview for a booking with a valid customer phone number.
2. Use the WhatsApp send/share action.
3. Use print/download PDF behavior.
4. Repeat with a booking that has no valid phone number.

Expected result: WhatsApp works only with a valid phone number; print/download remains available from the canonical preview.

## Expected Automated Coverage

- Unit tests for booking-status to payment-status mapping.
- Unit/integration tests for invoice generation create-once/update-in-place behavior that preserves invoice ID.
- Unit/integration tests for booking-owned pricing calculations.
- Integration tests for admin edit availability validation using the real availability service.
- Regression checks that automatic expiration route/cron behavior no longer mutates bookings.
- Rendering or component tests for one invoice preview data contract where feasible.
- Rendering tests for dynamic booking model field output in both the modal and invoice preview.
- Tests or static checks proving invoice company identity is imported from the central config file instead of Sanity or component literals.

## Final Implementation Notes

- Canonical invoice preview route: `/invoices/[id]/preview`.
- Dashboard invoice preview route redirects to the canonical preview route.
- Invoice generation creates one invoice per booking, then updates that same invoice ID in place while storing pricing/payment totals on `bookings`.
- Invoice company identity is imported from `src/lib/studio-admin/invoice-company-config.ts`.
- Focused validation used during implementation:

  ```powershell
  npx jest --runTestsByPath __tests__\BookingDetailModal.test.tsx __tests__\BookingStatusModal.test.tsx __tests__ooking-workflow.test.ts __tests__ooking-workflow.integration.test.ts __tests__ooking-pricing.test.ts __tests__dmin-booking-edit-availability.test.ts __tests__ooking-expiry-removal.test.ts __tests__\invoice-generation-workflow.test.ts __tests__\invoice-preview-contract.test.tsx __tests__\invoice-whatsapp-actions.test.tsx
  npx tsc --noEmit --pretty false
  ```

- Current TypeScript validation is blocked by pre-existing non-US3 issues in old booking action/slot tests, booking form `time`/`notes` typing, and `booking-stats` import typing.
- 2026-07-29 focused Jest validation passed for booking modal/status/workflow and invoice generation/preview/WhatsApp tests: 7 suites, 27 tests.
- 2026-07-29 Playwright smoke validation passed for `tests/visual/studio-booking-workflow.spec.ts`.
- 2026-07-29 Supabase MCP verification found one existing historical duplicate invoice set; new generation code now reuses an existing invoice by `booking_id` and does not write `is_active`.

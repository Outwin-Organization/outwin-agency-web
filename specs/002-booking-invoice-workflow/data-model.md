# Data Model: Booking-Centric Order & Invoice Workflow

## Booking

Central source of truth for studio booking lifecycle, customer-submitted details, pricing, payment progress, cancellation, invoice-rendered business data, and dynamically displayable booking fields.

### Fields

- `id`: unique booking identifier.
- `booking_number`: human-facing booking number when available.
- `customer_id`: linked customer record.
- `customer_name`, `customer_phone`, `customer_email`, `customer_type`: customer-submitted contact and classification data.
- `space_type`, `service_type`, `setup_type`: selected studio resources; displayed as human-readable labels.
- `booking_date`, `time_slot_start`, `time_slot_end`, `hours_count`: schedule and duration.
- `attendees`: number of attendees.
- `script_status`, `script_idea`, `script_file_name`, `script_file_url`, `script_file_path`: script information.
- `equipment_option`, `needs_photographer`, `needs_editing`, `editing_type`: production requirements.
- `custom_cameras`, `custom_extra_lighting`, `custom_teleprompter`, `custom_gimbal`, `custom_notes`: custom setup details.
- `status_id`: selected workflow status.
- `payment_status_id`: derived from workflow status.
- `cancellation_reason`: required when workflow status is Cancelled.
- `base_price`: administrator-entered service price.
- `discount_amount`: booking-owned discount value.
- `total_amount`: calculated final total.
- `deposit_required`: calculated required deposit, defaulting to 50% of `total_amount`.
- `amount_paid`: booking-owned amount paid.
- `balance_due`: calculated remaining balance.
- `is_manual`: whether the booking was created by an administrator.
- `created_by`, `created_at`, `updated_at`: audit metadata.

### Validation Rules

- Payment status must be derived from workflow status, not selected independently.
- Cancelled status requires a non-empty cancellation reason.
- Expired status can only be set manually by an administrator.
- Schedule/resource edits must be checked against active bookings and blocked slots before save.
- Availability validation must exclude the booking being edited from its own conflict set.
- Invoice generation requires valid booking-owned pricing fields.
- Booking-owned pricing values must be non-negative; `total_amount` must equal base price minus discount; `balance_due` must equal total minus amount paid.
- Booking modal and invoice preview display must be generated from displayable booking model fields rather than hardcoded duplicated field lists.

## Workflow Status

Lookup entity defining booking lifecycle state.

### Values

- `pending`
- `under_review`
- `confirmed`
- `completed`
- `cancelled`
- `expired`

### Transitions

```text
Pending -> Under Review
Pending -> Cancelled
Pending -> Expired
Under Review -> Confirmed
Under Review -> Cancelled
Under Review -> Expired
Confirmed -> Completed
Confirmed -> Cancelled
Confirmed -> Expired
Completed -> terminal
Cancelled -> terminal
Expired -> terminal
```

Manual administrator action is required for Cancelled and Expired.

## Payment Status

Derived booking payment progress.

### Mapping

| Workflow Status | Payment Status |
|-----------------|----------------|
| Pending | Unpaid |
| Under Review | Unpaid |
| Confirmed | Partially Paid |
| Completed | Paid |
| Cancelled | Refunded |
| Expired | Standalone |

### Validation Rules

- Payment status is not independently editable in the admin UI.
- Any workflow-status update must persist the mapped payment status atomically with the booking status update.

## Invoice

Customer-facing representation of a booking. Invoice owns invoice identity and delivery metadata only; booking owns customer, schedule, service, pricing, and payment business data.

### Fields

- `id`: unique invoice identifier.
- `booking_id`: linked booking; required.
- `customer_id`: linked customer; can be derived from booking but kept for existing compatibility.
- `invoice_number`: human-facing invoice number.
- `issue_date`: date invoice was created or first issued.
- `due_date`: payment due date if retained by current invoice flow.
- `sent_at`: latest send timestamp.
- `pdf_url`: optional generated/downloaded PDF reference if retained.
- `created_at`, `updated_at`: audit metadata.

### Validation Rules

- A booking must have no more than one invoice record for its lifecycle.
- `booking_id` must be unique for newly generated invoices.
- Generating an invoice for a booking with an existing invoice updates that same invoice row in place and preserves the invoice ID.
- Completing a booking moves the same invoice into completed/history views by filtering on booking or payment status, not by creating a replacement record.
- Invoice preview must render current booking-owned customer, booking, pricing, and payment fields.
- Invoice must not own separate copies of booking-owned details.
- Invoice preview must use the same dynamic booking field renderer or field metadata contract as the booking details modal where feasible.

## Invoice Company Configuration

Central editable configuration-file source for the company identity shown on invoices. This is not stored in Sanity for this feature.

### Fields

- `name`: legal or display company name.
- `logo`: invoice logo asset reference.
- `tax_number`: tax registration number when applicable.
- `commercial_registration`: commercial registration value when applicable.
- `address`: company address.
- `phone`, `whatsapp`, `email`, `website`: invoice contact channels.

### Validation Rules

- Invoice templates must import company identity from this central config file.
- Company identity must not be fetched from Sanity or duplicated as scattered component literals.

## Invoice Item

Existing invoice line item structure. New behavior should avoid duplicating booking-owned service details where feasible.

### Fields

- `id`
- `invoice_id`
- `item_name`
- `item_description`
- `quantity`
- `unit_price`
- `total_price`
- `sort_order`

### Validation Rules

- Existing invoice items may remain untouched when outside the new workflow scope.
- New workflow generation must update invoice items for the same invoice ID in place or derive rendered line items from booking-owned data; it must not create replacement invoices to represent changed line items.

## Payment

Payment event tied to booking payment progress.

### Fields

- `id`
- `invoice_id`
- `booking_id`
- `amount`
- `payment_method_id`
- `reference_number`
- `payment_date`
- `recorded_by`
- `created_at`, `updated_at`

### Validation Rules

- Recording payment must update booking-owned `amount_paid` and `balance_due`.
- Booking status changes remain the driver of payment status; payment recording should support the Confirmed/Completed workflow without independently exposing payment status selection.

## Customer

Customer identity and contact entity used by bookings and invoices.

### Fields

- `id`
- `full_name`
- `whatsapp_number`
- `email`
- `customer_type`
- booking/revenue summary fields already present in current schema.

### Validation Rules

- WhatsApp actions require a valid phone number.
- Missing/invalid phone numbers must block WhatsApp actions without blocking unrelated booking actions.
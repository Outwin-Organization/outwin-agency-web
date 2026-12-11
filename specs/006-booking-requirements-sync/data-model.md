# Data Model: Booking Requirements Sync

## 1. Booking Requirements Snapshot

**Purpose**: Canonical representation of the selected booking requirements saved on the booking.

**Stored on**: `bookings.requirements_snapshot` (`jsonb`)

### Core fields

- `version`: snapshot schema version
- `customer_type`: `client` or `photographer`
- `confirmation_method`: selected method key and display label
- `space`: selected space key and label
- `service`: selected service key and label
- `setup`: selected setup key, label, and setup code
- `session`: selected package/session key, label, detail lines, unit label, and booked package price
- `photographer_rental`: photographer-rental choice plus selected equipment labels when applicable
- `timing`: date, start/end time, and booked duration
- `attendees`: attendee count
- `addons[]`: structured add-ons with key, label, quantity, price keys, booked estimate, and billing mode, while preserving enough meaning to keep non-billable operational selections visible in summaries
- `notes`: free-text booking notes
- `pricing`: booked package price and estimated total at submission time

### Validation rules

- Session price is nullable only when no session/package applies.
- Add-ons must carry stable identifying keys and the `price_keys` used to resolve current pricing later.
- Snapshot labels are display-ready and must not require UI-only reconstruction.
- A selected service must not be persisted as a completed booking submission without at least one valid package/session choice.

## 2. Booking Versioning & Review State

**Stored on**: `bookings`

### New fields

- `requirements_version`: integer incremented whenever admins save requirement changes
- `pricing_review_required`: boolean flag raised when invoice derivation cannot resolve a required priced add-on
- `pricing_review_reason`: nullable text describing the review condition

### State transitions

- New booking submission: `requirements_version = 1`, review flag cleared
- Admin updates requirement-affecting fields: version increments by 1
- Invoice refresh with unresolved active add-on price: review flag set and reason stored
- Successful invoice refresh with resolved pricing: review flag cleared

## 3. Booking Summary View

**Purpose**: Reusable normalized display model derived from the saved booking snapshot.

**Consumers**:

- Public booking success summary
- Admin booking detail modal
- Booking confirmation/WhatsApp copy

### Key fields

- Session/package display label
- Session detail lines
- Setup label and setup code
- Confirmation method text
- Add-on display lines with booked estimate text where applicable, including operationally visible non-billable selections
- Notes and timing data

## 4. Invoice Derivation Context

**Purpose**: Normalized input used to generate invoice line items from a booking.

**Sources**:

- Saved booking snapshot for package/session identity, booked package price, and add-on identity
- Current active `price_config` rows for add-on pricing
- Existing booking scalar fields only as legacy fallback when snapshot is absent

### Billing rules

- Package/session line uses `session.unit_price_at_booking`
- Add-on lines use current active prices resolved from stored `price_keys`
- Non-priced notes never become invoice lines
- Fulfillment-visible but non-billable requirements remain visible in booking and invoice context summaries but not as billable invoice lines
- Missing current active add-on price prevents that line from being auto-generated and raises review state

## 5. Invoice Requirements Provenance

**Stored on**: `invoices`

### New field

- `source_requirements_version`: integer version of the booking requirements used for the current invoice items

### Purpose

- Makes invoice refresh auditable
- Allows operators to know whether an invoice is stale relative to current booking requirements

## 6. Legacy Booking Compatibility

**Rule**: Bookings created before this feature may not contain `requirements_snapshot`.

### Compatibility behavior

- Read paths must attempt snapshot first
- If snapshot is absent, derive a temporary normalized requirements view from current scalar fields such as `service_type`, `setup_type`, `session_key`, `session_price`, and `custom_*`
- Legacy fallback must preserve display and invoice access without requiring immediate backfill

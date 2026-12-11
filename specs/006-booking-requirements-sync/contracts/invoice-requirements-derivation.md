# Contract: Invoice Requirements Derivation

## Purpose

Defines the rules for converting saved booking requirements into invoice line items.

## Inputs

- Booking requirements snapshot from `bookings.requirements_snapshot`
- Current active `price_config` rows
- Legacy scalar booking fields only when snapshot is absent

## Outputs

- Ordered invoice item list
- Booking/invoice review flag updates when required pricing cannot be resolved
- `source_requirements_version` persisted on the invoice header

## Derivation rules

1. The package/session line uses the booked package price stored with the booking snapshot.
2. Add-on lines use the current active price resolved from the add-on `price_keys`.
3. A non-billable booking note never becomes an invoice item.
4. Requirements that are operationally visible but not billable remain visible in booking and invoice context summaries, but do not become billable invoice line items unless explicitly marked billable.
5. Included or informational selections may remain zero-priced informational lines where the existing invoice UX expects them.
6. If an add-on has no valid current active price, that add-on line is skipped from automatic invoice generation and review state is raised.
7. Invoice refresh always derives from the latest saved booking requirements version.

## Required side effects

- Persist `bookings.pricing_review_required = true` and `pricing_review_reason` when rule 5 occurs
- Persist `bookings.pricing_review_required = false` and clear the reason when all required add-on prices resolve successfully
- Persist `invoices.source_requirements_version` to the version used for the current generated draft

## Compatibility rule

- If the booking snapshot is absent, the derivation path must fall back to a normalized read model built from existing scalar booking columns without blocking invoice access

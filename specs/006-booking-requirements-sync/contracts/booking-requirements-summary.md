# Contract: Booking Requirements Summary

## Purpose

Defines the normalized summary payload that customer-facing and admin-facing booking views must share.

## Producer

- Booking creation actions after successful persistence
- Booking detail read helpers for saved bookings

## Consumer surfaces

- Public booking success summary
- Booking confirmation message / WhatsApp handoff
- Admin booking detail modal

## Required payload shape

- `sessionLabel: string | null`
- `sessionDetailsText: string | null`
- `setupLabel: string | null`
- `setupCode: string | null`
- `confirmationMethodText: string | null`
- `notes: string | null`
- `lines: Array<{ key: string; label: string; value: string; code?: string | null; priceText?: string | null }>`

## Behavioral rules

1. Payload values come from the saved booking requirements snapshot when present.
2. The public success summary must show booked estimated prices captured at submission time.
3. The admin modal must show the same selected service/package/setup/add-on meaning and setup code from the same normalized payload.
4. Legacy bookings may use fallback-derived values, but the payload shape must remain identical.
5. Empty optional values are omitted from rendered summary rows rather than replaced with invented content.

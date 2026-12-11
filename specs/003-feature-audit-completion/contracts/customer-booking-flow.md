# Contract: Customer Booking Flow

## Scope

Customer-facing booking flow from opening the booking form through successful booking confirmation and WhatsApp handoff.

## Required Sequence

1. Customer opens booking form.
2. Customer fills all required information.
3. Validation occurs before booking creation.
4. Booking is created exactly once.
5. Customer immediately sees booking number, booking summary, and WhatsApp button.
6. WhatsApp opens with booking number, customer name, requested services, date, time, duration, and notes when present.

## Validation and Failure Behavior

- Friday bookings are unavailable.
- Valid working days are Saturday through Thursday.
- Valid working window is 8:00 AM through 12:00 AM.
- Studio and Cyclorama each enforce independent 8 booked-hour daily limits.
- Invalid dates, unavailable times, missing required fields, network failures, and unexpected server failures show friendly Arabic messages.
- User-facing messages must not expose Supabase errors, PostgreSQL errors, database errors, Zod internals, stack traces, runtime errors, or environment/configuration errors.
- Server logs should retain technical details needed for debugging.

## UX Requirements

- Only the customer booking form may be redesigned.
- Branding, colors, typography, and visual identity are preserved.
- Improve spacing, hierarchy, responsiveness, accessibility, loading states, and usability.
- Refresh/back after submit and double submit must not create duplicate bookings.
- Booking success state must remain usable on mobile and desktop and must show the booking summary before WhatsApp handoff.
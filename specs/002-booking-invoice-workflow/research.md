# Research: Booking-Centric Order & Invoice Workflow

## Decision: Extend Existing Studio Admin Architecture

**Rationale**: The current app already has Studio Admin pages, booking modal components, invoice hooks, Supabase booking services, availability services, and tests. Extending these paths satisfies the constitution's incremental-improvement rule and minimizes regression risk.

**Alternatives considered**:

- Build a new order-management area: rejected because it duplicates current dashboard functionality.
- Replace existing booking/invoice components wholesale: rejected because it risks UI drift and larger migration scope.

## Decision: Centralize Booking-to-Payment Workflow Mapping

**Rationale**: `useBookingStatus` currently accepts both booking status and payment status, and the modal also exposes a separate `BookingPaymentStatusSelect`. The spec requires one workflow selector where payment status is derived from booking status. A shared mapping should drive UI labels, mutation input, validation, and tests.

**Alternatives considered**:

- Keep separate payment selector: rejected because it permits invalid status combinations.
- Duplicate mapping in UI and mutation: rejected because it creates drift between displayed and persisted state.

## Decision: Store Pricing and Payment Amounts on Booking

**Rationale**: The clarified spec makes booking the owner of final service price, discount, total, deposit required, amount paid, and remaining balance. Existing invoice code stores these values on `invoices`; planning must migrate new behavior to booking-owned fields and make invoices render those fields.

**Alternatives considered**:

- Keep pricing on invoice: rejected because invoice-owned pricing conflicts with booking source-of-truth.
- Split base price on booking and discounts on invoice: rejected because it keeps pricing ownership ambiguous.

## Decision: Maintain One Invoice Record per Booking Lifecycle

**Rationale**: The clarified spec requires exactly one invoice record for each booking lifecycle. Invoice generation must create the invoice only when missing, then update the same invoice row in place for pricing, payment status, booking-detail changes, sending, completion, and history views.

**Alternatives considered**:

- Multiple invoices per booking: rejected because it creates competing customer-facing records and breaks invoice identity.
- Inactive superseded invoices: rejected because history represents completed invoices, not replaced versions.
- Block repeat generation entirely: rejected because administrators need generation to update and preview the existing invoice.

## Decision: Render Invoices from Live Booking Data

**Rationale**: The clarified spec chooses live booking rendering after generation, sending, and download. Both current preview routes already join bookings, but one client preview and one dashboard preview render different templates and some invoice-owned fields. The plan should consolidate to one route/template and fetch booking-owned fields for all business data.

**Alternatives considered**:

- Snapshot at generation: rejected by clarification.
- Snapshot after sending/download: rejected by clarification.

## Decision: Remove Automatic Expiration Entry Points

**Rationale**: Current implementation includes `src/app/api/cron/expire-bookings/route.ts`, `supabase/migrations/20260708030000_expire_overdue_bookings_cron.sql`, `expires_at`, and `useExpiryCountdown` UI. The spec requires no automatic expiration; Expired is manual only. Planning should remove scheduled invocation, stop showing countdown urgency, and keep manual Expired workflow state.

**Alternatives considered**:

- Keep cron but disable in UI: rejected because automatic data mutation would still exist.
- Keep automatic expiration only for pending bookings: rejected because the spec says bookings should never expire automatically.

## Decision: Reuse AvailabilityService for Admin Edits

**Rationale**: Existing customer booking creation revalidates against `getActiveBookingsForDate`, `getBlockedSlotsForDate`, and `validateBookingRequest`. Admin edits to date/time/space/setup/duration should reuse the same validation behavior while excluding the booking being edited from conflict checks.

**Alternatives considered**:

- Trust admin edits: rejected because it can create overlapping bookings.
- Warn but allow save: rejected by clarification; saving must be blocked until conflicts are resolved.

## Decision: Keep WhatsApp as Link-Based Action Unless Existing Sender Hook Applies

**Rationale**: The current code already uses `buildWaMeLink`, `useSendInvoiceWhatsApp`, and WhatsApp logs. Contact-customer can stay link-based; invoice sending should reuse the existing send hook/logging behavior if it already records status.

**Alternatives considered**:

- Add a new messaging integration: rejected because no new external provider is required by the spec.
- Make all WhatsApp actions automated sends: rejected because contact customer only requires opening WhatsApp.

## Decision: Use Central Config for Invoice Company Identity

**Rationale**: Invoice company identity, including name, logo, tax number, commercial registration, address, contact information, website, email, and WhatsApp, must come from one editable configuration file. Sanity is not the source of truth for invoice company details, and invoice templates should import the config instead of scattering literal company copy.

**Alternatives considered**:

- Source invoice company identity from Sanity: rejected by decision because invoice identity should be config-owned.
- Hardcode company fields directly in invoice components: rejected because future updates would require template edits and create drift.

## Decision: Limit Scope to Newly Created Bookings and Invoices

**Rationale**: Backfilling or migrating historical bookings and invoices is not required. Implementation can leave existing historical records untouched, but new behavior must not create inactive superseded invoices for any booking.

**Alternatives considered**:

- Backfill historical invoice and booking data: rejected because it adds migration risk outside the feature scope.
- Preserve compatibility fallbacks for all historical invoice shapes: rejected because historical compatibility is not a requirement for this feature.

## Decision: Dynamically Render Booking Model Fields

**Rationale**: The booking details modal and invoice preview must render displayable booking fields from the booking model rather than duplicated hardcoded field lists. This keeps future booking fields visible in both surfaces without UI changes.

**Alternatives considered**:

- Maintain separate hardcoded field lists in modal and invoice preview: rejected because future fields would drift or be omitted.
- Manually update both surfaces for each new booking field: rejected because it violates the dynamic rendering requirement.

## Decision: Require Supabase MCP Schema Inspection Before Implementation

**Rationale**: The implementation must inspect the existing Supabase database schema before migrations or data-access changes, then reuse existing tables, relationships, and columns whenever possible. This prevents duplicate schema objects and keeps the workflow aligned with the current database.

**Alternatives considered**:

- Infer schema only from TypeScript types or existing migrations: rejected because generated types and migration history can drift from the live schema.
- Create new replacement tables for booking/invoice behavior: rejected because the feature should extend the existing model.
## Decision: Preserve Existing RLS Role Model

**Rationale**: Current policies distinguish `studio_manager`, `account_manager`, and `management`, with management read-only in several UI paths. The feature should keep scoped access and ensure booking/invoice mutations remain limited to authorized admin roles.

**Alternatives considered**:

- Open all invoice actions to every dashboard role: rejected for security and existing role consistency.
- Introduce new roles: rejected because the spec does not require persona expansion.
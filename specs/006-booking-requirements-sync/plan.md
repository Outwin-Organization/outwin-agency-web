# Implementation Plan: Booking Requirements Sync

**Branch**: `N/A - Spec Kit branch hook not configured` | **Date**: 2026-08-26 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/006-booking-requirements-sync/spec.md`

## Summary

Unify booking service requirements across the public booking form, the customer submission summary, the admin booking detail modal, and invoice line-item generation by introducing a booking-owned requirements snapshot as the single source of truth. The implementation will extend the existing Supabase-backed booking and invoice workflow incrementally: preserve the current booking form UX, keep existing scalar booking fields for compatibility, persist a normalized requirements snapshot plus version metadata on the booking, block booking submission when a selected service has no valid package, derive customer/admin display data from the same saved source, and regenerate invoice items from that source with explicit package-price pinning plus fulfillment-versus-billing visibility rules.

## Technical Context

**Language/Version**: TypeScript 5, React 19, Next.js 15 App Router

**Primary Dependencies**: Supabase JS/SSR, React Query, Zod, existing studio booking catalogs and studio-admin hooks/components

**Storage**: Supabase PostgreSQL with RLS and existing booking/invoice tables; new booking and invoice metadata columns added via a migration under `supabase/migrations`

**Testing**: Existing project validation through build/runtime verification plus focused regression coverage for new business logic where the repo already places such tests

**Target Platform**: Outwin Studio web application: public booking flow, dashboard booking detail modal, and invoice preview flow

**Project Type**: Single Next.js web application with Supabase persistence and server actions

**Performance Goals**: Preserve current booking submission responsiveness and keep booking detail/invoice hydration to a single canonical requirements source without duplicative recomputation across UI layers

**Constraints**: Preserve current UX and Arabic RTL patterns; avoid hardcoded commercial duplication; do not change the existing `price_config` table shape; keep legacy bookings readable without forced backfill; keep package pricing fixed at booking time while add-ons continue to use current active prices at invoice generation/refresh time

**Scale/Scope**: One cross-cutting booking/invoice workflow touching public booking submit and validation, customer success summary, admin booking detail view/edit, invoice generation/refresh, shared booking requirement helpers, and one Supabase migration

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Design**: Plan preserves the existing booking form, dashboard modal, invoice preview, and Arabic RTL visual language.
- [x] **Methodology**: Plan extends existing booking/invoice flows and catalogs incrementally rather than rewriting them.
- [x] **Performance**: Plan centralizes derivation logic to reduce redundant recomputation and keeps existing fetch/update paths.
- [x] **Content**: Commercial definitions continue to come from existing catalog and `price_config` sources rather than new hardcoded price tables.
- [x] **Testing**: Plan requires focused regression validation for booking snapshot persistence, modal rendering, and invoice item derivation.
- [x] **Architecture**: Plan moves business rules into shared booking requirement helpers and reduces UI-level duplication.

**Initial Gate Status**: PASS. No constitution violations identified.

## Project Structure

### Documentation (this feature)

```text
specs/006-booking-requirements-sync/
|-- spec.md
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- checklists/
|   `-- requirements.md
`-- contracts/
    |-- booking-requirements-summary.md
    `-- invoice-requirements-derivation.md
```

### Source Code (repository root)

```text
src/
|-- features/
|   |-- public-booking/
|   |   `-- hooks/
|   |-- studio/
|   |   |-- actions/
|   |   `-- components/booking/
|   `-- studio-admin/
|       |-- actions/booking/
|       `-- hooks/
|-- components/studio/bookings/
|-- lib/
|   |-- booking/
|   |-- schemas/
|   |-- supabase/
|   `-- utils/functions/
supabase/
`-- migrations/
```

**Structure Decision**: Use the existing single-app structure. Add one shared booking requirements module under `src/lib/booking/`, extend the existing booking actions/hooks/components, keep public booking success payload handling in the existing public-booking hook layer, and add a single migration plus type/schema updates instead of introducing parallel booking/invoice models.

## Phase 0 Research

See [research.md](research.md). All technical unknowns for source-of-truth storage, legacy compatibility, and invoice price precedence are resolved.

## Phase 1 Design

See:

- [data-model.md](data-model.md)
- [contracts/booking-requirements-summary.md](contracts/booking-requirements-summary.md)
- [contracts/invoice-requirements-derivation.md](contracts/invoice-requirements-derivation.md)
- [quickstart.md](quickstart.md)

## Post-Design Constitution Check

- [x] **Design**: Design preserves current booking, summary, modal, and invoice UX while only changing the data source behind them.
- [x] **Methodology**: Design extends current booking actions, booking detail queries, and invoice item derivation instead of replacing them.
- [x] **Performance**: Shared snapshot and summary helpers reduce repeated ad hoc mapping logic across the form, modal, and invoice layers.
- [x] **Content**: Package/add-on commercial meaning remains tied to current catalogs and `price_config`, not duplicated UI literals.
- [x] **Testing**: Design identifies concrete validation scenarios for package price pinning, add-on current-price refresh, missing active add-on prices, and legacy booking fallback.
- [x] **Architecture**: Design introduces a single booking-owned requirements source with explicit versioning and review flags, improving separation of UI and business logic.

**Post-Design Gate Status**: PASS. No complexity exceptions required.

## Complexity Tracking

No constitution violations or architectural exceptions require justification.

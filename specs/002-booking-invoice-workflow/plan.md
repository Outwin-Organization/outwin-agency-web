# Implementation Plan: Booking-Centric Order & Invoice Workflow

**Branch**: `N/A - Spec Kit branch hook not configured` | **Date**: 2026-07-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-booking-invoice-workflow/spec.md`

## Summary

Make the Studio Admin booking detail modal the source of truth for booking lifecycle management, pricing, payment progress, cancellation, admin edits, invoice generation, and invoice preview. The implementation will extend the existing `src/features/studio-admin` hooks/components and Supabase schema incrementally after Supabase MCP schema inspection: booking status drives payment status, booking-owned pricing drives invoice totals, each booking owns exactly one invoice record for its lifecycle, invoice company identity comes from a central editable config file, booking details render dynamically from the booking model, automatic expiry is removed, and both invoice entry points route to the same preview template.

## Technical Context

**Language/Version**: TypeScript 5, Next.js 15.1, React 19

**Primary Dependencies**: Next.js App Router, Supabase JS/SSR, React Query, Zod, Sonner, date-fns, existing studio-admin UI components

**Storage**: Supabase PostgreSQL with RLS, migrations under `supabase/migrations`, booking/invoice/payment tables already present; existing schema must be inspected with Supabase MCP before implementation changes

**Testing**: Jest + Testing Library for unit/integration tests, Playwright for admin workflow smoke coverage where browser validation is needed

**Target Platform**: Web application, Next.js dashboard/admin routes, Supabase-backed data layer

**Project Type**: Web application with server actions, client hooks, dashboard UI, and Supabase persistence

**Performance Goals**: Admin modal data should load without additional page navigation; invoice preview should render from one data fetch path and support print/download from the preview route

**Constraints**: Preserve existing Studio Admin visual language and Arabic RTL UX; avoid business-logic duplication; reuse existing availability services, Supabase services, hooks, query invalidation patterns, tables, relationships, and columns; do not create independent invoice-owned booking/pricing data; do not create duplicate schema objects; load invoice company identity from a central editable config file instead of Sanity

**Scale/Scope**: One booking-centric admin workflow covering booking list/detail, booking detail modal, invoice list, one invoice preview route, booking/invoice/payment tables, and related tests

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Design**: Plan preserves existing Studio Admin colors, typography, layouts, and UX conventions while consolidating controls inside the booking modal.
- [x] **Methodology**: Plan extends/refactors existing hooks, services, routes, schema, and components rather than rewriting the admin area.
- [x] **Performance**: Plan avoids duplicate preview implementations and keeps data fetching scoped to booking/invoice views.
- [x] **Content**: Invoice company identity must be loaded from a central editable configuration file, not Sanity or scattered literals.
- [x] **Testing**: Plan adds focused tests for new workflow mapping, one-booking-one-invoice identity, booking-owned pricing, availability revalidation, and expiry removal.
- [x] **Architecture**: Plan improves separation by centralizing workflow mapping, booking-owned pricing, invoice preview rendering, and availability validation.

**Initial Gate Status**: PASS. No constitution violations identified.

## Project Structure

### Documentation (this feature)

```text
specs/002-booking-invoice-workflow/
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   |-- admin-booking-workflow.md
|   `-- invoice-preview.md
`-- tasks.md
```

### Source Code (repository root)

```text
src/
|-- app/
|   |-- (dashboard)/studio/bookings/
|   |-- (dashboard)/studio/invoices/
|   |-- invoices/[id]/preview/
|   `-- api/cron/expire-bookings/
|-- components/studio/bookings/
|-- features/studio-admin/
|   |-- actions/
|   |-- components/
|   `-- hooks/
`-- lib/
    |-- availability/
    |-- schemas/
    |-- studio-admin/
    `-- supabase/services/booking/
supabase/
`-- migrations/
__tests__/
`-- *.test.*
tests/
`-- visual/
```

**Structure Decision**: Keep the existing single Next.js app structure. Implement this feature by extending `src/features/studio-admin`, `src/components/studio/bookings`, existing App Router dashboard/preview routes, Supabase service modules, and focused tests.

## Phase 0 Research

See [research.md](research.md). All technical unknowns are resolved.

## Phase 1 Design

See:

- [data-model.md](data-model.md)
- [contracts/admin-booking-workflow.md](contracts/admin-booking-workflow.md)
- [contracts/invoice-preview.md](contracts/invoice-preview.md)
- [quickstart.md](quickstart.md)

## Post-Design Constitution Check

- [x] **Design**: Modal and preview changes reuse existing Studio Admin visual patterns and avoid unrelated brand/design changes.
- [x] **Methodology**: Design is incremental and targets known current files instead of replacing whole feature areas.
- [x] **Performance**: One preview route/template removes duplicated rendering and narrows future query/render maintenance.
- [x] **Content**: Invoice company identity is treated as central editable configuration-file data, not Sanity content or scattered literal copy.
- [x] **Testing**: Design identifies new tests for every critical business rule introduced by the spec.
- [x] **Architecture**: Design centralizes workflow mapping, invoice update-in-place semantics, and availability revalidation behind reusable services/hooks.

**Post-Design Gate Status**: PASS. No complexity exceptions required.

## Complexity Tracking

No constitution violations or added architectural complexity require exceptions.

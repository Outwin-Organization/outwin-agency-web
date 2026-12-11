# Implementation Plan: Booking Workflow Feature Audit and Completion

**Branch**: `N/A - Spec Kit branch hook not configured` | **Date**: 2026-07-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-feature-audit-completion/spec.md`

## Summary

Audit the existing booking lifecycle end to end before changing code, document what is implemented today, classify each specification requirement, then complete only justified gaps while preserving the current architecture. The audit must inventory the current booking lifecycle, invoice lifecycle, workflow states, validation behavior, UI components, server actions, hooks, and services. Implementation extends existing customer booking, Studio Admin booking/invoice, workflow/status, WhatsApp, validation, service, and test surfaces instead of introducing parallel workflows or replacement implementations.

The clarified lifecycle requires: cancellation before payment to remain Unpaid, cancellation after deposit to become Refund with manual admin handling only, direct Completed transition when full payment is recorded, Expired as a supported workflow status, no visible Generate Invoice workflow, automatic invoice create-or-reuse when opening an invoice, View Invoice/Download PDF/WhatsApp invoice actions, and concurrency-safe enforcement of exactly one invoice per booking when audit evidence proves the schema cannot guarantee it.

## Technical Context

**Language/Version**: TypeScript 5, JavaScript/JSX where existing booking form code uses it, Next.js 15.1, React 19

**Primary Dependencies**: Next.js App Router, Supabase JS/SSR, React Query, Zod, React Hook Form, Sonner, date-fns, existing Studio Admin components and booking form components

**Storage**: Supabase PostgreSQL with existing RLS-backed booking, invoice, payment, customer, and blocked-slot data; prefer zero migrations unless the audit proves the current schema cannot support a required workflow, including one-invoice-per-booking concurrency protection

**Testing**: Jest, Testing Library, and Playwright where browser validation is required; review existing tests before adding new scenarios

**Target Platform**: Web application covering customer booking pages, Studio Admin dashboard routes, invoice preview routes, completed/history views, and WhatsApp handoff links

**Project Type**: Single Next.js web application with Supabase-backed data services, server actions, client hooks, and dashboard UI

**Performance Goals**: Customer booking submission and admin booking visibility must remain responsive without new page-level architecture; no duplicate invoice fetch/render paths should be introduced; repeated invoice open/update attempts should reuse the existing booking-owned invoice

**Constraints**: Audit first; do not assume missing behavior from missing documentation; preserve working business logic; redesign only the customer booking form UI; keep Arabic RTL admin/customer UX; never create duplicate invoice workflows; payment status derives from booking workflow; sanitize user-facing errors while retaining technical details in server logs; avoid database migrations unless audit evidence requires one

**Scale/Scope**: One complete booking lifecycle from customer form open through completed booking history, including booking validation, dashboard visibility, invoice open/create-or-reuse/view/download/send, deposit, direct full-payment completion, cancellation/refund tracking, expired status support, migration decision evidence if needed, and final audit report

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Design**: Plan preserves existing colors, typography, layouts, and UX except for the explicitly requested customer booking form usability redesign.
- [x] **Methodology**: Plan starts with current-state audit and requires incremental extension/refactor/fix over rewrites.
- [x] **Performance**: Plan avoids duplicate workflows and replacement invoice/render paths that would increase maintenance or data-fetching cost.
- [x] **Content**: Plan does not introduce new hardcoded content requirements; Arabic user-facing validation copy must follow existing editable/source-of-truth conventions where applicable.
- [x] **Testing**: Plan requires existing test review before adding focused tests for newly discovered scenarios.
- [x] **Architecture**: Plan keeps existing booking/admin/service boundaries and requires reuse unless audit evidence proves a component is incorrect.

## Project Structure

### Documentation (this feature)

```text
specs/003-feature-audit-completion/
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   |-- audit-report.md
|   |-- customer-booking-flow.md
|   `-- admin-booking-workflow.md
`-- tasks.md
```

### Source Code (repository root)

```text
src/
|-- app/
|   |-- studio/booking/
|   |-- (dashboard)/studio/bookings/
|   |-- (dashboard)/studio/invoices/
|   `-- invoices/[id]/preview/
|-- components/studio/bookings/
|-- features/
|   |-- studio/
|   `-- studio-admin/
|-- lib/
|   |-- availability/
|   |-- schemas/
|   |-- studio/
|   |-- studio-admin/
|   `-- supabase/services/
__tests__/
tests/visual/
docs/
```

**Structure Decision**: Use the existing single application structure. The implementation phase must first audit the current files under the customer booking, Studio Admin booking/invoice, availability, schema, workflow, invoice, action, hook, service, UI component, and test areas, then modify only the existing modules required by documented findings.

## Phase 0 Research

See [research.md](research.md). All planning unknowns are resolved by audit-first decisions, clarified workflow policy, and repo inspection requirements.

## Phase 1 Design

See:

- [data-model.md](data-model.md)
- [contracts/audit-report.md](contracts/audit-report.md)
- [contracts/customer-booking-flow.md](contracts/customer-booking-flow.md)
- [contracts/admin-booking-workflow.md](contracts/admin-booking-workflow.md)
- [quickstart.md](quickstart.md)

## Post-Design Constitution Check

- [x] **Design**: Contracts allow UI redesign only for the customer booking form and require other page changes to be scoped fixes for consistency, states, accessibility, or workflow completion.
- [x] **Methodology**: Data model and contracts require current-state classification before implementation and prohibit replacement workflows without audit evidence.
- [x] **Performance**: Invoice and booking history contracts use the same booking-owned invoice instead of duplicate versions or parallel history records.
- [x] **Content**: Validation contract requires friendly Arabic messages and forbids raw implementation errors while preserving technical details in server logs.
- [x] **Testing**: Quickstart requires existing test review, focused additions only, and manual/browser validation for lifecycle and responsive UI scenarios.
- [x] **Architecture**: Design reinforces booking as source of truth, open/create-or-reuse invoice behavior, derived payment status, supported Expired status, direct full-payment completion, and migration restraint with a concurrency exception only when audit evidence requires it.

**Post-Design Gate Status**: PASS. No complexity exceptions required.

## Complexity Tracking

No constitution violations or complexity exceptions are required.

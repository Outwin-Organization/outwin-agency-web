# Implementation Plan: Invoice PDF Rendering

**Branch**: `N/A - Spec Kit branch hook not configured` | **Date**: 2026-07-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/004-invoice-pdf-rendering/spec.md`

## Summary

Stabilize the invoice PDF rendering path so bilingual Arabic RTL and English LTR text renders in logical source order across preview, download, and print. The implementation approach is incremental: keep the existing invoice lifecycle, data flow, visual identity, layout, and pdfmake-based generation flow, remove obsolete manual RTL/string-reversal behavior from the invoice rendering path, rely on a single Unicode-capable invoice font, and cache reusable font/image assets after first load.

## Technical Context

**Language/Version**: TypeScript 5, Next.js 15.1, React 19

**Primary Dependencies**: Next.js App Router, React, Supabase JS/SSR, React Query, pdfmake 0.3.x, existing Studio Admin invoice components, existing invoice company configuration

**Storage**: Existing Supabase PostgreSQL invoice, booking, customer, payment, service, and space data; no schema changes planned

**Testing**: Jest, Testing Library, TypeScript compiler, browser preview checks, downloaded PDF checks, print-preview/manual PDF rendering checks where automation cannot assert visual text order

**Target Platform**: Web application invoice preview route and Studio Admin invoice actions in Chrome, Edge, Firefox, and Safari on desktop and mobile

**Project Type**: Single Next.js web application with client/server invoice data flow and frontend PDF generation

**Performance Goals**: Warm invoice PDF generation under 300 ms after font/logo/stamp/signature assets are cached; avoid repeated base64 conversion and repeated asset fetches

**Constraints**: Do not redesign invoice layout, colors, spacing, typography, tables, totals, business rules, invoice lifecycle, or PDF action flow except where needed to satisfy rendering correctness; no manual text reversing, word reversing, line reversing, or token-order manipulation in the invoice PDF rendering path; Terms & Conditions must stay authored plain text

**Scale/Scope**: One canonical invoice preview/download/print experience, current invoice PDF generator, reusable invoice assets, payment status display and watermark, page 1 invoice details, page 2 Terms & Conditions/stamp/signature/footer

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Design**: Plan preserves existing invoice colors, typography, spacing, tables, and layout except targeted readability/rendering fixes required by the spec.
- [x] **Methodology**: Plan is an incremental correction of the existing invoice PDF path, not a replacement workflow.
- [x] **Performance**: Plan requires cached font/image assets and avoids repeated conversion/fetching during warm generation.
- [x] **Content**: Company identity content remains sourced from the existing invoice company configuration; invoice data remains data-driven.
- [x] **Testing**: Plan requires focused TypeScript, unit/contract, preview, download, and print validation for critical invoice rendering behavior.
- [x] **Architecture**: Plan keeps existing invoice component/service boundaries and removes obsolete rendering utilities rather than adding parallel logic.

## Project Structure

### Documentation (this feature)

```text
specs/004-invoice-pdf-rendering/
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- contracts/
|   |-- invoice-pdf-rendering.md
|   `-- invoice-pdf-validation.md
`-- checklists/
    `-- requirements.md
```

### Source Code (repository root)

```text
src/
|-- app/
|   `-- invoices/[id]/preview/
|-- features/
|   `-- studio-admin/
|       `-- components/
|           |-- invoice-pdf.ts
|           |-- InvoiceFormFields.tsx
|           `-- EditInvoiceModal.tsx
|-- lib/
|   `-- studio-admin/
__tests__/
tests/
```

**Structure Decision**: Use the existing single Next.js application structure. Implementation should focus on the current invoice preview and `src/features/studio-admin/components/invoice-pdf.ts` rendering path, plus directly related tests or contracts. Do not introduce a second invoice preview page, duplicate PDF generator, or duplicate invoice lifecycle.

## Phase 0 Research

See [research.md](research.md). Planning unknowns are resolved with a standards-based text rendering strategy, current dependency choices, and explicit validation expectations.

## Phase 1 Design

See:

- [data-model.md](data-model.md)
- [contracts/invoice-pdf-rendering.md](contracts/invoice-pdf-rendering.md)
- [contracts/invoice-pdf-validation.md](contracts/invoice-pdf-validation.md)
- [quickstart.md](quickstart.md)

## Post-Design Constitution Check

- [x] **Design**: Design artifacts preserve the existing invoice visual structure and require only text rendering/readability corrections.
- [x] **Methodology**: Contracts describe edits to the existing canonical invoice preview/generator, not a rewrite.
- [x] **Performance**: Data model and contracts require session-level reuse of font and image assets after initial load.
- [x] **Content**: Company configuration remains the single source for company identity; Terms & Conditions remain authored text.
- [x] **Testing**: Quickstart defines focused compile, static rendering-path checks, PDF text checks, and visual browser/PDF checks.
- [x] **Architecture**: The plan reinforces a single invoice PDF rendering path and removal of obsolete utilities.

**Post-Design Gate Status**: PASS. No complexity exceptions required.

## Complexity Tracking

No constitution violations or complexity exceptions are required.

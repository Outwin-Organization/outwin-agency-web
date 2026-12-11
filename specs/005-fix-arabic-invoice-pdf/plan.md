# Implementation Plan: Fix Arabic Invoice PDF Rendering

**Branch**: `fix-invoice-pdf-arabic-rendering` | **Date**: 2026-07-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/005-fix-arabic-invoice-pdf/spec.md`

## Summary

Fix the current invoice PDF rendering path so Arabic-only and mixed Arabic/English/numeric invoice text displays correctly, remains selectable, and preserves the approved two-page invoice design. The implementation should stay within the existing canonical invoice preview and PDF generator, reuse the current invoice data flow, preserve English brand styling, and add focused validation around every invoice text surface.

## Technical Context

**Language/Version**: TypeScript 5, React 19, Next.js 15.5 App Router

**Primary Dependencies**: Existing `@react-pdf/renderer` invoice pipeline, `react-pdf-rtl`, current studio admin hooks/services, current invoice company configuration, static font/image assets under `public/`

**Storage**: Existing Supabase-backed invoice, booking, customer, and invoice item data only; no schema change planned

**Testing**: Jest and Testing Library for contract/regression checks; local browser validation for PDF preview/download/print; targeted PDF smoke generation for mixed Arabic/English/numeric text

**Target Platform**: Outwin Studio web app invoice preview route, browser PDF preview/download/print flows, and customer-sharing paths that open the same invoice preview

**Project Type**: Single Next.js web application

**Performance Goals**: Subsequent invoice preview or download completes within 3 seconds after the first invoice has opened in a session

**Constraints**: Preserve existing invoice layout, colors, spacing, cards, tables, watermark, footer, stamp/signature placement, invoice lifecycle, booking lifecycle, and canonical preview route; do not introduce a second invoice template or duplicate invoice PDF flow

**Scale/Scope**: One invoice PDF rendering surface, covering static labels, dynamic customer/booking/service/totals fields, notes, payment text, Terms & Conditions, footer, preview, download, print, and copied text validation

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Design**: Plan preserves existing colors, typography intent, layouts, spacing, cards, tables, watermark, stamp, footer, and UX.
- [x] **Methodology**: Plan is an incremental rendering fix inside the existing invoice preview/generator, not a rewrite.
- [x] **Performance**: Plan requires warm-generation validation and avoids extra invoice render paths or repeated asset work.
- [x] **Content**: Existing invoice content sources remain in place, including invoice company configuration and current invoice data.
- [x] **Testing**: Plan adds focused rendering and workflow validation without reducing existing coverage.
- [x] **Architecture**: Plan keeps the existing canonical invoice preview and separates rendering concerns from booking/invoice business logic.

## Project Structure

### Documentation (this feature)

```text
specs/005-fix-arabic-invoice-pdf/
|-- spec.md
|-- plan.md
|-- research.md
|-- data-model.md
|-- quickstart.md
|-- checklists/
|   `-- requirements.md
`-- contracts/
    `-- invoice-pdf-output.md
```

### Source Code (repository root)

```text
src/
|-- app/
|   `-- invoices/[id]/preview/
|       `-- page.tsx
|-- features/
|   `-- studio-admin/
|       |-- components/
|       |   `-- invoice-pdf.tsx
|       `-- hooks/
|           `-- useInvoice.ts
|-- lib/
|   `-- studio-admin/
|       `-- invoice-company-config.ts
public/
|-- fonts/
|-- invoice-stamp.png
__tests__/
|-- invoice-preview-contract.test.tsx
`-- invoice-whatsapp-actions.test.tsx
```

**Structure Decision**: Use the existing single-app invoice structure. Implementation tasks must modify the current invoice PDF component and canonical invoice preview only when required for rendering correctness; data services, booking workflows, and invoice lifecycle logic remain unchanged unless a validation failure proves the existing data does not reach the PDF.

## Phase 0 Research

See [research.md](research.md). All planning unknowns are resolved by current repo inspection and feature constraints.

## Phase 1 Design

See:

- [data-model.md](data-model.md)
- [contracts/invoice-pdf-output.md](contracts/invoice-pdf-output.md)
- [quickstart.md](quickstart.md)

## Post-Design Constitution Check

- [x] **Design**: The output contract explicitly preserves the approved two-page invoice design and forbids redesign as part of this feature.
- [x] **Methodology**: Research and contracts require using the existing canonical preview and PDF generator rather than introducing parallel flows.
- [x] **Performance**: Quickstart includes warm generation timing and contract checks for preview/download reuse.
- [x] **Content**: Data model keeps company details and invoice content in existing sources; no new content system is introduced.
- [x] **Testing**: Quickstart defines focused Jest, type-check, smoke, browser, print, and copy/paste validation.
- [x] **Architecture**: Design keeps rendering normalization inside the invoice PDF boundary and preserves upstream invoice data contracts.

**Post-Design Gate Status**: PASS. No complexity exceptions required.

## Complexity Tracking

No constitution violations or complexity exceptions are required.

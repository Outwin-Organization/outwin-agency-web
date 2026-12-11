# Research: Fix Arabic Invoice PDF Rendering

## Decision: Keep One Canonical Invoice PDF Surface

**Rationale**: The repository already routes invoice preview and download through one canonical preview page and one PDF generator. The feature is a rendering-correctness fix, and the constitution requires preserving existing user experience and avoiding rewrites.

**Alternatives considered**:

- Add a second invoice preview or PDF template: rejected because it duplicates lifecycle behavior and risks inconsistent invoices.
- Move rendering into a separate export-only flow: rejected because preview, download, print, and sharing must show the same document.

## Decision: Treat Rendering as a Boundary Concern

**Rationale**: Static labels and dynamic invoice data both reach the same PDF text boundary. A centralized text rendering path is easier to validate across all invoice text locations and avoids fixing only a subset of fields.

**Alternatives considered**:

- Patch individual labels and table cells: rejected because dynamic values, terms, notes, and mixed fields would remain inconsistent.
- Change upstream invoice data: rejected because the feature scope does not change the invoice data model or business lifecycle.

## Decision: Preserve Existing Brand Presentation

**Rationale**: English brand content currently has a distinct approved visual style. The feature requires Arabic readability while preserving existing English/brand presentation where it already displays correctly.

**Alternatives considered**:

- Switch the entire visual identity to a new font/style: rejected as a redesign.
- Remove English brand styling: rejected because FR-012 requires preserving correct English brand presentation.

## Decision: Validate PDF Output Through User-Visible Results

**Rationale**: The core failures are visual readability, mixed text ordering, blank cells, layout overlap, preview/download parity, and copied text correctness. Validation must inspect the generated document rather than only checking source code.

**Alternatives considered**:

- Source-only assertions: useful as regression guards but insufficient for visual PDF rendering.
- Manual-only validation: rejected because recurring invoice rendering bugs need repeatable focused checks.

## Decision: No Storage or Workflow Changes

**Rationale**: The spec explicitly preserves invoice lifecycle, booking lifecycle, preview, download, print, and sharing workflows. Existing invoice data should be consumed as-is unless validation proves a field is not reaching the PDF.

**Alternatives considered**:

- Add snapshot tables or migrations: rejected as out of scope for a rendering-only feature.
- Re-fetch invoice data in the PDF component: rejected unless current preview data is proven incomplete.

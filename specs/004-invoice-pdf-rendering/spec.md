# Feature Specification: Invoice PDF Rendering

**Feature Branch**: `004-invoice-pdf-rendering`

**Created**: 2026-07-29

**Status**: Draft

**Input**: User description: "Invoice PDF Rendering Specification (Spec v1.0)"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Readable Bilingual Invoice PDF (Priority: P1)

As an admin or customer, I need the invoice PDF to display Arabic, English, numbers, punctuation, and mixed Arabic/English text in the correct visual order so the invoice can be used as an official business document.

**Why this priority**: The invoice is unusable if Arabic sentences are reversed, English phrases are reordered, numbers move, or glyphs render as boxes or corrupted text.

**Independent Test**: Generate an invoice containing Arabic paragraphs, English phrases, percentages, dates, phone numbers, URLs, and invoice numbers, then inspect the preview, downloaded PDF, and printed output.

**Acceptance Scenarios**:

1. **Given** an invoice contains Arabic paragraphs with embedded English phrases such as "Outwin Studio", "Raw Files", "Portfolio", "Instapay", and "Overtime", **When** the PDF is generated, **Then** Arabic reads naturally right-to-left and English phrases remain in their original left-to-right order.
2. **Given** an invoice contains values such as `50%`, `72 Hours`, `500 EGP`, and `Invoice #INV-0024`, **When** the PDF is generated, **Then** digits, symbols, and labels render in the correct order without reversal or splitting.
3. **Given** invoice text contains Arabic characters, **When** the invoice is previewed, downloaded, or printed, **Then** no mojibake, replacement boxes, missing glyphs, or corrupted character sequences appear.

---

### User Story 2 - Stable Two-Page Official Layout (Priority: P1)

As an admin, I need the generated invoice PDF to keep the official invoice layout stable and consistent across preview, download, and print so the document looks the same for every recipient.

**Why this priority**: The invoice is customer-facing and must be pixel-consistent, printable, and suitable for archiving.

**Independent Test**: Generate invoices in different payment states and compare browser preview, downloaded PDF, and printed output across supported browsers.

**Acceptance Scenarios**:

1. **Given** an invoice is generated, **When** the PDF opens, **Then** page 1 contains only the header, invoice title, company information, invoice information, customer information, booking information, items table, totals, payment summary, and payment methods.
2. **Given** an invoice is generated, **When** page 2 is viewed, **Then** page 2 contains only Terms & Conditions, official stamp, signature, and company footer.
3. **Given** any invoice table has multiple rows, **When** it renders in the PDF, **Then** table headers use a dark background with light text, body rows alternate between white and light gray, and borders do not overlap.

---

### User Story 3 - Correct Payment Status Presentation (Priority: P2)

As an admin or customer, I need the invoice watermark and payment status styling to match the invoice state so the payment condition is clear at a glance.

**Why this priority**: Payment state is a core business signal and must be visible without ambiguity.

**Independent Test**: Generate invoices for paid, partially paid, unpaid, and cancelled states and inspect the visible status badge and watermark.

**Acceptance Scenarios**:

1. **Given** an invoice is paid, **When** the PDF renders, **Then** it shows one green paid status signal and one centered paid watermark.
2. **Given** an invoice is partially paid, **When** the PDF renders, **Then** it shows one orange partial status signal and one centered partial watermark.
3. **Given** an invoice is unpaid or pending payment, **When** the PDF renders, **Then** it shows one gray unpaid status signal and one centered unpaid watermark.
4. **Given** an invoice is cancelled, **When** the PDF renders, **Then** it shows one red cancelled status signal and one centered cancelled watermark.

---

### User Story 4 - Fast Repeat Generation (Priority: P3)

As an admin, I need repeat invoice generation to be fast so opening, downloading, or printing an invoice does not block the workflow.

**Why this priority**: Slow invoice generation interrupts booking and invoicing work, especially when multiple invoices are opened in sequence.

**Independent Test**: Open an invoice once to warm required assets, then generate the same or another invoice and measure the warm generation time.

**Acceptance Scenarios**:

1. **Given** required font and image assets have already been loaded once, **When** another invoice is generated, **Then** asset loading is reused and generation completes without repeated conversion or repeated network fetches.
2. **Given** the asset cache is warm, **When** an invoice is generated, **Then** the PDF is ready within 300 ms in the target local environment.

### Edge Cases

- Mixed Arabic and English terms appear inside the same sentence with parentheses, slashes, colons, percentages, invoice numbers, phone numbers, email addresses, and URLs.
- Terms & Conditions include numbered clauses that must keep their clause numbers in natural reading positions.
- Very long customer names, service names, notes, or booking summaries wrap without overlapping neighboring content.
- Missing optional invoice data displays as an intentional empty or fallback value without placeholder text.
- Paid, partially paid, pending, unpaid, and cancelled invoices each display exactly one payment status and exactly one watermark.
- The same invoice is previewed, downloaded, and printed from different browsers and must remain visually consistent.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST render invoice text from its original logical order without reversing words, lines, token groups, digits, or arrays of text fragments.
- **FR-002**: The system MUST display Arabic paragraphs right-aligned and naturally readable from right to left.
- **FR-003**: The system MUST preserve English phrases exactly as authored, including "Outwin Studio", "Raw Files", "Terms & Conditions", "Portfolio", "Instapay", "Overtime", "PDF", "WhatsApp", "Instagram", and "Facebook".
- **FR-004**: The system MUST preserve numbers, percentages, currency values, invoice numbers, dates, times, phone numbers, email addresses, and URLs in their correct order.
- **FR-005**: The system MUST use a single invoice font family that supports Arabic, English, and numbers without missing glyphs.
- **FR-006**: The system MUST load reusable invoice font and image assets once per browser session and reuse them for later PDF generation.
- **FR-007**: The system MUST source all company identity and contact information from the existing invoice company configuration, not duplicated invoice component text.
- **FR-008**: The system MUST render invoice details on page 1 only, including header, invoice title, company information, invoice information, customer information, booking information, items table, totals, payment summary, and payment methods.
- **FR-009**: The system MUST render Terms & Conditions, official stamp, signature, and company footer on page 2 only.
- **FR-010**: The system MUST keep Terms & Conditions as authored plain text and render them without tokenizing, reversing, or transforming sentence order.
- **FR-011**: The system MUST show exactly one large centered watermark per invoice with 15% opacity.
- **FR-012**: The system MUST support paid, partial, unpaid, and cancelled watermark states with green, orange, gray, and red status colors respectively.
- **FR-013**: The system MUST render invoice tables with dark header backgrounds, light header text, alternating body row backgrounds, and non-overlapping borders.
- **FR-014**: The system MUST keep the current invoice structure, invoice data, totals, business rules, margins, colors, and PDF generation flow unless a change is required solely to satisfy this rendering specification.
- **FR-015**: The system MUST produce equivalent visual output for preview, download, and print actions.
- **FR-016**: The system MUST avoid placeholder text, unused visible elements, duplicated invoice tables, and obsolete rendering utilities in the final invoice PDF experience.

### Key Entities *(include if feature involves data)*

- **Invoice**: Official billing document tied to booking, customer, line items, totals, payment state, timestamps, and identifying number.
- **Invoice Text Content**: Arabic, English, numeric, and mixed-direction strings displayed in invoice sections, tables, payment details, and Terms & Conditions.
- **Invoice Asset**: Reusable logo, stamp, signature, and font resources required to render the official PDF.
- **Payment Status**: Current invoice payment state that determines the visible status signal and watermark.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of validation invoices containing mixed Arabic/English paragraphs render without reversed Arabic word order or reordered English phrases.
- **SC-002**: 100% of validation invoices render without mojibake, replacement boxes, or missing Arabic/English/number glyphs.
- **SC-003**: Warm PDF generation completes in under 300 ms in the target local browser environment after reusable assets have been loaded.
- **SC-004**: Previewed, downloaded, and printed PDFs match the approved invoice layout with page 1 limited to invoice details and page 2 limited to Terms & Conditions, stamp, signature, and footer.
- **SC-005**: Each supported payment state displays exactly one status signal and exactly one watermark using the correct color family.
- **SC-006**: Static validation confirms no obsolete manual text-reversal behavior remains in the invoice PDF rendering path.

## Assumptions

- The existing invoice page, invoice lifecycle, invoice data model, and booking workflow remain in place.
- The approved invoice visual identity, colors, spacing, and tables already exist and should be preserved except where required to fix text rendering defects.
- The supported browser set is Chrome, Edge, Firefox, and Safari on desktop and mobile.
- The invoice font and static image assets are available to the frontend at runtime.
- The target generation time is measured after the first successful asset load in a normal local development or production browser session.

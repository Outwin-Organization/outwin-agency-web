# Feature Specification: Fix Arabic Invoice PDF Rendering

**Feature Branch**: `fix-invoice-pdf-arabic-rendering`

**Created**: 2026-07-30

**Status**: Draft

**Input**: User description: "Fix Arabic invoice PDF rendering for Outwin Studio so generated invoices display readable joined Arabic, correct mixed Arabic/English/numeric order, complete invoice cells, stable download/preview formatting, and selectable copied text that matches the visible document."

## Clarifications

### Session 2026-07-30

- Q: What PDF viewing environments are mandatory for accepting the invoice rendering fix? → A: Chrome/Edge browser PDF viewer with download and print preview validation.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Readable Arabic Invoice (Priority: P1)

As an Outwin Studio admin, I need generated invoice PDFs to show Arabic labels, values, notes, services, and terms as readable joined Arabic text so the invoice can be sent to customers without manual correction.

**Why this priority**: A PDF with disconnected or corrupted Arabic is not usable as an official customer document.

**Independent Test**: Generate an invoice containing Arabic-only labels, customer data, service names, notes, and terms, then inspect the preview and downloaded PDF for readable connected Arabic text.

**Acceptance Scenarios**:

1. **Given** an invoice contains Arabic-only labels and values, **When** the PDF is generated, **Then** every Arabic word appears connected and readable without missing characters.
2. **Given** the Terms & Conditions page contains long Arabic paragraphs, **When** the PDF is generated, **Then** each paragraph reads naturally from right to left and wraps without splitting words into disconnected letters.
3. **Given** an invoice contains Arabic service names and item descriptions, **When** those rows render in the PDF, **Then** the service text remains visible, readable, and aligned with the rest of the table.

---

### User Story 2 - Correct Mixed Text Fields (Priority: P1)

As an admin, I need fields that mix Arabic with English, dates, invoice numbers, phone numbers, email addresses, percentages, and currency values to display in the correct reading order so invoice details are not misunderstood.

**Why this priority**: Mixed-direction invoice fields carry contractual and contact details; wrong order can make invoice numbers, amounts, dates, and contact details invalid.

**Independent Test**: Generate an invoice containing Arabic text alongside invoice numbers, dates, times, phone numbers, email addresses, percentages, currency amounts, and English phrases, then verify each value visually.

**Acceptance Scenarios**:

1. **Given** an invoice field contains Arabic text next to an invoice number, date, time, phone number, or email address, **When** the PDF is generated, **Then** Arabic reads right-to-left while numeric and Latin values remain in their normal left-to-right order.
2. **Given** invoice content includes English phrases such as "Outwin Studio", "Raw Files", "Portfolio", "Instapay", or "Overtime", **When** those phrases appear inside Arabic sentences, **Then** each phrase remains in the correct word order and does not attach to adjacent Arabic words.
3. **Given** invoice content includes percentages, parentheses, punctuation, slashes, or currency values, **When** the PDF is generated, **Then** those symbols remain beside the intended words and numbers.

---

### User Story 3 - Complete Invoice Content and Layout (Priority: P2)

As an admin, I need all invoice sections to keep their current visual layout while showing complete content so preview, download, and print produce the same professional document.

**Why this priority**: The invoice already has an approved visual identity; the fix must correct rendering without creating layout regressions.

**Independent Test**: Generate a two-page invoice and compare the page preview, downloaded PDF, and printed view against the current approved invoice layout.

**Acceptance Scenarios**:

1. **Given** an invoice has customer, booking, invoice, line item, totals, payment, notes, stamp, and footer content, **When** the PDF is generated, **Then** no intended visible cell is blank unless its source value is actually empty.
2. **Given** an invoice renders as two pages, **When** the PDF is opened, **Then** page 1 contains invoice details and page 2 contains Terms & Conditions, stamp/signature area, and footer content without duplicated invoice tables.
3. **Given** long Arabic content wraps inside cards, tables, notes, or terms, **When** the PDF is generated, **Then** text does not overlap neighboring content or the stamp/footer area.

---

### User Story 4 - Reliable Text Selection (Priority: P2)

As an admin or customer, I need copied text from the generated PDF to match the visible Arabic and invoice values so the document remains searchable, auditable, and easy to reference.

**Why this priority**: Copying invoice details is common for customer support, accounting review, and archival search.

**Independent Test**: Open the generated PDF, select representative Arabic labels, mixed Arabic/English sentences, invoice numbers, phone numbers, emails, and amounts, then paste them into a plain text editor for comparison.

**Acceptance Scenarios**:

1. **Given** a generated PDF contains Arabic paragraphs, **When** a user copies and pastes those paragraphs, **Then** the pasted text matches the visible Arabic wording.
2. **Given** a generated PDF contains invoice numbers, contact details, and amounts, **When** a user copies and pastes those values, **Then** the pasted text preserves the visible order and characters.

### Edge Cases

- Long Arabic terms or notes wrap across multiple lines without losing connected letterforms.
- Optional empty fields such as email, notes, or space name display the existing intended fallback and do not break nearby text.
- Rows containing only numbers, currency, percentages, or invoice IDs keep their normal numeric order.
- An invoice with zero line items or zero totals still displays the surrounding invoice sections without rendering errors.
- Arabic text with punctuation, parentheses, slashes, colons, percentages, and line breaks remains readable.
- Preview, download, and print paths all render the same invoice content and layout.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST render every Arabic string in invoice PDFs with readable joined letterforms, not isolated or disconnected letters.
- **FR-002**: The system MUST render Arabic paragraphs and labels in natural right-to-left reading order.
- **FR-003**: The system MUST preserve the normal left-to-right order of invoice numbers, dates, times, phone numbers, email addresses, website links, percentages, and currency values.
- **FR-004**: The system MUST preserve English phrases in their authored word order when they appear alone or inside Arabic sentences.
- **FR-005**: The system MUST apply the Arabic rendering fix to every invoice text location, including static labels, status text, customer fields, booking fields, service rows, item descriptions, notes, payment details, footer text, and Terms & Conditions.
- **FR-006**: The system MUST show all intended invoice information cells when source data exists, including invoice details, customer details, booking details, item rows, totals, payment summary, notes, stamp/signature area, and footer.
- **FR-007**: The system MUST keep the approved invoice visual design, including current brand identity, colors, spacing, cards, tables, watermark, footer, stamp/signature placement, and two-page structure.
- **FR-008**: The system MUST keep the existing invoice preview, download, print, and customer-sharing workflows functionally unchanged except for corrected PDF text rendering.
- **FR-009**: The system MUST ensure copied text from the PDF matches the visible Arabic, English, numbers, punctuation, and symbols for representative invoice fields.
- **FR-010**: The system MUST render long Arabic content without overlapping table borders, cards, footer text, or stamp/signature elements.
- **FR-011**: The system MUST avoid visible placeholder text, blank square symbols, missing text, or garbled characters in invoice PDFs.
- **FR-012**: The system MUST preserve existing English brand presentation where it already displays correctly.

### Key Entities *(include if feature involves data)*

- **Invoice**: Official customer billing document containing invoice number, dates, customer information, booking information, line items, totals, payment state, notes, terms, and company details.
- **Invoice Text Content**: Static and dynamic Arabic, English, numeric, and mixed-direction text displayed in invoice PDF sections.
- **Invoice Line Item**: Service row containing service name, description, quantity, unit, unit price, and line total.
- **Invoice Output**: Previewed, downloaded, printed, and copied representation of the same invoice document.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of Arabic labels, values, notes, service rows, and terms in the validation invoice render as readable connected Arabic text.
- **SC-002**: 100% of mixed Arabic/English/numeric validation fields preserve the intended visible order for Arabic words, English phrases, numbers, punctuation, and symbols.
- **SC-003**: 0 invoice information cells with available source data render blank in the validation invoice.
- **SC-004**: Preview, downloaded PDF, and printed PDF match the approved two-page invoice layout with no duplicated sections or text overlap.
- **SC-005**: Copied text from at least 20 representative invoice fields matches the visible content, including Arabic-only, English-only, numeric-only, and mixed-direction fields.
- **SC-006**: The corrected PDF opens without unreadable boxes or garbled text in the supported PDF viewing environments used by the business.
- **SC-007**: After the first invoice has opened in a session, a subsequent invoice preview or download completes within 3 seconds in the supported business environment.

## Assumptions

- The current invoice design is approved and must be preserved; this feature corrects text rendering only.
- The existing invoice data model, booking lifecycle, invoice lifecycle, and customer-sharing actions remain unchanged.
- Outwin Studio admins are the primary users who generate, preview, download, print, and send invoices.
- Arabic and English are the only languages in scope for this rendering fix.
- The mandatory validation environment is Chrome/Edge browser PDF viewer, including downloaded PDF review and print preview.

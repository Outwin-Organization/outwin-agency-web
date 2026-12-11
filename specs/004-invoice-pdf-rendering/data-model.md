# Data Model: Invoice PDF Rendering

## Invoice

Represents the official billing document rendered as preview, downloaded PDF, or printed PDF.

**Fields used for rendering**:

- Invoice number
- Issue date
- Issue time
- Customer name
- Phone
- Email
- Session type
- Setup code
- Session date
- Space name
- Services and line items
- Notes
- Discount percentage and calculated discount amount
- Subtotal
- Total
- Paid amount
- Remaining amount
- Payment status

**Relationships**:

- Belongs to one booking.
- Uses customer, booking, payment, service, and space data already available through the existing invoice flow.
- Uses company identity values from invoice company configuration.

**Validation rules**:

- The rendered PDF must use invoice data exactly as supplied by the canonical invoice flow.
- Missing optional fields must not render placeholder text.
- Payment status must map to exactly one visible status signal and one watermark.

## Invoice Text Content

Represents every string shown in invoice sections, tables, totals, payment methods, notes, footer, and Terms & Conditions.

**Fields**:

- Plain text value in logical source order
- Intended section
- Optional inline English phrases, numbers, punctuation, percentages, dates, URLs, or email addresses

**Validation rules**:

- Text must not be reversed, tokenized, or reordered before rendering.
- Arabic paragraphs must be right-aligned and naturally readable.
- English phrases must remain exactly as authored.
- Numbers, percentages, punctuation, URLs, email addresses, and invoice numbers must preserve their intended order.
- No mojibake or missing-glyph replacement boxes may appear.

## Invoice Asset

Represents static visual and typography resources required for official invoice rendering.

**Fields**:

- Font asset
- Logo asset
- Stamp asset
- Signature asset
- Loaded/cached state during the browser session

**Validation rules**:

- Assets should be loaded once and reused during the session.
- A missing optional image must fail gracefully without corrupting layout.
- Font loading failure must be treated as a blocking rendering issue because Arabic text depends on full glyph support.

## Payment Status Presentation

Represents the visual interpretation of the invoice payment state.

**States**:

- Paid
- Partial
- Unpaid
- Cancelled

**Validation rules**:

- Paid uses green.
- Partial uses orange.
- Unpaid uses gray.
- Cancelled uses red.
- Exactly one status badge/signal appears.
- Exactly one large centered watermark appears at 15% opacity.

# Data Model: Fix Arabic Invoice PDF Rendering

## Invoice

**Purpose**: Official billing document displayed in preview, download, print, and customer-sharing flows.

**Relevant fields**:

- Invoice number
- Issue date and time
- Payment status
- Customer details
- Booking details
- Line items
- Subtotal, discount, total, paid amount, remaining amount
- Notes
- Company details
- Terms & Conditions

**Relationships**:

- Belongs to one booking.
- References one customer through the booking/invoice detail payload.
- Contains zero or more invoice line items.
- Uses one company configuration source for business identity and payment details.

**Validation rules**:

- All fields with available source data must render visibly in the invoice output.
- Optional empty fields must render the existing intended fallback.
- Payment status must render as the current invoice status without introducing additional states.

## Invoice Text Content

**Purpose**: All visible text rendered into the PDF, including static labels and dynamic data.

**Relevant fields**:

- Arabic-only labels and paragraphs
- English-only brand and contact text
- Numeric-only values
- Mixed Arabic, English, punctuation, and numeric strings

**Relationships**:

- Appears inside invoice header cards, details cards, tables, totals, notes, payment details, terms, stamp/signature area, and footer.
- Is copied from the visible PDF text layer during validation.

**Validation rules**:

- Arabic text must appear as readable connected text.
- English phrases must preserve authored word order.
- Numbers, punctuation, percentages, currency, dates, times, phone numbers, emails, and links must preserve their intended order.
- Copied text for representative fields must match visible content.

## Invoice Line Item

**Purpose**: A service or invoice row displayed in the invoice table.

**Relevant fields**:

- Service name
- Item description
- Quantity
- Unit
- Unit price
- Line total

**Relationships**:

- Belongs to one invoice.
- May contain Arabic service text, English service terms, numeric amounts, and punctuation.

**Validation rules**:

- Rows with source data must not render blank cells.
- Numeric cells must keep normal numeric order.
- Long service names or descriptions must wrap without overlapping adjacent cells.

## Invoice Output

**Purpose**: The generated document as seen by admins and customers.

**Output forms**:

- Browser preview
- Downloaded PDF
- Printed PDF
- Copied text from the PDF

**Relationships**:

- All output forms must represent the same invoice content and layout.
- Page 1 contains invoice details.
- Page 2 contains Terms & Conditions, stamp/signature area, and footer.

**Validation rules**:

- Preview, download, and print must match the approved two-page layout.
- No duplicated invoice table or duplicate invoice preview path is allowed.
- No text overlap, unreadable boxes, missing content, or garbled characters may appear in validation invoices.

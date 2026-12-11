# Contract: Invoice PDF Output

## Scope

This contract defines the user-visible behavior of the invoice PDF output for preview, download, print, and copied text. It does not define storage, booking workflow, or invoice lifecycle changes.

## Canonical Route Contract

- Opening an invoice from any application entry point must use the existing canonical invoice preview route.
- Preview, download, print, and send/share actions must operate on the same invoice output.
- The feature must not introduce a second invoice template, second preview page, or alternate customer-facing invoice layout.

## Page Contract

### Page 1

Must contain:

- Header
- Invoice title
- Company identity and contact details
- Invoice number, issue date, issue time, and payment status
- Customer details
- Booking details
- Invoice line item table
- Totals
- Payment summary where already applicable
- Payment methods
- Watermark where already applicable

Must not contain:

- Terms & Conditions content
- Duplicated invoice tables

### Page 2

Must contain:

- Terms & Conditions
- Stamp/signature area
- Company footer
- Closing/legal text where already part of the approved invoice

Must not contain:

- Duplicated invoice detail cards
- Duplicated invoice line item table

## Text Rendering Contract

Every invoice text surface must satisfy these expectations:

- Arabic-only text is readable and connected.
- Arabic paragraphs read naturally from right to left.
- English phrases keep authored word order.
- Numbers, dates, times, phone numbers, email addresses, URLs, percentages, punctuation, and currency values keep intended order.
- Mixed Arabic/English/numeric sentences do not attach unrelated words or move punctuation away from the intended phrase.
- No blank square symbols, missing intended text, or garbled characters appear.

## Content Completeness Contract

When source data exists, the following visible areas must not render blank:

- Invoice number
- Issue date
- Issue time
- Payment status
- Customer name
- Phone
- Email or fallback
- Session/booking type
- Setup code
- Session date
- Space name or fallback
- Service rows
- Quantity
- Unit
- Unit price
- Line total
- Notes or fallback
- Discount
- Subtotal
- Total
- Paid amount and remaining amount where applicable
- Payment methods
- Terms & Conditions
- Stamp/signature area
- Footer contact details

## Copy/Paste Contract

Validation must copy at least 20 representative fields from the generated PDF in Chrome/Edge browser PDF viewer and compare them to visible content:

- Arabic-only labels and terms
- English-only brand/contact text
- Numeric-only values
- Mixed Arabic/English/numeric sentences
- Invoice number
- Phone number
- Email address
- Percentage and currency values

Copied text must preserve visible characters and order well enough for accounting, support, and customer communication use. Automated PDF text extraction tools are supplementary only and do not replace Chrome/Edge copy/paste acceptance.

## Layout Contract

- Existing colors, spacing, card layout, table layout, watermark placement, stamp/signature placement, and footer layout must be preserved.
- Long Arabic text must wrap without overlapping neighboring content.
- Preview, downloaded PDF, and printed PDF must match the same approved two-page structure.

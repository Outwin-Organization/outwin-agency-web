# Contract: Invoice PDF Rendering

## Scope

This contract defines the expected behavior of the canonical invoice PDF preview, download, and print rendering path.

## Inputs

- Existing invoice data from the canonical invoice flow
- Existing booking/customer/payment/service/space data already required by the invoice
- Existing invoice company configuration
- Static invoice assets: font, logo, stamp, and signature

## Output

A two-page official invoice PDF:

- Page 1: invoice details only
- Page 2: Terms & Conditions, official stamp, signature, and company footer only

## Rendering Rules

- Text is rendered from logical source order.
- Arabic paragraphs are right-aligned.
- English phrases remain in their original order.
- Numbers, percentages, punctuation, dates, URLs, email addresses, and invoice numbers are not reversed or split.
- Terms & Conditions remain authored plain strings.
- No obsolete manual text reordering behavior is allowed in the invoice rendering path.
- Preview, download, and print use the same rendered PDF structure.

## Layout Rules

- Preserve the current invoice visual identity, colors, spacing, typography, and table structure.
- Keep one watermark only.
- Keep page 1 and page 2 content separated as defined in the feature spec.
- Render table headers with dark background and light text.
- Render body rows with alternating white/light gray backgrounds.
- Avoid overlapping borders and text overflow.

## Asset Rules

- Font, logo, stamp, and signature assets are loaded once per browser session where possible.
- Repeated invoice generation reuses loaded assets.
- Company identity text comes from invoice company configuration.

## Failure Rules

- Rendering must not silently produce corrupted Arabic or replacement boxes.
- Missing optional invoice fields must not display placeholder text.
- Missing required font support is a blocking defect.
- The invoice lifecycle must not create duplicate invoices or duplicate PDF paths as part of this rendering fix.

# Contract: Invoice PDF Validation

## Static Validation

The invoice PDF rendering path must be inspected for obsolete text-order manipulation.

Acceptance:

- No word, line, token, or array reversal is used to correct Arabic rendering.
- No obsolete RTL utility remains in the invoice rendering path.
- Terms & Conditions are not tokenized, reversed, or manually reordered.
- Company identity values are read from invoice company configuration.

## Text Rendering Validation

Generate at least one invoice fixture containing:

- Arabic Terms & Conditions with numbered clauses
- English phrases: Outwin Studio, Raw Files, Terms & Conditions, Portfolio, Instapay, Overtime, PDF, WhatsApp, Instagram, Facebook
- Numbers and symbols: 50%, 72 Hours, 500 EGP, Invoice #INV-0024
- Phone number, email address, URL, date, and time

Acceptance:

- Arabic sentences read naturally.
- English phrases keep their authored order.
- Numbers and punctuation appear in the expected positions.
- No mojibake or replacement boxes appear.

## Layout Validation

Acceptance:

- Page 1 contains invoice details only.
- Page 2 contains Terms & Conditions, stamp, signature, and footer only.
- No invoice table appears on page 2.
- One status signal appears.
- One watermark appears at 15% opacity.
- Table header and row styling match the approved invoice design.

## Action Validation

Acceptance:

- Browser preview opens the canonical invoice PDF.
- Download PDF returns the same rendered invoice structure.
- Print PDF uses the same rendered invoice structure.
- Warm generation reuses loaded assets and completes within the target performance budget in the local validation environment.

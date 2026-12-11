# Quickstart: Invoice PDF Rendering Validation

## Prerequisites

- Dependencies installed with `npm install`
- Local environment variables configured for the existing Outwin app
- At least one invoice record available through the canonical invoice preview route
- Browser access for preview, download, and print validation

## Static Checks

1. Search the invoice rendering path for obsolete manual text reordering behavior.

   Expected outcome: no active invoice PDF code reverses Arabic words, lines, tokens, digits, or arrays of text fragments.

2. Confirm invoice company identity values come from the invoice company configuration.

   Expected outcome: company identity is not duplicated inside invoice components.

## Focused Automated Validation

1. Run TypeScript validation:

   ```bash
   npx tsc --noEmit --pretty false
   ```

   Expected outcome: no TypeScript errors from invoice PDF rendering changes.

2. Run focused invoice tests:

   ```bash
   npx jest __tests__/invoice-preview-contract.test.tsx __tests__/invoice-whatsapp-actions.test.tsx --runInBand
   ```

   Expected outcome: existing invoice preview and invoice action contracts continue to pass.

## Browser/PDF Validation

1. Start the app:

   ```bash
   npm run dev
   ```

2. Open a canonical invoice preview route.

   Expected outcome: the page displays the invoice PDF preview without hanging on a loading state.

3. Validate page structure.

   Expected outcome: page 1 contains invoice details only, and page 2 contains only Terms & Conditions, official stamp, signature, and footer.

4. Validate bilingual text.

   Expected outcome: Arabic clauses read naturally from right to left, English phrases remain in authored order, and numbers/percentages/punctuation keep their correct positions.

5. Validate visible glyphs.

   Expected outcome: no mojibake, square boxes, replacement characters, or missing glyphs appear in Arabic, English, or numbers.

6. Download the PDF and compare it with the browser preview.

   Expected outcome: downloaded PDF matches preview structure, styling, status signal, watermark, and text order.

7. Print the PDF or open print preview.

   Expected outcome: print output preserves the same layout and readable text order.

## Performance Validation

1. Open any invoice once to load required assets.
2. Open or regenerate another invoice.

Expected outcome: warm PDF generation completes within 300 ms in the target local browser environment and does not repeat static asset conversion/fetching.

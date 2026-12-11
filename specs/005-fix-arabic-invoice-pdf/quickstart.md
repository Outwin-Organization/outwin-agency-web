# Quickstart: Fix Arabic Invoice PDF Rendering

## Prerequisites

- Install project dependencies.
- Use an invoice that includes Arabic customer or service text, English phrases, dates, phone number, email, percentages, currency values, notes, and Terms & Conditions.
- Run the app with access to the existing invoice preview route.

## Focused Automated Checks

Run the existing invoice regression checks:

```powershell
npx jest __tests__/invoice-preview-contract.test.tsx __tests__/invoice-whatsapp-actions.test.tsx --runInBand
```

Expected outcome:

- The canonical preview route still uses the same PDF generator.
- The invoice PDF contract checks pass.
- WhatsApp invoice actions still use the existing invoice workflow.

Run TypeScript validation:

```powershell
npx tsc --noEmit --pretty false
```

Expected outcome:

- No invoice PDF rendering or invoice preview type errors are introduced.
- Any unrelated pre-existing failures must be recorded separately before implementation is considered complete.

Validation result (2026-07-30):

- `npx jest __tests__/invoice-preview-contract.test.tsx __tests__/invoice-whatsapp-actions.test.tsx --runInBand` passed with 12 tests.
- A local React PDF smoke generation with Arabic-only and mixed Arabic/English/numeric text completed successfully (`pdf-smoke-bytes=6110`).
- `npx tsc --noEmit --pretty false` still fails only in unrelated pre-existing slot availability test calls:
  - `__tests__/use-slot-availability.integration.test.tsx(38,64): Expected 2 arguments, but got 3.`
  - `__tests__/use-slot-availability.integration.test.tsx(54,54): Expected 2 arguments, but got 3.`
  - `__tests__/use-slot-availability.integration.test.tsx(65,64): Expected 2 arguments, but got 3.`

## Manual Browser Validation

1. Start the local app.
2. Open a real invoice through the existing invoice preview route.
3. Verify page 1:
   - Header, invoice info cards, customer details, booking details, line item table, totals, payment details, notes, and watermark are visible.
   - Arabic text is readable and connected.
   - Invoice number, dates, time, phone, email, percentages, and currency values keep normal order.
   - Space, service, and notes fields are not blank when source data exists.
4. Verify page 2:
   - Terms & Conditions are readable.
   - English phrases inside Arabic sentences keep their word order.
   - Stamp/signature and footer do not overlap closing/legal text.
5. Use the download action.
6. Open the downloaded PDF and compare it to the preview.
7. Print or open print preview and compare it to the downloaded PDF.

Expected outcome:

- Preview, downloaded PDF, and print output show the same approved two-page invoice layout.
- No blank square symbols, missing cells, garbled text, duplicated tables, or overlapping text appear.

## Copy/Paste Validation

Copy and paste at least 20 representative fields from the generated PDF into a plain text editor:

- Arabic labels
- Arabic Terms & Conditions lines
- Customer name
- Service name
- Notes
- Invoice number
- Issue date and time
- Phone number
- Email address
- Currency amounts
- Percentages
- English phrases inside Arabic sentences

Expected outcome:

- Pasted text matches the visible content and preserves usable reading order for accounting, support, and customer communication.

Validation note (2026-07-30):

- Automated extraction through `pdf-parse` is not accepted as the source of truth for this feature because it returned replacement question marks for Arabic text in the local smoke PDF.
- Mandatory acceptance remains manual copy/paste validation from Chrome/Edge browser PDF viewer, downloaded PDF review, and print preview per the clarified specification.

## Performance Validation

1. Open one invoice preview to warm the session.
2. Open or download another invoice.
3. Measure time from action to visible PDF/download readiness.

Expected outcome:

- The second invoice preview or download completes within 3 seconds in the supported business environment.

Validation note (2026-07-30):

- Local PDF smoke generation completed in under 1 second after dependencies were available.
- Full browser timing against a real authenticated invoice still needs Chrome/Edge validation.

## Acceptance References

- Specification: [spec.md](spec.md)
- Output contract: [contracts/invoice-pdf-output.md](contracts/invoice-pdf-output.md)
- Data model: [data-model.md](data-model.md)

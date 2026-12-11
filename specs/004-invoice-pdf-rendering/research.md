# Research: Invoice PDF Rendering

## Decision: Preserve the Existing PDF Generator and Correct Text Handling

**Rationale**: The project already depends on pdfmake and has an existing invoice PDF rendering path. The feature is a rendering correctness fix, not a lifecycle or layout rewrite. Keeping the current generator limits risk to the booking and invoice workflows.

**Alternatives considered**:

- Replace the generator again: rejected because the request requires preserving the current layout, generation flow, and business logic.
- Create a second invoice PDF path: rejected because it would duplicate invoice logic and increase drift between preview, download, and print.

## Decision: Render Text in Logical Source Order

**Rationale**: Arabic and mixed Arabic/English text must be passed to the renderer in authored order. Manual word, token, line, or array reversal breaks bidirectional text, punctuation, numbers, and embedded English phrases.

**Alternatives considered**:

- Manual word reversal: rejected because it causes reversed Arabic sentence order and corrupts mixed Arabic/English content.
- Token grouping for English runs: rejected because it can reorder phrases, punctuation, and parentheses.
- Line reversal: rejected because numbered Arabic clauses and wrapped paragraphs become visually incorrect.

## Decision: Use One Unicode-Capable Invoice Font

**Rationale**: A single font family that supports Arabic, English, and numbers reduces missing glyphs and inconsistent metrics between Arabic and English runs.

**Alternatives considered**:

- Switch fonts between Arabic and English: rejected because it risks inconsistent spacing and browser-specific PDF output.
- Use default PDF fonts: rejected because Arabic glyph coverage and shaping are not reliable enough for an official invoice.

## Decision: Cache Reusable Font and Image Assets

**Rationale**: The invoice font, logo, stamp, and signature are static assets. Loading and converting them once per session keeps warm generation fast and avoids repeated work.

**Alternatives considered**:

- Fetch and convert assets on every invoice action: rejected because it causes slow preview/download behavior.
- Inline duplicate company/image data in components: rejected because company information must come from the shared invoice company configuration.

## Decision: Validate Across Preview, Download, and Print

**Rationale**: The user-visible invoice is the rendered document, not only the source content. Validation must cover browser preview, downloaded PDF, and print output because rendering defects can appear in only one path.

**Alternatives considered**:

- Unit tests only: rejected because unit tests cannot prove visual text order or PDF rendering consistency.
- Manual visual review only: rejected because static checks are still required to prevent obsolete reversal logic from returning.

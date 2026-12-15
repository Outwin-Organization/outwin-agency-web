import { existsSync, readFileSync } from "fs";
import path from "path";

describe("invoice preview contract", () => {
  const invoicePdfPath = path.join(process.cwd(), "src/features/studio-admin/components/invoice-pdf.tsx");
  const canonicalPreviewPath = path.join(process.cwd(), "src/app/invoices/[id]/preview/page.tsx");

  const arabicTextSurfaces = [
    "\\u0641\\u0627\\u062a\\u0648\\u0631\\u0629 \\u062e\\u062f\\u0645\\u0627\\u062a",
    "\\u062d\\u0627\\u0644\\u0629 \\u0627\\u0644\\u062f\\u0641\\u0639",
    "\\u0631\\u0642\\u0645 \\u0627\\u0644\\u0641\\u0627\\u062a\\u0648\\u0631\\u0629",
    "\\u0627\\u0633\\u0645 \\u0627\\u0644\\u0639\\u0645\\u064a\\u0644",
    "\\u0627\\u0644\\u0645\\u0633\\u0627\\u062d\\u0629",
    "\\u0627\\u0644\\u0645\\u0644\\u0627\\u062d\\u0638\\u0627\\u062a",
    "\\u0627\\u0644\\u0634\\u0631\\u0648\\u0637 \\u0648\\u0627\\u0644\\u0623\\u062d\\u0643\\u0627\\u0645",
  ];

  const mixedDirectionSamples = [
    "Outwin Studio",
    "Raw Files",
    "Portfolio",
    "Instapay",
    "50%",
    "72",
    "invoiceCompanyConfig.email",
    "invoiceCompanyConfig.phone",
    "invoice.invoice_number",
  ];

  it("uses the canonical preview route and central company config", () => {
    const canonical = readFileSync(canonicalPreviewPath, "utf8");
    const pdfDocument = readFileSync(invoicePdfPath, "utf8");
    const dashboardPreview = readFileSync(path.join(process.cwd(), "src/app/(dashboard)/studio/invoices/preview/[id]/page.tsx"), "utf8");
    const dashboardByIdPreview = readFileSync(path.join(process.cwd(), "src/app/(dashboard)/studio/invoices/[id]/preview/page.tsx"), "utf8");

    expect(canonical).toContain("invoiceCompanyConfig");
    expect(canonical).toContain("createInvoicePdfBlob");
    expect(canonical).toContain("<iframe");
    expect(pdfDocument).toContain("@react-pdf/renderer");
    expect(pdfDocument).toContain("react-pdf-rtl");
    expect(pdfDocument).toContain("smartWrap");
    expect(pdfDocument).toContain("registerRTLFont");
    expect(pdfDocument).toContain("disableHyphenation");
    expect(pdfDocument).toContain("Font.register");
    expect(pdfDocument).toContain("ClashDisplay");
    expect(pdfDocument).toContain("Ping");
    expect(pdfDocument).toContain("sanitizePdfText");
    expect(pdfDocument).toContain("subtotal");
    expect(pdfDocument).toContain("balance_due");
    expect(pdfDocument).not.toMatch(/[ØÙÃÂâ]/);
    expect(pdfDocument).not.toMatch(/[\u0600-\u06ff]/);
    expect(pdfDocument).not.toContain("pdfmake");
    expect(pdfDocument).not.toContain("arabic-reshaper");
    expect(pdfDocument).not.toContain("bidi-js");
    expect(pdfDocument).not.toContain("applyPdfMakeRtlWordOrder");
    expect(pdfDocument).not.toContain("groupInlineLtrWords");
    expect(pdfDocument).not.toContain("isLtrWord");
    expect(pdfDocument).not.toContain("termsRtl");
    expect(pdfDocument).not.toContain("groupTermsTokens");
    expect(pdfDocument).not.toContain("isEnglishTermsToken");
    expect(pdfDocument).not.toContain("isolateLatinRuns");
    expect(dashboardPreview).toContain("redirect(`/invoices/${id}/preview`)");
    expect(dashboardByIdPreview).toContain("redirect(`/invoices/${id}/preview`)");
  });

  it("renders invoice snapshot totals rather than live booking totals", () => {
    const source = readFileSync(invoicePdfPath, "utf8");

    expect(source).toContain("invoice.subtotal");
    expect(source).toContain("invoice.total_amount");
    expect(source).toContain("invoice.amount_paid");
    expect(source).not.toContain("booking?.base_price");
  });

  it("derives invoice refresh decisions from requirements provenance", () => {
    const previewSource = readFileSync(path.join(process.cwd(), "src/app/(invoices)/invoices/[id]/preview/page.tsx"), "utf8");
    const hookSource = readFileSync(path.join(process.cwd(), "src/features/studio-admin/hooks/useInvoice.ts"), "utf8");

    expect(previewSource).toContain("invoice.requirements_provenance.requires_regeneration");
    expect(hookSource).toContain("requirements_provenance");
    expect(hookSource).toContain("requires_regeneration");
    expect(hookSource).toContain("pricing_review_reason");
  });
  it("preserves the same invoice ID across dashboard and canonical preview routes", () => {
    const dashboardPreview = readFileSync(path.join(process.cwd(), "src/app/(dashboard)/studio/invoices/preview/[id]/page.tsx"), "utf8");
    const dashboardByIdPreview = readFileSync(path.join(process.cwd(), "src/app/(dashboard)/studio/invoices/[id]/preview/page.tsx"), "utf8");

    expect(dashboardPreview).toContain("const { id } = await params");
    expect(dashboardPreview).toContain("redirect(`/invoices/${id}/preview`)");
    expect(dashboardByIdPreview).toContain("const { id } = await params");
    expect(dashboardByIdPreview).toContain("redirect(`/invoices/${id}/preview`)");
  });

  it("keeps invoice PDF text in logical order for Arabic and mixed English terms", () => {
    const source = readFileSync(invoicePdfPath, "utf8");

    expect(source).toContain("Raw Files");
    expect(source).toContain("Outwin Studio");
    expect(source).toContain("Portfolio");
    expect(source).toContain("Instapay");
    expect(source).toContain("50%");
    expect(source).toContain("72");
    expect(source).toContain("terms.map");
    expect(source).toContain("InvoiceDocument");
    expect(source).toContain("Ping");
    expect(source).toContain("smartWrap");
    expect(source).toContain('direction: "ltr"');
    expect(source).not.toContain('direction: "rtl"');
    expect(source).not.toContain("recoverLatin1Mojibake");
    expect(source).not.toContain("shapeAndReorderForPdf");
    expect(source).not.toContain("ArabicReshaper");
    expect(source).not.toContain("bidi.getEmbeddingLevels");
    expect(source).not.toMatch(/split\s*\([^)]*\)\s*\.reverse\s*\(/);
    expect(source).not.toMatch(/\.map\s*\([\s\S]*?=>[\s\S]*?reverse\s*\(/);
  });

  it("keeps invoice PDF page structure, status, watermark, and cached assets in one path", () => {
    const source = readFileSync(invoicePdfPath, "utf8");

    expect(source).toContain("<Page size=\"A4\" style={styles.page}>");
    expect(source).toContain("opacity: 0.15");
    expect(source).toContain("statusColors");
    expect(source).toContain("statusLabelsAr");
    expect(source).toContain("let areInvoiceFontsRegistered");
    expect(source).toContain("invoiceCompanyConfig");
    expect(source).toContain("توقيع المسؤول والختم الرسمي");
    expect(source).toContain("/outwin-agency-stamp.png");
    expect(source).not.toContain("/invoice-stamp.png");
  });

  it("places the supplied official stamp below its caption in both invoice footers", () => {
    const pdfSource = readFileSync(invoicePdfPath, "utf8");
    const printSource = readFileSync(
      path.join(process.cwd(), "src/app/(invoices)/invoices/[id]/preview/_components/InvoicePrintTemplate.tsx"),
      "utf8",
    );
    const caption = "توقيع المسؤول والختم الرسمي";
    const stampPath = "/outwin-agency-stamp.png";

    expect(existsSync(path.join(process.cwd(), "public/outwin-agency-stamp.png"))).toBe(true);
    expect(pdfSource.indexOf(caption)).toBeGreaterThanOrEqual(0);
    expect(pdfSource.indexOf(stampPath)).toBeGreaterThan(pdfSource.indexOf(caption));
    expect(printSource.indexOf(caption)).toBeGreaterThanOrEqual(0);
    expect(printSource.indexOf(stampPath)).toBeGreaterThan(printSource.indexOf(caption));
  });

  it("keeps all terms together on the final invoice page", () => {
    const source = readFileSync(
      path.join(process.cwd(), "src/app/(invoices)/invoices/[id]/preview/_components/InvoicePrintTemplate.tsx"),
      "utf8",
    );

    expect(source).toContain('<InvoiceTermsSection title="الشروط والأحكام" terms={INVOICE_TERMS} />');
    expect(source).not.toContain("INVOICE_TERMS.slice");
    expect(source).toContain('pageBreakAfter: "always"');
  });

  it("uses the displayed customer name consistently in the printed invoice and PDF filename", () => {
    const printSource = readFileSync(
      path.join(process.cwd(), "src/app/(invoices)/invoices/[id]/preview/_components/InvoicePrintTemplate.tsx"),
      "utf8",
    );
    const pdfRouteSource = readFileSync(
      path.join(process.cwd(), "src/app/api/invoices/[id]/pdf/route.ts"),
      "utf8",
    );

    const printedNameStart = printSource.indexOf("const printedCustomerName =");
    const invoiceNamePosition = printSource.indexOf(
      "invoice?.customer?.full_name ||",
      printedNameStart,
    );
    const registeredNamePosition = printSource.indexOf(
      "invoice?.customer?.registered_full_name?.trim()",
      printedNameStart,
    );

    expect(invoiceNamePosition).toBeGreaterThan(printedNameStart);
    expect(registeredNamePosition).toBeGreaterThan(invoiceNamePosition);
    expect(printSource).toContain("data-customer-name={printedCustomerName}");
    expect(printSource).toContain("{printedCustomerName}");
    expect(pdfRouteSource).toContain('element.getAttribute("data-customer-name")');
  });

  it("limits the downloaded invoice PDF to its two intended pages", () => {
    const pdfRouteSource = readFileSync(
      path.join(process.cwd(), "src/app/api/invoices/[id]/pdf/route.ts"),
      "utf8",
    );

    expect(pdfRouteSource).toContain('pageRanges: "1-2"');
  });

  it("uses the page-limited PDF for both print actions", () => {
    const previewSource = readFileSync(
      path.join(process.cwd(), "src/app/(invoices)/invoices/[id]/preview/page.tsx"),
      "utf8",
    );
    const pdfUtilitySource = readFileSync(
      path.join(process.cwd(), "src/lib/download-invoice.ts"),
      "utf8",
    );
    const printTriggerSource = readFileSync(
      path.join(process.cwd(), "src/app/(invoices)/invoices/[id]/print/PrintTrigger.tsx"),
      "utf8",
    );

    expect(previewSource).toContain("printInvoicePdf(String(invoice.id))");
    expect(printTriggerSource).toContain("printInvoicePdf(invoiceId, window)");
    expect(pdfUtilitySource).toContain('window.open("about:blank", "_blank")');
    expect(pdfUtilitySource).toContain("printWindow.location.replace(pdfObjectUrl)");
    expect(pdfUtilitySource).toContain("printWindow.print()");
    expect(pdfUtilitySource).not.toContain('createElement("iframe")');
  });

  it("forwards only origin-scoped cookies to the PDF renderer", () => {
    const pdfRouteSource = readFileSync(
      path.join(process.cwd(), "src/app/api/invoices/[id]/pdf/route.ts"),
      "utf8",
    );

    expect(pdfRouteSource).toContain("await page.setCookie(...cookies)");
    expect(pdfRouteSource).not.toContain("page.setExtraHTTPHeaders({ cookie: cookieHeader })");
  });

  it("does not pass unsupported or unstable children into the React PDF tree", () => {
    const source = readFileSync(invoicePdfPath, "utf8");

    expect(source).toContain("children === null || children === undefined || typeof children === \"boolean\"");
    expect(source).toContain("invoiceItem.id ??");
    expect(source).toContain("Array.isArray(invoice.items)");
    expect(source).toContain("unsupportedPdfControlPattern");
    expect(source).toContain("unsupportedEmojiPattern");
    expect(source).not.toContain("<>");
    expect(source).not.toContain("</>");
  });

  it("routes every React PDF text node through the centralized PdfText wrapper", () => {
    const source = readFileSync(invoicePdfPath, "utf8");
    const directTextMatches = source.match(/<ReactPdfText\b/g) ?? [];

    expect(directTextMatches).toHaveLength(1);
    expect(source).toContain("function PdfText");
    expect(source).toContain("printablePdfText(pdfChildrenText(children))");
    expect(source).toContain("sanitizePdfText(smartWrap(text))");
    expect(source).toContain("unsupportedPdfControlPattern");
    expect(source).toContain("unsupportedEmojiPattern");
  });

  it("covers the required Arabic-only invoice text surfaces", () => {
    const source = readFileSync(invoicePdfPath, "utf8");

    arabicTextSurfaces.forEach((textSurface) => {
      expect(source).toContain(textSurface);
    });
    expect(source).toContain("terms.map");
    expect(source).toContain("invoiceItem?.item_description");
    expect(source).toContain("invoice.customer.full_name");
    expect(source).toContain("invoice.booking?.service_type");
  });

  it("covers mixed Arabic English numeric invoice fields without alternate rendering helpers", () => {
    const source = readFileSync(invoicePdfPath, "utf8");

    mixedDirectionSamples.forEach((sample) => {
      expect(source).toContain(sample);
    });
    expect(source).toContain("discountPercent.toFixed(2)");
    expect(source).toContain("money(invoice.discount_amount)");
    expect(source).not.toMatch(/reverse\s*\(/);
    expect(source).not.toContain("wrapRTL(");
    expect(source).not.toContain("wrapLTR(");
  });

  it("keeps page one details and page two terms stamp footer separated", () => {
    const source = readFileSync(invoicePdfPath, "utf8");
    const pageCount = source.match(/<Page size="A4" style=\{styles\.page\}>/g) ?? [];
    const invoiceTableCount = source.match(/<InvoiceTable invoice=\{invoice\} \/>/g) ?? [];
    const termsPageStartsAfterInvoicePage = source.indexOf("<InvoiceTable invoice={invoice} />") < source.indexOf("terms.map");

    expect(pageCount).toHaveLength(2);
    expect(invoiceTableCount).toHaveLength(1);
    expect(termsPageStartsAfterInvoicePage).toBe(true);
    expect(source).toContain("توقيع المسؤول والختم الرسمي");
    expect(source).toContain("/outwin-agency-stamp.png");
    expect(source).not.toContain("/invoice-stamp.png");
    expect(source).toContain("styles.footerBrand");
    expect(source).toContain("styles.closing");
  });
});

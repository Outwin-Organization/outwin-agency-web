import { getInvoicePrintPageStyles } from "@/lib/studio-admin/invoice-print-page-size";

describe("invoice print page sizes", () => {
  it("sizes both sheets to their measured content", () => {
    const styles = getInvoicePrintPageStyles(720, 480);

    expect(styles).toContain("@page invoice-first");
    expect(styles).toContain("size: 210mm 191.5mm;");
    expect(styles).toContain("page: invoice-first !important;");
    expect(styles).toContain("@page invoice-terms");
    expect(styles).toContain("size: 210mm 128mm;");
    expect(styles).toContain("page: invoice-terms !important;");
  });

  it("rejects missing or invalid content measurements", () => {
    expect(() => getInvoicePrintPageStyles(0, 480)).toThrow(RangeError);
    expect(() => getInvoicePrintPageStyles(720, Number.NaN)).toThrow(RangeError);
  });
});

import { getInvoiceDownloadFileName } from "@/lib/studio-admin/invoice-file-name";

describe("invoice download file name", () => {
  it("uses the full Arabic or English customer name", () => {
    expect(getInvoiceDownloadFileName(["  محمد   علي حسن "], "INV-0044")).toBe("محمد علي حسن");
    expect(getInvoiceDownloadFileName(["John Smith Photography"], "INV-0044")).toBe("John Smith Photography");
    expect(getInvoiceDownloadFileName(["يوسف", "يوسف إبراهيم"], "INV-0044")).toBe("يوسف إبراهيم");
  });

  it("sanitizes file path characters and falls back when the name is empty", () => {
    expect(getInvoiceDownloadFileName(["A/B Customer"], "INV-0044")).toBe("AB Customer");
    expect(getInvoiceDownloadFileName(["   "], "INV-0044")).toBe("INV-0044");
  });
});

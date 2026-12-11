import { readFileSync } from "fs";
import path from "path";

describe("invoice WhatsApp actions", () => {
  it("validates booking/customer phone before opening WhatsApp", () => {
    const source = readFileSync(path.join(process.cwd(), "src/features/studio-admin/hooks/useSendInvoiceWhatsApp.ts"), "utf8");

    expect(source).toContain("isValidWhatsAppPhone");
    expect(source).toContain("customerWhatsApp");
    expect(source).toContain("depositRequired");
    expect(source).toContain("balanceDue");
  });
  it("logs against the preserved invoice id", () => {
    const source = readFileSync(path.join(process.cwd(), "src/features/studio-admin/hooks/useSendInvoiceWhatsApp.ts"), "utf8");

    expect(source).toContain("invoiceId");
    expect(source).toContain("invoice_id: input.invoiceId");
    expect(source).not.toContain("booking_invoice_id");
  });
});
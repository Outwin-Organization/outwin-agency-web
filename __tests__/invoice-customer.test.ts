import { invoiceCustomerName } from "@/lib/studio-admin/invoice-customer";

describe("invoiceCustomerName", () => {
  it("uses the booking name when the linked customer record has an older name", () => {
    expect(invoiceCustomerName("عمر جمال", "إيهاب الديب")).toBe("عمر جمال");
  });

  it("falls back to the customer record when the booking name is empty", () => {
    expect(invoiceCustomerName("  ", "إيهاب الديب")).toBe("إيهاب الديب");
  });

  it("uses the supplied fallback when neither name is available", () => {
    expect(invoiceCustomerName(null, null, "-")).toBe("-");
  });
});

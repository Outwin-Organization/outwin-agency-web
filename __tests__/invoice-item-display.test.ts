import { formatInvoiceSetupDisplay } from "@/lib/studio-admin/invoice-item-display";

describe("formatInvoiceSetupDisplay", () => {
  it("removes the custom-setup phrase while preserving the setup name", () => {
    expect(formatInvoiceSetupDisplay("بودكاست - إعداد مخصص")).toBe("بودكاست");
  });

  it("removes the value when it only contains the custom-setup phrase", () => {
    expect(formatInvoiceSetupDisplay("إعداد مخصص")).toBe("");
  });
});

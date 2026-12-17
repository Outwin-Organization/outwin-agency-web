import {
  formatInvoiceSetupDisplay,
  invoiceSetupDisplay,
} from "@/lib/studio-admin/invoice-item-display";

describe("formatInvoiceSetupDisplay", () => {
  it("removes the custom-setup phrase while preserving the setup name", () => {
    expect(formatInvoiceSetupDisplay("بودكاست - إعداد مخصص")).toBe("بودكاست");
  });

  it("removes the value when it only contains the custom-setup phrase", () => {
    expect(formatInvoiceSetupDisplay("إعداد مخصص")).toBe("");
  });

  it("shows the setup label selected for the booking", () => {
    expect(
      invoiceSetupDisplay(
        { setup_name: "Solo Talking Head", setup_type: "podcast" },
        "Solo Talking Head",
      ),
    ).toBe("Solo Talking Head");
  });

  it("falls back to the booking setup when no catalog label is available", () => {
    expect(
      invoiceSetupDisplay({ setup_name: null, setup_type: "podcast" }),
    ).toBe("تجهيز بودكاست");
  });
});

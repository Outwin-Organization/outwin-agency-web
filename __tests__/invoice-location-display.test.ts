import { getInvoiceLocationDetails } from "@/lib/studio-admin/invoice-location-display";

describe("getInvoiceLocationDetails", () => {
  it("returns the selected space and service for invoice fields", () => {
    expect(
      getInvoiceLocationDetails({
        space_name: "Solo Talking Head",
        space_type: "cyclorama",
        service_name: "ريلز ومحتوى سوشيال",
        service_type: "social_content",
      }),
    ).toEqual({ space: "Solo Talking Head", service: "ريلز ومحتوى سوشيال" });
  });

  it("uses the saved service label when the booking has no catalog name", () => {
    expect(
      getInvoiceLocationDetails({
        space_name: "استوديو",
        space_type: "main_studio",
        service_name: null,
        service_type: "service-id",
      }, "تصوير منتجات"),
    ).toEqual({ space: "استوديو", service: "تصوير منتجات" });
  });

  it("uses the selected outdoor space and service type fallback", () => {
    expect(
      getInvoiceLocationDetails({
        space_name: "تصوير خارجي",
        space_type: "outdoor",
        service_name: null,
        service_type: "تصوير منتجات",
      }),
    ).toEqual({ space: "تصوير خارجي", service: "تصوير منتجات" });
  });
});

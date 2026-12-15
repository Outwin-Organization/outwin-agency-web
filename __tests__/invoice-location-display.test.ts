import { getInvoiceLocationDetails } from "@/lib/studio-admin/invoice-location-display";

describe("getInvoiceLocationDetails", () => {
  it("returns the location name and type separately for invoice fields", () => {
    expect(
      getInvoiceLocationDetails({
        space_name: "Solo Talking Head",
        space_type: "cyclorama",
        setup_name: "سيكلورا",
        setup_type: "cyclorama",
        location_address: null,
        distance_category: null,
        is_indoor_location: null,
        has_power_supply: null,
        location_description: null,
      }),
    ).toEqual({ name: "Solo Talking Head", type: "سيكلورا" });
  });
});

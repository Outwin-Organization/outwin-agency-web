import { BOOKING_SETUP_OPTIONS, getBookingSetupLabel } from "@/lib/booking/setup-options";
import {
  buildBookingRequirementsSnapshotFromForm,
  buildBookingRequirementsSummary,
  readBookingRequirementsSnapshot,
} from "@/lib/booking/requirements-snapshot";
import type { BookingFormValues } from "@/lib/schemas/inputs/booking-form-inputs.schema";

describe("booking setup options", () => {
  it("keeps all ten studio decoration setups available to booking forms", () => {
    expect(BOOKING_SETUP_OPTIONS).toHaveLength(10);
    expect(BOOKING_SETUP_OPTIONS[9]).toEqual({
      code: "ST-10",
      name: "Brand Content Setup",
    });
  });

  it("uses the setup's display name in booking requirements and invoice data", () => {
    expect(getBookingSetupLabel("ST-05")).toBe("Product Photography");
    expect(getBookingSetupLabel("custom")).toBe("سيت أب مخصص");
  });

  it("carries a selected setup code through to the invoice summary", () => {
    const snapshot = buildBookingRequirementsSnapshotFromForm(
      {
        customer_type: "client",
        confirmation_method: "whatsapp",
        space: "studio",
        service: "video",
        session: "reels-basic",
        session_price: 1200,
        setup: "ST-05",
        attendees: 1,
        date: "2026-12-30",
        timeStart: "10:00",
        timeEnd: "11:00",
        duration: 1,
        customer_name: "Test customer",
        customer_phone: "01000000000",
        needs_editing: "no",
        raw_media_delivery: "cloud_download_link",
        script_status: "no-script",
      } as BookingFormValues,
      {
        setupLabel: getBookingSetupLabel("ST-05"),
        setupCode: "ST-05",
      }
    );
    const hydratedSnapshot = readBookingRequirementsSnapshot({
      setup_type: "ST-05",
      requirements_snapshot: snapshot,
    });

    expect(buildBookingRequirementsSummary(hydratedSnapshot).setupLabel).toBe("Product Photography");
  });
});

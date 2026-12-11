import { BookingFormSchema } from "@/lib/schemas/inputs/booking-form-inputs.schema";
import { getStepFields } from "@/features/booking/public/data/booking-schema";
import { formatOutdoorLocation } from "@/lib/studio-admin/outdoor-location";

function availableFutureDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  while (date.getDay() === 5) date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

function validBooking() {
  return {
    space: "outdoor",
    service: "photo",
    setup: "",
    location_address: "كورنيش النيل، دمياط",
    location_maps_url: "https://maps.google.com/?q=Damietta",
    distance_category: "inside_damietta",
    is_indoor_location: false,
    has_power_supply: "unsure",
    location_description: "تصوير فعالية خارجية",
    attendees: 2,
    date: availableFutureDate(),
    timeStart: "10:00",
    timeEnd: "12:00",
    duration: 2,
    customer_name: "Outdoor Customer",
    customer_phone: "+201001234567",
    customer_email: "",
    script_status: "no-script",
    script_idea: "",
    script_file_name: "",
    script_file_url: "",
    script_file_path: "",
    equipment_option: "studio-equipment",
    needs_photographer: "yes",
    needs_editing: "no",
    editing_type: "",
    raw_media_delivery: "cloud_download_link",
    custom_cameras: "",
    custom_extra_lighting: false,
    custom_teleprompter: false,
    custom_gimbal: false,
    custom_notes: "",
    notes: "",
  } as const;
}

describe("outdoor booking", () => {
  it("accepts outdoor bookings without a studio setup", () => {
    expect(BookingFormSchema.safeParse(validBooking()).success).toBe(true);
  });

  it.each([
    ["", null],
    ["   ", null],
    [null, null],
    [undefined, undefined],
  ])(
    "accepts an untouched location description (%p)",
    (locationDescription, expectedDescription) => {
      const parsed = BookingFormSchema.parse({
        ...validBooking(),
        location_description: locationDescription,
      });

      expect(parsed.location_description).toBe(expectedDescription);
    }
  );

  it.each([
    ["location_address", ""],
    ["distance_category", null],
  ])("requires %s for outdoor bookings", (field, value) => {
    const booking = { ...validBooking(), [field]: value };
    const parsed = BookingFormSchema.safeParse(booking);

    expect(parsed.success).toBe(false);
    if (!parsed.success) expect(parsed.error.issues.some((issue) => issue.path[0] === field)).toBe(true);
  });

  it("keeps setup required for studio bookings", () => {
    const parsed = BookingFormSchema.safeParse({ ...validBooking(), space: "studio", setup: "" });

    expect(parsed.success).toBe(false);
    if (!parsed.success) expect(parsed.error.issues.some((issue) => issue.path[0] === "setup")).toBe(true);
  });

  it("requires a raw media delivery method when the client declines editing", () => {
    const parsed = BookingFormSchema.safeParse({ ...validBooking(), raw_media_delivery: null });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues.some((issue) => issue.path[0] === "raw_media_delivery")).toBe(true);
    }
  });

  it("validates outdoor location fields in Step 1 and skips Setup Step validation", () => {
    const outdoorForm = validBooking();

    expect(getStepFields(1, outdoorForm)).toEqual(["space", "location_address", "location_maps_url", "distance_category"]);
    expect(getStepFields(3, outdoorForm)).toEqual([]);
    expect(getStepFields(9, outdoorForm)).toEqual(["needs_editing", "raw_media_delivery"]);
  });

  it("formats location details for booking summaries and invoices", () => {
    const summary = formatOutdoorLocation({
      space_type: "outdoor",
      location_address: "كورنيش النيل، دمياط",
      distance_category: "inside_damietta",
      is_indoor_location: false,
      has_power_supply: "unsure",
      location_description: "فعالية خارجية",
    });

    expect(summary).toContain("تصوير خارجي");
    expect(summary).toContain("داخل دمياط");
    expect(summary).toContain("توفر الكهرباء غير مؤكد");
  });
});

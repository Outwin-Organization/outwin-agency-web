import { normalizeBookingStatusRelation } from "@/lib/supabase/services/booking/fetch-all-bookings.service";

describe("normalizeBookingStatusRelation", () => {
  it.each([
    [{ status_key: "completed" }],
    [[{ status_key: "completed" }]],
  ])("preserves the current booking status from either relation shape", (bookingStatuses) => {
    const booking = normalizeBookingStatusRelation({
      id: "booking-id",
      booking_statuses: bookingStatuses,
    });

    expect(booking.booking_statuses).toEqual({ status_key: "completed" });
  });

  it("uses null when the relation has no matching status row", () => {
    const booking = normalizeBookingStatusRelation({
      id: "booking-id",
      booking_statuses: [],
    });

    expect(booking.booking_statuses).toBeNull();
  });
});

import validateBookingEditAvailability from "@/lib/supabase/services/booking/validate-booking-edit-availability.service";

type QueryResponse = { data: unknown[]; error: null };

function queryBuilder(response: QueryResponse) {
  const builder = {
    select: jest.fn(() => builder),
    eq: jest.fn(() => builder),
    neq: jest.fn(() => Promise.resolve(response)),
    is: jest.fn(() => Promise.resolve(response)),
  };

  return builder;
}

function supabaseWithResponses(bookings: unknown[], blockedSlots: unknown[]) {
  const bookingQuery = queryBuilder({ data: bookings, error: null });
  const blockedSlotQuery = queryBuilder({ data: blockedSlots, error: null });

  return {
    supabase: {
      from: jest.fn((table: string) => (table === "bookings" ? bookingQuery : blockedSlotQuery)),
    } as any,
    bookingQuery,
    blockedSlotQuery,
  };
}

describe("validateBookingEditAvailability", () => {
  it("excludes the edited booking from booking conflict checks", async () => {
    const { supabase, bookingQuery } = supabaseWithResponses([], []);

    await validateBookingEditAvailability(
      {
        bookingId: "booking-1",
        spaceType: "podcast",
        bookingDate: "2026-08-01",
        timeSlotStart: "10:00",
        timeSlotEnd: "11:00",
      },
      supabase
    );

    expect(bookingQuery.neq).toHaveBeenCalledWith("id", "booking-1");
  });

  it("reports active booking and blocked slot overlaps", async () => {
    const { supabase } = supabaseWithResponses(
      [
        {
          id: "booking-2",
          time_slot_start: "10:30",
          time_slot_end: "11:30",
          booking_statuses: { status_key: "confirmed" },
        },
      ],
      [{ id: "slot-1", start_time: "10:15", end_time: "10:45" }]
    );

    const result = await validateBookingEditAvailability(
      {
        bookingId: "booking-1",
        spaceType: "podcast",
        bookingDate: "2026-08-01",
        timeSlotStart: "10:00",
        timeSlotEnd: "11:00",
      },
      supabase
    );

    expect(result).toEqual({
      available: false,
      conflicts: [
        { id: "booking-2", type: "booking" },
        { id: "slot-1", type: "blocked_slot" },
      ],
    });
  });

  it.each(["draft", "rejected"])("ignores %s bookings when checking an edited time", async (statusKey) => {
    const { supabase } = supabaseWithResponses(
      [{
        id: "booking-2",
        time_slot_start: "10:30",
        time_slot_end: "11:30",
        booking_statuses: { status_key: statusKey },
      }],
      []
    );

    const result = await validateBookingEditAvailability(
      {
        bookingId: "booking-1",
        spaceType: "podcast",
        bookingDate: "2026-08-01",
        timeSlotStart: "10:00",
        timeSlotEnd: "11:00",
      },
      supabase
    );

    expect(result).toEqual({ available: true, conflicts: [] });
  });
});

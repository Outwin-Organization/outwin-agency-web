jest.mock("@/lib/supabase/server", () => ({
    createSupabaseServerClient: jest.fn(async () => ({
        from: jest.fn(() => ({
            select: jest.fn(() => ({
                gte: jest.fn(() => ({
                    lte: jest.fn(() => ({
                        order: jest.fn(() => ({
                            limit: jest.fn(() => ({
                                maybeSingle: jest.fn(async () => ({ data: null, error: null })),
                            })),
                        })),
                    })),
                })),
            })),
        })),
    })),
}));
jest.mock("@/lib/supabase/services/auth/user/fetch-user.service", () => ({
    fetchUser: jest.fn(),
}));
jest.mock("@/lib/supabase/services/auth/user/fetch-profile.service", () => ({
    fetchProfile: jest.fn(),
}));
jest.mock("@/lib/supabase/services/booking/get-active-bookings-for-date.service", () => ({
    __esModule: true,
    default: jest.fn(),
}));
jest.mock("@/lib/supabase/services/booking/get-blocked-slots-for-date.service", () => ({
    __esModule: true,
    default: jest.fn(),
}));
jest.mock("@/lib/supabase/services/bookings.service", () => ({
    createBooking: jest.fn(),
    createBookingNumber: jest.fn(async () => "BK-TEST-0001"),
    getOrCreateBookingCustomer: jest.fn(async () => "customer-id"),
}));
jest.mock("@/lib/supabase/services/booking/get-booking-status-id.service", () => ({
    __esModule: true,
    default: jest.fn(async () => "status-id"),
}));
jest.mock("@/lib/supabase/services/booking/get-payment-status-id.service", () => ({
    __esModule: true,
    default: jest.fn(async () => "payment-status-id"),
}));

import { createBooking } from "@/features/studio-admin/actions/booking/create-booking.action";
import { fetchUser } from "@/lib/supabase/services/auth/user/fetch-user.service";
import { fetchProfile } from "@/lib/supabase/services/auth/user/fetch-profile.service";
import getActiveBookingsForDate from "@/lib/supabase/services/booking/get-active-bookings-for-date.service";
import getBlockedSlotsForDate from "@/lib/supabase/services/booking/get-blocked-slots-for-date.service";
import { createBooking as createBookingRecord } from "@/lib/supabase/services/bookings.service";

function daysFromNow(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
}

const GENERIC_BOOKING_ERROR_MESSAGE = "تعذر إرسال الحجز الآن. برجاء المحاولة مرة أخرى أو التواصل معنا عبر واتساب.";
const VALIDATION_ERROR_MESSAGE = "برجاء مراجعة بيانات الحجز والمحاولة مرة أخرى.";
const originalSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const originalSupabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const baseInput = {
    space: "space-1",
    service: "service-1",
    setup: "setup-1",
    attendees: 2,
    date: daysFromNow(3),
    timeStart: "10:00",
    timeEnd: "12:00",
    duration: 2,
    customer_name: "Test Customer",
    customer_phone: "1234567890",
    is_manual: true,
    script_status: "no-script",
    equipment_option: "standard",
    needs_photographer: "no",
    needs_editing: "no",
    raw_media_delivery: "cloud_download_link",
    custom_extra_lighting: false,
    custom_teleprompter: false,
    custom_gimbal: false,
};

describe("createBooking server action", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";
        (getActiveBookingsForDate as jest.Mock).mockResolvedValue([]);
        (getBlockedSlotsForDate as jest.Mock).mockResolvedValue([]);
    });

    afterAll(() => {
        if (originalSupabaseUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
        else process.env.NEXT_PUBLIC_SUPABASE_URL = originalSupabaseUrl;
        if (originalSupabaseAnonKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalSupabaseAnonKey;
    });

    it("fails gracefully when Supabase configuration is missing", async () => {
        delete process.env.NEXT_PUBLIC_SUPABASE_URL;
        delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

        const result = await createBooking(baseInput);

        expect(result.success).toBe(false);
        expect(result.message).toBe(GENERIC_BOOKING_ERROR_MESSAGE);
        expect(fetchUser).not.toHaveBeenCalled();
        expect(createBookingRecord).not.toHaveBeenCalled();
    });

    it("rejects when there is no authenticated user", async () => {
        (fetchUser as jest.Mock).mockResolvedValue(null);

        const result = await createBooking(baseInput);

        expect(result.success).toBe(false);
        expect(createBookingRecord).not.toHaveBeenCalled();
    });

    it("rejects when the caller's role cannot create bookings", async () => {
        (fetchUser as jest.Mock).mockResolvedValue({ id: "user-1" });
        (fetchProfile as jest.Mock).mockResolvedValue({ role: "management" });

        const result = await createBooking(baseInput);

        expect(result.success).toBe(false);
        expect(createBookingRecord).not.toHaveBeenCalled();
    });

    it("rejects malformed input before touching the database", async () => {
        (fetchUser as jest.Mock).mockResolvedValue({ id: "user-1" });
        (fetchProfile as jest.Mock).mockResolvedValue({ role: "studio_manager" });

        const result = await createBooking({ ...baseInput, customer_phone: "" });

        expect(result.success).toBe(false);
        expect(fetchUser).not.toHaveBeenCalled();
    });

    it("rejects a date earlier than the minimum advance window (real AvailabilityService, not mocked)", async () => {
        (fetchUser as jest.Mock).mockResolvedValue({ id: "user-1" });
        (fetchProfile as jest.Mock).mockResolvedValue({ role: "studio_manager" });

        const result = await createBooking({ ...baseInput, date: daysFromNow(1) });

        expect(result.success).toBe(false);
        expect(result.message).toBe(VALIDATION_ERROR_MESSAGE);
        expect(createBookingRecord).not.toHaveBeenCalled();
    });

    it("rejects a request overlapping an existing active booking (real AvailabilityService, not mocked)", async () => {
        (fetchUser as jest.Mock).mockResolvedValue({ id: "user-1" });
        (fetchProfile as jest.Mock).mockResolvedValue({ role: "studio_manager" });
        (getActiveBookingsForDate as jest.Mock).mockResolvedValue([
            { id: "existing-booking", start: "09:00", end: "11:00" },
        ]);

        const result = await createBooking(baseInput);

        expect(result.success).toBe(false);
        expect(result.message).toContain("حجز هذا الموعد");
        expect(createBookingRecord).not.toHaveBeenCalled();
    });

    it("rejects a request overlapping a blocked slot (real AvailabilityService, not mocked)", async () => {
        (fetchUser as jest.Mock).mockResolvedValue({ id: "user-1" });
        (fetchProfile as jest.Mock).mockResolvedValue({ role: "studio_manager" });
        (getBlockedSlotsForDate as jest.Mock).mockResolvedValue([
            { id: "block-1", start: "09:00", end: "12:00", reason: "Maintenance" },
        ]);

        const result = await createBooking(baseInput);

        expect(result.success).toBe(false);
        expect(result.message).toContain("حجز هذا الموعد");
        expect(createBookingRecord).not.toHaveBeenCalled();
    });

    it("creates the booking on a valid request and returns the new id", async () => {
        (fetchUser as jest.Mock).mockResolvedValue({ id: "user-1" });
        (fetchProfile as jest.Mock).mockResolvedValue({ role: "studio_manager" });
        (createBookingRecord as jest.Mock).mockResolvedValue("new-booking-id");

        const result = await createBooking(baseInput);

        expect(result.success).toBe(true);
        expect(result.bookingId).toBe("new-booking-id");
        expect(createBookingRecord).toHaveBeenCalledWith(
            expect.anything(),
            expect.objectContaining({
                space_type: "space-1",
                status_id: "status-id",
                payment_status_id: "payment-status-id",
                created_by: "user-1",
                customer_id: "customer-id",
                raw_media_delivery: "cloud_download_link",
            })
        );
    });

    it("allows an account_manager to create a booking", async () => {
        (fetchUser as jest.Mock).mockResolvedValue({ id: "user-2" });
        (fetchProfile as jest.Mock).mockResolvedValue({ role: "account_manager" });
        (createBookingRecord as jest.Mock).mockResolvedValue("booking-2");

        const result = await createBooking(baseInput);

        expect(result.success).toBe(true);
    });

    it("maps an exclusion-constraint violation to a friendly message", async () => {
        (fetchUser as jest.Mock).mockResolvedValue({ id: "user-1" });
        (fetchProfile as jest.Mock).mockResolvedValue({ role: "studio_manager" });
        (createBookingRecord as jest.Mock).mockRejectedValue({ code: "23P01" });

        const result = await createBooking(baseInput);

        expect(result.success).toBe(false);
        expect(result.message).toContain("حجز هذا الموعد");
    });

    it("maps a min-advance trigger violation to a friendly message", async () => {
        (fetchUser as jest.Mock).mockResolvedValue({ id: "user-1" });
        (fetchProfile as jest.Mock).mockResolvedValue({ role: "studio_manager" });
        (createBookingRecord as jest.Mock).mockRejectedValue({ code: "23514" });

        const result = await createBooking(baseInput);

        expect(result.success).toBe(false);
        expect(result.message).toContain("يجب الحجز");
    });

    it("falls back to a generic message for an unrecognized database error", async () => {
        (fetchUser as jest.Mock).mockResolvedValue({ id: "user-1" });
        (fetchProfile as jest.Mock).mockResolvedValue({ role: "studio_manager" });
        (createBookingRecord as jest.Mock).mockRejectedValue({ code: "99999" });

        const result = await createBooking(baseInput);

        expect(result.success).toBe(false);
        expect(result.message).toBe(GENERIC_BOOKING_ERROR_MESSAGE);
    });
});

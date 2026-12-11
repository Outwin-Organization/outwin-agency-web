import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
jest.mock('server-only', () => ({}));
jest.mock('@/features/studio-admin/actions/bookings.actions', () => ({
    fetchSlotAvailabilityAction: jest.fn(async (space: string, date: string) => {
        const { fetchSlotAvailability } = jest.requireActual('@/lib/supabase/services/booking/slot-availability.service');
        return fetchSlotAvailability({}, space, date);
    }),
}));

jest.mock("@/lib/supabase/client", () => ({
    createClient: jest.fn(() => {
        const channel = {
            on: jest.fn().mockReturnThis(),
            subscribe: jest.fn().mockReturnThis(),
        };
        return { channel: jest.fn(() => channel), removeChannel: jest.fn() };
    }),
}));
jest.mock("@/lib/supabase/services/bookings.service", () => ({
    fetchTimeSlotSettings: jest.fn().mockResolvedValue({
        slot_duration: 60,
        work_start_time: "09:00:00",
        work_end_time: "22:00:00",
    }),
}));
jest.mock("@/lib/supabase/services/booking/get-active-bookings-for-date.service", () => ({
    __esModule: true,
    default: jest.fn(),
}));
jest.mock("@/lib/supabase/services/booking/get-blocked-slots-for-date.service", () => ({
    __esModule: true,
    default: jest.fn(),
}));

import useSlotAvailability from "@/features/studio-admin/hooks/use-slot-availability";
import getActiveBookingsForDate from "@/lib/supabase/services/booking/get-active-bookings-for-date.service";
import getBlockedSlotsForDate from "@/lib/supabase/services/booking/get-blocked-slots-for-date.service";

function wrapper({ children }: { children: ReactNode }) {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe("useSlotAvailability (adapters mocked, AvailabilityService real)", () => {
    beforeEach(() => jest.clearAllMocks());

    it("tags slots available/reserved/blocked using the real computeSlotAvailability logic", async () => {
        (getActiveBookingsForDate as jest.Mock).mockResolvedValue([
            { id: "b1", start: "10:00", end: "12:00" },
        ]);
        (getBlockedSlotsForDate as jest.Mock).mockResolvedValue([
            { id: "k1", start: "12:00", end: "14:00", reason: "Maintenance" },
        ]);

        const { result } = renderHook(
            () => useSlotAvailability("space-1", "2026-08-01"),
            { wrapper }
        );

        await waitFor(() => expect(result.current.isLoading).toBe(false));

        expect(result.current.slots).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ start: "10:00", end: "11:00", state: "reserved" }),
                expect.objectContaining({ start: "12:00", end: "13:00", state: "blocked", reason: "Maintenance" }),
            ])
        );
        expect(result.current.slots.some((s) => s.state === "available")).toBe(true);
    });

    it("does not fetch until space and date are both provided", () => {
        renderHook(() => useSlotAvailability("", ""), { wrapper });

        expect(getActiveBookingsForDate).not.toHaveBeenCalled();
        expect(getBlockedSlotsForDate).not.toHaveBeenCalled();
    });

    it("surfaces an adapter error instead of silently returning empty slots", async () => {
        (getActiveBookingsForDate as jest.Mock).mockRejectedValue(new Error("network down"));
        (getBlockedSlotsForDate as jest.Mock).mockResolvedValue([]);

        const { result } = renderHook(
            () => useSlotAvailability("space-1", "2026-08-01"),
            { wrapper }
        );

        await waitFor(() => expect(result.current.error).toBeTruthy());
        expect(result.current.slots).toEqual([]);
    });
});

import type { SupabaseClient } from "@supabase/supabase-js";
import type { ActiveBookingWindow } from "@/lib/availability";

type BookingStatusRelation = { status_key?: string | null };
type ActiveBookingRow = {
    id: string;
    time_slot_start: string | null;
    time_slot_end: string | null;
    booking_statuses: BookingStatusRelation | BookingStatusRelation[] | null;
};

export default async function getActiveBookingsForDate(
    supabase: SupabaseClient,
    date: string,
    spaceType: string
): Promise<ActiveBookingWindow[]> {
    const { data, error } = await supabase
        .from("bookings")
        .select(`
            id,
            time_slot_start,
            time_slot_end,
            booking_statuses (
                status_key
            )
        `)
        .eq("booking_date", date)
        .eq("space_type", spaceType);

    if (error) {
        console.error(`[getActiveBookingsForDate] Error fetching bookings on ${date}:`, error);
        throw new Error(`Failed to fetch active bookings: ${error.message}`);
    }

    const activeBookings = ((data ?? []) as ActiveBookingRow[]).filter((row) => {
        const statusObj = Array.isArray(row.booking_statuses)
            ? row.booking_statuses[0]
            : row.booking_statuses;

        const statusKey = (statusObj?.status_key || "").toLowerCase();

        return !["cancelled", "draft", "expired", "rejected"].includes(statusKey);
    });

    return activeBookings.map((row) => ({
        id: row.id,
        start: row.time_slot_start ? row.time_slot_start.slice(0, 5) : "",
        end: row.time_slot_end ? row.time_slot_end.slice(0, 5) : "",
    }));
}

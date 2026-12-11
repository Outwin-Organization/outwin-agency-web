import type { SupabaseClient } from "@supabase/supabase-js";
import type { BookingStatusKey } from "@/lib/studio-admin/booking-status";
import { hydrateBookingCatalogRows } from "@/lib/supabase/services/booking/booking-catalog.service";

export interface CalendarBooking {
    id: string;
    title: string;
    space_type: string;
    booking_date: string; // YYYY-MM-DD
    time_slot_start: string; // HH:mm
    time_slot_end: string; // HH:mm
    status: BookingStatusKey;
}

export interface CalendarBlockedSlot {
    id: string;
    slot_date: string; // YYYY-MM-DD
    start_time: string; // HH:mm
    end_time: string | null; // null => full day
    space_type: string;
    reason: string;
}

export interface CalendarDateRange {
    from: string; // YYYY-MM-DD
    to: string; // YYYY-MM-DD
}

const toISODate = (d: Date): string => d.toISOString().split("T")[0];

export function defaultCalendarRange(): CalendarDateRange {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const to = new Date(now.getFullYear(), now.getMonth() + 2, 0);
    return { from: toISODate(from), to: toISODate(to) };
}

// في ملف fetch-calendar-data.service.ts
export default async function fetchCalendarData(
    range: CalendarDateRange,
    supabase: SupabaseClient
): Promise<{ bookings: CalendarBooking[]; blockedSlots: CalendarBlockedSlot[] }> {
    const toHHmm = (t: string | null) => (t ? t.slice(0, 5) : "00:00");

    const [{ data: bookingRows, error: bookingsError }, { data: blockedRows, error: blockedError }] =
        await Promise.all([
            supabase.rpc("get_calendar_bookings", {
                from_date: range.from,
                to_date: range.to
            }),
            supabase
                .from("blocked_slots")
                .select("id, slot_date, start_time, end_time, space_type, reason")
                .gte("slot_date", range.from)
                .lte("slot_date", range.to)
                .is("unblocked_at", null),
        ]);

    if (bookingsError) {
        console.error("RPC Error Details:", bookingsError);
        throw bookingsError;
    }
    if (blockedError) throw blockedError;

    type BookingRow = {
        id: string;
        space_type: string;
        service_type: string;
        booking_date: string;
        time_slot_start: string;
        time_slot_end: string;
        status_key: string;
    };

    type BlockedRow = {
        id: string;
        slot_date: string;
        start_time: string;
        end_time: string | null;
        space_type: string;
        reason: string;
    };

    const resolvedBookings = await hydrateBookingCatalogRows(
        supabase,
        (bookingRows ?? []) as unknown as BookingRow[]
    );
    const bookings: CalendarBooking[] = resolvedBookings.map((b) => ({
        id: b.id,
        title: b.service_name || "خدمة الاستوديو",
        space_type: b.space_type,
        booking_date: b.booking_date,
        time_slot_start: toHHmm(b.time_slot_start),
        time_slot_end: toHHmm(b.time_slot_end),
        status: (b.status_key as BookingStatusKey) ?? "pending",
    }));

    const blockedSlots: CalendarBlockedSlot[] = ((blockedRows ?? []) as unknown as BlockedRow[]).map((b) => ({
        id: b.id,
        slot_date: b.slot_date,
        start_time: toHHmm(b.start_time),
        end_time: !b.end_time || (b.start_time === "00:00:00" && b.end_time >= "23:59:00") ? null : toHHmm(b.end_time),
        space_type: b.space_type,
        reason: b.reason,
    }));

    return { bookings, blockedSlots };
}

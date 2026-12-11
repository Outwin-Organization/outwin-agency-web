import type { Booking } from "@/lib/schemas/booking.schema";
import type { SupabaseClient } from "@supabase/supabase-js";

export default async function createBooking(
    supabase: SupabaseClient,
    data: Partial<Booking>
): Promise<string> {

    const result = await supabase
        .from("bookings")
        .insert(data)
        .select("id")
        .single();

    if (result.error) {
        // Thrown as-is (PostgrestError, includes `.code`) so callers can
        // detect a DB-level double-booking (exclusion constraint violation,
        // code 23P01) and show a clean message instead of this raw error.
        throw result.error;
    }

    return result.data.id;
}

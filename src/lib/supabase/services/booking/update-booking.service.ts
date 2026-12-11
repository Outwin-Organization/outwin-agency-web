import type { SupabaseClient } from "@supabase/supabase-js";

export default async function updateBooking(
    bookingId: string,
    values: {
        status_id: string;
        payment_status_id: string;
        cancellation_reason: string | null;
    },
    supabase: SupabaseClient
) {
    const { data, error } = await supabase
        .from("bookings")
        .update(values)
        .eq("id", bookingId)
        .select("id")
        .maybeSingle();

    if (error) throw error;
    // RLS ("bookings_update_scoped") silently matches 0 rows instead of erroring
    // when the caller isn't allowed to update this booking (e.g. an
    // account_manager acting on a booking not assigned to them) -- without this
    // check, the mutation reports success while the row never changed.
    if (!data) throw new Error("لا يمكن تحديث هذا الحجز");
}
import type { SupabaseClient } from "@supabase/supabase-js";

export default async function getBookingById(id: string, supabase: SupabaseClient) {
    const { data, error } = await supabase
        .from("bookings")
        .select("id, cancellation_reason, booking_statuses(status_key), payment_statuses(status_key)")
        .eq("id", id)
        .single();
    if (error) throw error;

    return data;
}